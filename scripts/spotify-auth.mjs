import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";

const ENV_PATH = path.join(process.cwd(), ".env.local");
const REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI || "http://127.0.0.1:8888/callback";
// Matches briOS scopes (user-read-recently-played + user-read-playback-state covers currently playing too)
const SCOPES = ["user-read-recently-played", "user-read-playback-state"];
const NO_OPEN = process.argv.includes("--no-open");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const entries = {};
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawValue = trimmed.slice(eqIndex + 1).trim();
    entries[key] = rawValue.replace(/^["']|["']$/g, "");
  }
  return entries;
}

function upsertEnvValues(filePath, updates) {
  const existing = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  const lines = existing ? existing.split(/\r?\n/) : [];
  const remaining = new Map(Object.entries(updates));

  const nextLines = lines.map((line) => {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=/);
    if (!match) return line;
    const key = match[1];
    if (!remaining.has(key)) return line;
    const value = remaining.get(key);
    remaining.delete(key);
    return `${key}=${value}`;
  });

  for (const [key, value] of remaining.entries()) {
    nextLines.push(`${key}=${value}`);
  }

  fs.writeFileSync(filePath, `${nextLines.join("\n").replace(/\n*$/, "")}\n`, "utf8");
}

function openBrowser(url) {
  if (process.platform === "win32") {
    spawn("powershell.exe", ["-NoProfile", "-Command", `Start-Process '${url.replace(/'/g, "''")}'`], {
      stdio: "ignore",
      detached: true,
    }).unref();
  } else if (process.platform === "darwin") {
    spawn("open", [url], { stdio: "ignore", detached: true }).unref();
  } else {
    spawn("xdg-open", [url], { stdio: "ignore", detached: true }).unref();
  }
}

const fileEnv = readEnvFile(ENV_PATH);
const clientId = (process.env.SPOTIFY_CLIENT_ID || fileEnv.SPOTIFY_CLIENT_ID || "").trim();
const clientSecret = (process.env.SPOTIFY_CLIENT_SECRET || fileEnv.SPOTIFY_CLIENT_SECRET || "").trim();

if (!clientId || !clientSecret) {
  console.error(
    "Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET in .env.local.\n" +
      `Paste both values into ${ENV_PATH} and run \`pnpm spotify:auth\` again.`
  );
  process.exit(1);
}

const redirectUrl = new URL(REDIRECT_URI);
const state = crypto.randomBytes(16).toString("hex");

const authUrl = new URL("https://accounts.spotify.com/authorize");
authUrl.searchParams.set("response_type", "code");
authUrl.searchParams.set("client_id", clientId);
authUrl.searchParams.set("scope", SCOPES.join(" "));
authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
authUrl.searchParams.set("state", state);
authUrl.searchParams.set("show_dialog", "true");

const server = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || "/", `http://${redirectUrl.host}`);
    if (reqUrl.pathname !== redirectUrl.pathname) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const error = reqUrl.searchParams.get("error");
    const errorDesc = reqUrl.searchParams.get("error_description");
    const returnedState = reqUrl.searchParams.get("state");
    const code = reqUrl.searchParams.get("code");

    if (error || !code || returnedState !== state) {
      res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
      res.end(
        `<!doctype html><meta charset='utf-8'><body style='font-family:system-ui;padding:48px;color:#171717;max-width:600px'><h2>Spotify authorization returned: ${escapeHtml(error || "invalid_state")}</h2><p>${escapeHtml(errorDesc || "Check your terminal for exact Spotify Developer Dashboard fixes.")}</p></body>`
      );
      console.error(`Spotify auth error: ${error || "invalid state/code"}${errorDesc ? ` (${errorDesc})` : ""}`);
      if (error === "server_error") {
        console.error(
          "\nHow to fix Spotify `server_error`:\n" +
            "  1. In Spotify Developer Dashboard -> Your App -> Settings -> APIs used: check 'Web API' and click Save.\n" +
            "  2. Under User Management, make sure your Spotify account email is added (required in Development Mode).\n" +
            `  3. Confirm Redirect URIs has the exact string '${REDIRECT_URI}' (no trailing slash) and click Save.\n` +
            "  4. Try opening the authorize URL in an Incognito / Private browser window (`pnpm spotify:auth -- --no-open`).\n"
        );
      }
      server.close(() => process.exit(1));
      return;
    }

    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: REDIRECT_URI,
      }),
    });

    if (!tokenRes.ok) {
      const detail = await tokenRes.text();
      res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h2>Token exchange failed. Check terminal output.</h2>");
      console.error("Spotify token exchange failed:", tokenRes.status, detail);
      server.close(() => process.exit(1));
      return;
    }

    const tokenJson = await tokenRes.json();
    const refreshToken = tokenJson.refresh_token;

    if (!refreshToken) {
      res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h2>No refresh token returned by Spotify.</h2>");
      console.error("Spotify did not return a refresh_token.");
      server.close(() => process.exit(1));
      return;
    }

    upsertEnvValues(ENV_PATH, { SPOTIFY_REFRESH_TOKEN: refreshToken });

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      "<!doctype html><meta charset='utf-8'><body style='font-family:system-ui;padding:48px;color:#171717'><h2>Spotify Listening connected.</h2><p>Saved your refresh token to <code>.env.local</code>. You can close this tab.</p></body>"
    );

    console.log("Spotify Listening connected. Saved SPOTIFY_REFRESH_TOKEN to .env.local.");
    server.close(() => process.exit(0));
  } catch (err) {
    res.writeHead(500);
    res.end("Unexpected error");
    console.error(err);
    server.close(() => process.exit(1));
  }
});

server.listen(Number(redirectUrl.port || 8888), redirectUrl.hostname, () => {
  console.log(`Listening on ${REDIRECT_URI}`);
  if (NO_OPEN) {
    console.log("Open this URL in your browser (or an Incognito window):\n");
    console.log(authUrl.toString() + "\n");
  } else {
    console.log("Opening Spotify authorization in your browser...");
    console.log(`If it does not open automatically (or to try Incognito), visit:\n${authUrl.toString()}\n`);
    openBrowser(authUrl.toString());
  }
});
