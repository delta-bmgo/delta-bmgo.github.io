/**
 * dev-server warmup — run in the background by `bun run dev`.
 *
 * next dev compiles routes and chunks on demand: the very first
 * browser to ask for the page pays the compile bill. this script
 * waits for the server, then requests both render paths and every
 * /_next chunk the HTML references, so the first real visitor
 * walks into a warm house.
 */
const BASE = "http://localhost:3000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function warmPath(path) {
  let res;
  try {
    res = await fetch(BASE + path, { redirect: "manual" });
  } catch {
    return false;
  }
  if (!res.ok) return false;
  const html = await res.text();
  const urls = [...html.matchAll(/(?:src|href)="(\/_next\/[^"]+)"/g)].map(
    (m) => m[1]
  );
  await Promise.allSettled(
    [...new Set(urls)].map((u) => fetch(BASE + u).catch(() => {}))
  );
  return true;
}

/* up to ~3 minutes for the server to come alive (cold installs) */
for (let i = 0; i < 180; i++) {
  try {
    const r = await fetch(BASE + "/?intro", { redirect: "manual" });
    if (r.ok) break;
  } catch {
    /* not up yet */
  }
  await sleep(1000);
}

await warmPath("/?intro");
await warmPath("/");
console.log("[warm] dev server is warm");
