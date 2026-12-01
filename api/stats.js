module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const base = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!base || !token) return res.status(503).json({ error: "Counter storage is not configured." });
  try {
    const response = await fetch(base.replace(/\/$/, "") + "/get/one_dollar_verified_count", { headers: { Authorization: "Bearer " + token } });
    if (!response.ok) throw new Error("Storage request failed");
    const data = await response.json();
    return res.status(200).json({ count: Number(data.result || 0), verified: true });
  } catch (error) {
    console.error("Counter read error:", error.message);
    return res.status(503).json({ error: "Counter temporarily unavailable." });
  }
};