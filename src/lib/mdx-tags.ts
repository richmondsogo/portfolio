/**
 * Registered interactive MDX component names allowed through the Obsidian
 * sanitizer in `src/lib/obsidian.ts`. Whenever you add a new component to
 * `OPTIONAL_DEMO_COMPONENTS` in `src/components/mdx/MdxContent.tsx`, add its
 * tag name here too so `<YourComponent />` is not escaped as plain text.
 */
export const REGISTERED_MDX_COMPONENTS = [
  "CanjiDemo",
  "CameraMonitorDemo",
  "BottomPotDemo",
  "DaybreakDemo",
  "NabuDemo",
  "PseudoScribeDemo",
] as const;
