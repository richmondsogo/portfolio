import { execSync } from "node:child_process";

function run(cmd) {
  execSync(cmd, { stdio: "inherit" });
}

console.log("1/3 Running vault, MDX, lint, and type checks...");
run("node scripts/sync-vault-assets.mjs");
run("pnpm check");

const status = execSync("git status --porcelain content public/images/writing", {
  encoding: "utf8",
}).trim();

if (!status) {
  console.log("No vault changes to publish.");
  process.exit(0);
}

console.log("2/3 Committing verified Obsidian vault changes...");
run("git add content public/images/writing");
run('git commit -m "content: publish obsidian vault updates"');

console.log("3/3 Pushing to origin/main (triggers CI + Vercel deploy)...");
run("git push origin main");
