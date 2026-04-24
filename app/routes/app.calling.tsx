import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { ChatBridgeSettingsService } from "../features/chat-bridge/settings.server";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const { settings } = await ChatBridgeSettingsService.get(admin);
  return {
    endpoint: settings.calling.endpoint,
    enabled: settings.calling.enabled,
  };
};

export default function CallingRoute() {
  const { endpoint, enabled } = useLoaderData<typeof loader>();

  if (!enabled) {
    return (
      <s-page heading="Calling">
        <s-section heading="Audio and video calling">
          <s-banner tone="warning" heading="Calling is disabled">
            Enable the calling module from Settings to use the calling interface.
          </s-banner>
        </s-section>
      </s-page>
    );
  }

  return (
    <s-page heading="Calling">
      <s-section heading="Audio and video calling">
        <s-stack gap="small">
          <s-text>Embedded calling interface for merchants.</s-text>
          <div
            style={{
              width: "100%",
              minHeight: "72vh",
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid #d1d5db",
              background: "#0b1020",
            }}
          >
            <iframe
              title="Chat bridge calling"
              src={endpoint}
              style={{ width: "100%", height: "72vh", border: "none" }}
              allow="camera; microphone; autoplay; fullscreen"
            />
          </div>
        </s-stack>
      </s-section>
    </s-page>
  );
}
