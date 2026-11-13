import { analyzeOutfit } from "./analyzeOutfit";

afterEach(() => {
  delete process.env.REACT_APP_ANALYZE_BASE_URL;
  jest.restoreAllMocks();
});

test("sends the signed-in user's image, details and voice note", async () => {
  process.env.REACT_APP_ANALYZE_BASE_URL = "http://localhost:5000/";
  const outfit = { analysis: { summary: "Great" } };
  global.fetch = jest.fn().mockResolvedValue({ ok: true, headers: new Headers({ "content-type": "application/json" }), json: async () => ({ outfit }) });
  const user = { getIdToken: jest.fn().mockResolvedValue("test-token") };
  const image = new File(["photo"], "outfit.png", { type: "image/png" });
  const audio = new File(["audio"], "note.wav", { type: "audio/wav" });

  await expect(analyzeOutfit({ user, image, audio, outfitName: "Weekend", occasion: "Everyday" })).resolves.toEqual(outfit);
  const [url, options] = global.fetch.mock.calls[0];
  expect(url).toBe("http://localhost:5000/analyze");
  expect(options.headers.Authorization).toBe("Bearer test-token");
  expect(options.body.get("image")).toBe(image);
  expect(options.body.get("audio")).toBe(audio);
  expect(options.body.get("outfitName")).toBe("Weekend");
  expect(options.body.get("occasion")).toBe("Everyday");
});

test("surfaces API errors instead of reporting success", async () => {
  process.env.REACT_APP_ANALYZE_BASE_URL = "http://localhost:5000";
  global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 415, headers: new Headers({ "content-type": "application/json" }), json: async () => ({ error: "Unsupported image" }) });
  await expect(analyzeOutfit({ user: { getIdToken: async () => "token" }, image: new File(["x"], "x") }))
    .rejects.toThrow("Unsupported image");
});
