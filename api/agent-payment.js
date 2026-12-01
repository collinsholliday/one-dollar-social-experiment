const Stripe = require("stripe");

module.exports = async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const profileId = process.env.STRIPE_PROFILE_ID;
  const amount = process.env.MPP_API_CALL_AMOUNT;
  if (!secretKey || !profileId || !amount) {
    return res.status(503).json({
      error: "Agent payments are not activated. Configure STRIPE_SECRET_KEY, STRIPE_PROFILE_ID, and an explicitly chosen MPP_API_CALL_AMOUNT."
    });
  }
  if (!/^\d+(\.\d{1,2})?$/.test(amount) || Number(amount) < 0.50) {
    return res.status(503).json({ error: "MPP_API_CALL_AMOUNT must be at least 0.50 USD for card-based agent payments." });
  }
  try {
    const { Mppx, stripe } = await import("mppx/server");
    const crypto = require("node:crypto");
    const stripeClient = new Stripe(secretKey);
    const mppSecretKey = crypto.createHmac("sha256", secretKey).update("mpp-challenge-signing").digest("base64");
    const stripeMachinePayments = stripe.create({
      client: stripeClient,
      networkId: profileId,
      livemode: !secretKey.includes("_test_")
    });
    const mppx = Mppx.create({
      methods: stripeMachinePayments.defaultMethods(),
      secretKey: mppSecretKey
    });
    const url = "https://" + (req.headers.host || "localhost") + (req.url || "/api/agent-payment");
    const method = req.method || "GET";
    const headers = new Headers(req.headers);
    const init = { method, headers };
    if (method !== "GET" && method !== "HEAD") {
      const body = req.body === undefined ? {} : req.body;
      init.body = typeof body === "string" ? body : JSON.stringify(body);
    }
    const request = new Request(url, init);
    const result = await mppx.charge({ amount })(request);
    const response = result.status === 402
      ? result.challenge
      : result.withReceipt(Response.json({
          data: "Agent payment verified. Access granted to the One Dollar Social Experiment agent endpoint."
        }));
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error("MPP endpoint error:", error.message);
    return res.status(500).json({ error: "Agent payment could not be processed." });
  }
};