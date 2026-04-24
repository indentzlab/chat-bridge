import crypto from "node:crypto";

type Result =
  | { ok: true; topic: string; shop: string; payload: unknown }
  | { ok: false };

export async function verifyShopifyWebhook(request: Request): Promise<Result> {
  const hmac = request.headers.get("x-shopify-hmac-sha256");
  const topic = request.headers.get("x-shopify-topic");
  const shop = request.headers.get("x-shopify-shop-domain");
  const secret = process.env.SHOPIFY_API_SECRET;

  if (!hmac || !topic || !shop || !secret) {
    return { ok: false };
  }

  const rawBody = await request.text();
  const digest = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("base64");

  const valid =
    hmac.length === digest.length &&
    crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(digest));

  if (!valid) {
    return { ok: false };
  }

  return {
    ok: true,
    topic,
    shop,
    payload: rawBody ? JSON.parse(rawBody) : {},
  };
}
