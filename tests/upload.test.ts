import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toLine, type Entry } from "../src/lib/journal";
import { addToLog, deviceId, loadLogs, loadUpload, markSent, pruneLogs, resetSent, saveUpload, type UploadSettings } from "../src/lib/store";
import { parseRepo, stuck, uploadAll } from "../src/lib/upload";

/** GitHub with one repository. It refuses a wrong `sha`, as the real one does. */
function github({ isPrivate = true, tokenWorks = true, canWrite = true } = {}) {
  const files = new Map<string, string>(), puts: string[] = [];
  const hub = { files, puts, isPrivate, tokenWorks, canWrite, online: true, onPut: async () => {} };
  const utf8 = (text: string) => new TextEncoder().encode(text);
  const sha = async (text: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-1", utf8(`blob ${utf8(text).length}\0${text}`)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (!hub.online) throw new TypeError("Load failed");
    const reply = (status: number, body: object = {}) => new Response(JSON.stringify(body), { status });
    if (!hub.tokenWorks) return reply(401);
    const path = /contents\/(.+)$/.exec(url)?.[1];
    if (!path) return reply(200, { private: hub.isPrivate });
    const old = files.get(path);
    if (init.method !== "PUT") return old === undefined ? reply(404) : reply(200, { sha: await sha(old) });
    if (!hub.canWrite) return reply(403);
    const body = JSON.parse(init.body as string);
    if (old !== undefined && !body.sha) return reply(422);
    if (body.sha && (old === undefined || body.sha !== await sha(old))) return reply(409);
    await hub.onPut();
    files.set(path, new TextDecoder().decode(Uint8Array.from(atob(body.content), (c) => c.charCodeAt(0)))); puts.push(path);
    return reply(200, { content: { sha: await sha(files.get(path)!) } });
  });
  return hub;
}

const to = (patch: Partial<UploadSettings> = {}): UploadSettings => ({ repo: "me/data", token: "github_pat_secret", device: "abc123", shas: {}, last: null, failed: null, ...patch });
const today = "2026-12-24", file = `log/${today}-abc123.jsonl`;
const send = async (u = to(), progress = "{}") => uploadAll(u, progress, await loadLogs(), markSent);

beforeEach(async () => { await resetSent(); for (const [day, l] of Object.entries(await loadLogs())) await markSent(day, l.lines.length); await pruneLogs("9999"); });
afterEach(() => vi.unstubAllGlobals());

describe("upload", () => {
  it("sends each day as one file, and the progress", async () => {
    const hub = github();
    await addToLog("2026-12-23", "a"); await addToLog(today, "b"); await addToLog(today, "c");
    await send();
    expect(Object.fromEntries(hub.files)).toEqual({ "log/2026-12-23-abc123.jsonl": "a\n", [file]: "b\nc\n", "progress.json": "{}" });
  });
  it("sends only what is new", async () => {
    const hub = github();
    await addToLog("2026-12-23", "a"); await addToLog(today, "b");
    const shas = await send();
    await addToLog(today, "c"); hub.puts.length = 0;
    await send(to({ shas }));
    expect(hub.puts).toEqual([file]); expect(hub.files.get(file)).toBe("b\nc\n");
  });
  it("knows the sha git gives a file, so an unchanged one is not sent", async () => {
    const hub = github();
    await send(to({ shas: { "progress.json": "ce013625030ba8dba906f756967f9e9ca394464a" } }), "hello\n");
    expect(hub.puts).toEqual([]);
  });
  it("keeps an answer given while an upload is running for the next one", async () => {
    const hub = github();
    await addToLog(today, "a");
    hub.onPut = async () => { hub.onPut = async () => {}; await addToLog(today, "late"); };
    const shas = await send();
    expect((await loadLogs())[today]).toEqual({ lines: ["a", "late"], sent: 1 });
    await send(to({ shas }));
    expect(hub.files.get(file)).toBe("a\nlate\n");
  });
  it("keeps umlauts and Russian as they are", async () => {
    const hub = github(), text = JSON.stringify({ said: "die Straße, für, Übung", why: "Мефи" });
    await addToLog(today, text); await send(to(), text);
    expect(hub.files.get(file)).toBe(`${text}\n`); expect(hub.files.get("progress.json")).toBe(text);
  });
  it("goes on when it does not know the file that is there, or an old one", async () => {
    const hub = github();
    hub.files.set("progress.json", "old"); hub.files.set(file, "older\n");
    await addToLog(today, "a");
    await send(to({ shas: { "progress.json": "0".repeat(40) } }));
    expect(hub.files.get("progress.json")).toBe("{}"); expect(hub.files.get(file)).toBe("a\n");
  });
  it("says why it failed and keeps the log", async () => {
    const hub = github();
    await addToLog(today, "a");
    hub.online = false; await expect(send()).rejects.toMatchObject({ why: "offline" });
    hub.online = true; hub.tokenWorks = false; await expect(send()).rejects.toMatchObject({ why: "token" });
    hub.tokenWorks = true; hub.canWrite = false; await expect(send()).rejects.toMatchObject({ why: "access" });
    expect((await loadLogs())[today]).toEqual({ lines: ["a"], sent: 0 });
  });
  it("sends nothing to a repository that is public", async () => {
    const hub = github({ isPrivate: false });
    await addToLog(today, "a");
    await expect(send()).rejects.toMatchObject({ why: "public" });
    expect(hub.puts).toEqual([]);
  });
  it("is reported after three days without an upload, not before", () => {
    const failed = { since: Date.parse("2026-12-21T10:00Z"), why: "token" as const };
    expect(stuck(to({ failed }), Date.parse("2026-12-24T09:00Z"))).toBeNull();
    expect(stuck(to({ failed }), Date.parse("2026-12-24T10:00Z"))).toBe("token");
    expect(stuck(to())).toBeNull(); expect(stuck(null)).toBeNull();
  });
  it("never sends the token", async () => {
    const hub = github();
    await saveUpload(to()); await addToLog(today, "a"); await send((await loadUpload())!);
    for (const text of hub.files.values()) expect(text).not.toContain("secret");
  });
  it("reads a repository from a name or a link", () => {
    for (const text of ["me/my.data", " me/my.data ", "https://github.com/me/my.data", "https://github.com/me/my.data.git", "https://github.com/me/my.data/"]) expect(parseRepo(text)).toBe("me/my.data");
    for (const text of ["", "me", "https://example.com/me/data", "me/data/tree/main", "me/da ta"]) expect(parseRepo(text)).toBeNull();
  });
});

describe("log on the phone", () => {
  it("drops old days only once they are sent", async () => {
    await addToLog("2026-11-01", "sent"); await addToLog("2026-11-02", "not sent"); await addToLog(today, "new");
    await markSent("2026-11-01", 1); await markSent(today, 1);
    await pruneLogs("2026-11-24");
    expect(Object.keys(await loadLogs())).toEqual(["2026-11-02", today]);
  });
  it("loses no answer when several come at once", async () => {
    await Promise.all(["a", "b", "c", "d"].map((l) => addToLog(today, l)));
    expect((await loadLogs())[today].lines).toHaveLength(4);
  });
  it("keeps one name for the device", async () => { const id = await deviceId(); expect(id).toMatch(/^[0-9a-f]{6}$/); expect(await deviceId()).toBe(id); });
  it("writes the time, the version and what was answered in one line", () => {
    const e: Entry = { k: "word", card: "w:die Straße", stage: "type", grade: "again", fresh: false, first: true, said: "der Straße\n", ok: false, note: "article", skipped: false, s: 4.2 };
    const line = toLine(e, new Date("2026-12-24T10:00:00Z"));
    expect(line).not.toContain("\n");
    expect(JSON.parse(line)).toEqual({ at: "2026-12-24T10:00:00.000Z", v: expect.any(String), ...e });
  });
});
