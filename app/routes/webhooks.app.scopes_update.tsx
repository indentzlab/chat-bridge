import type { ActionFunctionArgs } from "react-router";
import db from "../db.server";
import { verifyShopifyWebhook } from "../utils/verifyWebhook.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const verified = await verifyShopifyWebhook(request);
  if (!verified.ok) {
    return new Response("Invalid webhook", { status: 401 });
  }

  const payload = (verified.payload ?? {}) as { current?: string[] };
  await db.session.updateMany({
    where: { shop: verified.shop },
    data: { scope: (payload.current ?? []).join(",") },
  });

  return new Response();
};
