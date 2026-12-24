import type { LogDay, UploadSettings } from "./store";

/** Why nothing was uploaded. The texts for it are in src/text. */
export type Why = "token" | "access" | "public" | "offline" | "other";
export class UploadError extends Error { constructor(public why: Why) { super(why); } }

/** Learning goes on when an upload fails, so the learner only hears of it after three days. */
export const stuck = (u: UploadSettings | null, now = Date.now()): Why | null => (u?.failed && now - u.failed.since >= 3 * 86_400_000 ? u.failed.why : null);

/** "owner/name", also from a pasted link. */
export function parseRepo(text: string): string | null {
  const m = /^(?:https:\/\/github\.com\/)?([\w-]+\/[\w.-]+?)(?:\.git)?\/?$/.exec(text.trim());
  return m && m[1];
}

const base64 = (bytes: Uint8Array) => { let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
/** The `sha` GitHub gives a file with this content. */
async function shaOf(bytes: Uint8Array) {
  const head = new TextEncoder().encode(`blob ${bytes.length}\0`), all = new Uint8Array(head.length + bytes.length);
  all.set(head); all.set(bytes, head.length);
  return [...new Uint8Array(await crypto.subtle.digest("SHA-1", all))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** `stop` ends the upload when the learner removes the token: what is on its way is cut off, and nothing else is sent. */
type Target = UploadSettings & { stop?: AbortSignal };

/** `cache`: GitHub lets the browser keep answers for a minute, and an old `sha` would be refused. */
async function call({ token, stop }: Target, path: string, init: RequestInit = {}): Promise<Response> {
  try {
    stop?.throwIfAborted();
    const late = AbortSignal.timeout(60_000);
    return await fetch(`https://api.github.com/repos/${path}`, {
      ...init, cache: "no-store", signal: stop ? AbortSignal.any([stop, late]) : late,
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github.object+json", "X-GitHub-Api-Version": "2022-11-28" },
    });
  } catch { throw new UploadError("offline"); }
}
const refuse = (status: number): never => { throw new UploadError(status === 401 ? "token" : status === 403 || status === 404 ? "access" : "other"); };

/** Emails and answers are private, so the repository has to be private too, every time. */
async function checkPrivate(to: Target) {
  const r = await call(to, to.repo);
  if (!r.ok) refuse(r.status);
  if ((await r.json()).private !== true) throw new UploadError("public");
}

/** Writes a whole file, so doing it twice does no harm. Nothing is sent when it has not changed. Returns its new `sha`, which GitHub wants to see the next time. */
async function put(to: Target, path: string, text: string, sha: string | undefined): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  if (sha && sha === await shaOf(bytes)) return sha;
  const send = (known: string | undefined) => call(to, `${to.repo}/contents/${path}`, { method: "PUT", body: JSON.stringify({ message: `Update ${path}`, content: base64(bytes), sha: known }) });
  let r = await send(sha);
  if (r.status === 409 || r.status === 422) {
    const there = await call(to, `${to.repo}/contents/${path}`);
    if (!there.ok && there.status !== 404) refuse(there.status);
    r = await send(there.ok ? (await there.json()).sha : undefined);
  }
  if (!r.ok) refuse(r.status);
  return (await r.json()).content.sha;
}

/** Sends the progress and every day of the log with something new. `sent` is called after each day, so a break in between loses nothing. */
export async function uploadAll(to: Target, progress: string, days: Record<string, LogDay>, sent: (day: string, lines: number) => Promise<void>): Promise<Record<string, string>> {
  await checkPrivate(to);
  const shas = { ...to.shas };
  for (const [day, { lines, sent: before }] of Object.entries(days)) {
    if (lines.length <= before) continue;
    const path = `log/${day}-${to.device}.jsonl`;
    shas[path] = await put(to, path, `${lines.join("\n")}\n`, shas[path]);
    await sent(day, lines.length);
  }
  shas["progress.json"] = await put(to, "progress.json", progress, shas["progress.json"]);
  return shas;
}
