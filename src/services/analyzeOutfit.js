export async function analyzeOutfit({ user, image, audio, outfitName, occasion, category }) {
  const baseUrl = process.env.REACT_APP_ANALYZE_BASE_URL;
  if (!baseUrl) throw new Error("The analysis service is not configured.");
  if (!user) throw new Error("Please sign in before saving an outfit.");

  const form = new FormData();
  form.append("image", image);
  form.append("outfitName", outfitName);
  form.append("occasion", occasion);
  form.append("category", category);
  if (audio) form.append("audio", audio);

  const token = await user.getIdToken();
  const response = await fetch(`${baseUrl.replace(/\/+$/, "")}/analyze`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!response.headers.get("content-type")?.includes("application/json")) {
    throw new Error(`The analysis service returned an unexpected response (${response.status}).`);
  }
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || `Analysis failed (${response.status}).`);
  if (!body.outfit?.analysis) throw new Error("The analysis service returned an invalid response.");
  return body.outfit;
}
