const Stripe = require("stripe");
module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!process.env.STRIPE_SECRET_KEY) return res.status(503).json({ error: "Stripe is not configured yet. Add STRIPE_SECRET_KEY in the hosting environment." });
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const protocol = req.headers["x-forwarded-proto"] || "https";
    if (!host) return res.status(400).json({ error: "Unable to determine site address." });
    const origin = `${protocol}://${host}`;
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [{ price_data: { currency: "usd", product_data: { name: "One Dollar Social Experiment contribution", description: "Voluntary one-time contribution; not a charitable donation." }, unit_amount: 100 }, quantity: 1 }],
      success_url: `${origin}/?payment=success`,
      cancel_url: `${origin}/?payment=cancelled`,
      submit_type: "donate",
      metadata: { experiment: "one-dollar-social-experiment", contribution_usd: "1" }
    });
    return res.status(200).json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error.message);
    return res.status(500).json({ error: "Could not start checkout. Please try again." });
  }
};