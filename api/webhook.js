const Stripe = require("stripe");
module.exports.config = { api: { bodyParser: false } };
async function rawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  return Buffer.concat(chunks);
}
async function redisCommand(path, token) {
  const response = await fetch(process.env.UPSTASH_REDIS_REST_URL.replace(/\/$/, "") + path, { headers: { Authorization: "Bearer " + token } });
  if (!response.ok) throw new Error("Counter storage request failed");
  return response.json();
}
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");
  const secret = process.env.STRIPE_SECRET_KEY;
  const signingSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!secret || !signingSecret || !redisUrl || !redisToken) return res.status(503).send("Webhook is not configured");
  let event;
  try {
    const stripe = new Stripe(secret);
    const body = await rawBody(req);
    event = stripe.webhooks.constructEvent(body, req.headers["stripe-signature"], signingSecret);
  } catch (error) {
    console.error("Webhook signature verification failed:", error.message);
    return res.status(400).send("Invalid webhook signature");
  }
  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      if (session.payment_status === "paid" && session.currency === "usd" && session.amount_total === 100 && session.metadata?.experiment === "one-dollar-social-experiment") {
        const base = redisUrl.replace(/\/$/, "");
        const encodedId = encodeURIComponent("stripe_event_" + event.id);
        const script = "if redis.call('SET', KEYS[1], '1', 'NX', 'EX', 31536000) then return redis.call('INCR', 'one_dollar_verified_count') else return tonumber(redis.call('GET', 'one_dollar_verified_count') or '0') end";
        const once = await fetch(base + "/eval/" + encodeURIComponent(script) + "/1/" + encodedId, { headers: { Authorization: "Bearer " + redisToken } });
        if (!once.ok) throw new Error("Atomic contribution count failed");
        await once.json();
      }
    }
    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("Webhook processing error:", error.message);
    return res.status(500).send("Webhook processing failed");
  }
};