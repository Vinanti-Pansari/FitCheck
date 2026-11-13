const test = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("../app");
const { createOutfitStore } = require("../services/outfits");

const png = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c6360000000020001e221bc330000000049454e44ae426082", "hex");
const wav = Buffer.from("524946462400000057415645666d74201000000001000100401f0000803e0000020010006461746100000000", "hex");
const analysis = { summary: "Casual", strengths: ["Color"], suggestions: ["Layer"], colorPalette: ["blue"] };

async function setup(t, overrides = {}) {
  const calls = [];
  const dependencies = {
    auth: { verifyIdToken: async (token, revoked) => {
      assert.equal(revoked, true);
      if (token !== "good") throw Object.assign(new Error("invalid token"), { code: "auth/invalid-id-token" });
      return { uid: "user-1" };
    } },
    analyze: async (args) => { calls.push(["analyze", args]); return analysis; },
    store: { save: async (args) => { calls.push(["save", args]); return { ...args, image: undefined, audio: undefined, analysis }; } },
    ...overrides,
  };
  const server = createApp(dependencies, { allowedOrigins: ["http://localhost:3000"] }).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const url = `http://127.0.0.1:${server.address().port}/analyze`;
  const form = () => {
    const body = new FormData();
    body.append("image", new Blob([png], { type: "image/png" }), "outfit.png");
    return body;
  };
  return { calls, url, form };
}

test("saves details and a voice note with the authenticated image analysis", async (t) => {
  const { calls, url, form } = await setup(t);
  const body = form();
  body.append("outfitName", "  Weekend  ");
  body.append("occasion", "Everyday");
  body.append("category", "Casual");
  body.append("audio", new Blob([wav], { type: "audio/wav" }), "note.wav");
  const response = await fetch(url, { method: "POST", headers: { Authorization: "Bearer good", Origin: "http://localhost:3000" }, body });
  assert.equal(response.status, 201);
  assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:3000");
  assert.deepEqual((await response.json()).outfit.analysis, analysis);
  assert.deepEqual(calls.map(([name]) => name), ["analyze", "save"]);
  const saved = calls[1][1];
  assert.equal(saved.userId, "user-1");
  assert.equal(saved.outfitName, "Weekend");
  assert.equal(saved.occasion, "Everyday");
  assert.equal(saved.category, "Casual");
  assert.deepEqual(saved.audio.buffer, wav);
  assert.equal(saved.audio.mimeType, "audio/wav");
});

test("supports image-only clients and rejects invalid authentication and media", async (t) => {
  const { calls, url, form } = await setup(t);
  assert.equal((await fetch(url, { method: "POST", body: form() })).status, 401);
  const badAudio = form();
  badAudio.append("audio", new Blob(["not audio"], { type: "audio/wav" }), "note.wav");
  assert.equal((await fetch(url, { method: "POST", headers: { Authorization: "Bearer good" }, body: badAudio })).status, 415);
  const unexpected = form();
  unexpected.append("other", "value");
  assert.equal((await fetch(url, { method: "POST", headers: { Authorization: "Bearer good" }, body: unexpected })).status, 400);
  assert.deepEqual(calls, []);
  assert.equal((await fetch(url, { method: "POST", headers: { Authorization: "Bearer good" }, body: form() })).status, 201);
});

test("allows only configured browser origins", async (t) => {
  const { url } = await setup(t);
  const headers = { Origin: "http://localhost:3000", "Access-Control-Request-Method": "POST" };
  const allowed = await fetch(url, { method: "OPTIONS", headers });
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get("access-control-allow-origin"), headers.Origin);
  const denied = await fetch(url, { method: "OPTIONS", headers: { ...headers, Origin: "https://untrusted.example" } });
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get("access-control-allow-origin"), null);
});

test("stores the image, voice note, and metadata on success", async () => {
  const saved = [];
  let record;
  const ref = {
    create: async () => {},
    set: async (value) => { record = value; },
  };
  const bucket = { file: (name) => ({
    name,
    save: async (data, options) => saved.push({ name, data, options }),
  }) };
  const store = createOutfitStore({ collection: () => ({ doc: () => ref }) }, bucket);
  const result = await store.save({
    userId: "user-1", image: png, mimeType: "image/png", analysis,
    outfitName: "Weekend", occasion: "Everyday", category: "Casual", audio: { buffer: wav, mimeType: "audio/wav" },
  });
  assert.equal(saved.length, 2);
  assert.deepEqual(saved[1].data, wav);
  assert.equal(saved[1].options.metadata.contentType, "audio/wav");
  assert.equal(record.voiceNote.storagePath, saved[1].name);
  assert.equal(record.outfitName, "Weekend");
  assert.equal(record.occasion, "Everyday");
  assert.equal(record.category, "Casual");
  assert.equal(record.status, "uploaded");
  assert.equal(record.outfitId, result.outfitId);
  assert.ok(record.createdAt instanceof Date);
  assert.deepEqual(result, record);
});

test("deletes the image and record when voice note storage fails", async () => {
  const calls = [];
  const ref = {
    create: async () => calls.push("create"),
    delete: async () => calls.push("delete-record"),
  };
  const bucket = { file: (name) => ({
    name,
    save: async () => {
      calls.push(name.endsWith("/voice-note") ? "save-audio" : "save-image");
      if (name.endsWith("/voice-note")) throw Object.assign(new Error("conflict"), { code: 412 });
    },
    delete: async () => calls.push(name.endsWith("/voice-note") ? "delete-audio" : "delete-image"),
  }) };
  const store = createOutfitStore({ collection: () => ({ doc: () => ref }) }, bucket);
  await assert.rejects(store.save({ userId: "user-1", image: png, mimeType: "image/png", analysis, audio: { buffer: wav, mimeType: "audio/wav" } }), /conflict/);
  assert.deepEqual(calls, ["create", "save-image", "save-audio", "delete-record", "delete-image"]);
});
