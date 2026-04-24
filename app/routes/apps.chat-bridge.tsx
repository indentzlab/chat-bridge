import type { LoaderFunctionArgs } from "react-router";
import { ChatBridgeSettingsService } from "../features/chat-bridge/settings.server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.public.appProxy(request);
  const { settings } = await ChatBridgeSettingsService.get(admin);

  return Response.json({
    appName: settings.appName,
    launcher: settings.launcher,
    calling: settings.calling,
    connectors: settings.connectors,
  });
};
