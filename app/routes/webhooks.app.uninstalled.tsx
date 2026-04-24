import type { ActionFunctionArgs } from "react-router";
import db from "../db.server";
import { verifyShopifyWebhook } from "../utils/verifyWebhook.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const verified = await verifyShopifyWebhook(request);
  if (!verified.ok) {
    return new Response("Invalid webhook", { status: 401 });
  }

  await db.session.deleteMany({ where: { shop: verified.shop } });
  return new Response();
};
