import type { ChatBridgeSettings } from "../schema";

type Props = {
  defaultValues: ChatBridgeSettings;
};

function ConnectorRow({
  id,
  title,
  enabled,
  url,
}: {
  id: string;
  title: string;
  enabled: boolean;
  url: string;
}) {
  return (
    <s-box padding="small" border="base" borderRadius="base">
      <s-stack gap="small">
        <s-inline-stack gap="small" align="space-between">
          <s-text>{title}</s-text>
          <input type="checkbox" name={`${id}_enabled`} defaultChecked={enabled} />
        </s-inline-stack>
        <input
          type="url"
          name={`${id}_url`}
          defaultValue={url}
          placeholder={`https://${id}.com/...`}
        />
      </s-stack>
    </s-box>
  );
}

export function ChatBridgeForm({ defaultValues }: Props) {
  const c = defaultValues.connectors;

  return (
    <s-page heading="Chat bridge settings">
      <form method="post">
        <s-stack gap="base">
          <s-section heading="Brand and launcher">
            <s-stack gap="small">
              <label>
                App name
                <input type="text" name="appName" defaultValue={defaultValues.appName} />
              </label>
              <label>
                Launcher label
                <input
                  type="text"
                  name="launcher_label"
                  defaultValue={defaultValues.launcher.label}
                />
              </label>
              <label>
                Launcher position
                <select
                  name="launcher_position"
                  defaultValue={defaultValues.launcher.position}
                >
                  <option value="right">Right</option>
                  <option value="left">Left</option>
                </select>
              </label>
              <label>
                <input
                  type="checkbox"
                  name="launcher_enabled"
                  defaultChecked={defaultValues.launcher.enabled}
                />
                Enable launcher
              </label>
            </s-stack>
          </s-section>

          <s-section heading="Calling module">
            <s-stack gap="small">
              <label>
                Calling endpoint
                <input
                  type="url"
                  name="calling_endpoint"
                  defaultValue={defaultValues.calling.endpoint}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  name="calling_enabled"
                  defaultChecked={defaultValues.calling.enabled}
                />
                Enable calling
              </label>
            </s-stack>
          </s-section>

          <s-section heading="Social connectors">
            <s-stack gap="small">
              <ConnectorRow
                id="messenger"
                title="Messenger"
                enabled={c.messenger.enabled}
                url={c.messenger.url}
              />
              <ConnectorRow
                id="whatsapp"
                title="WhatsApp"
                enabled={c.whatsapp.enabled}
                url={c.whatsapp.url}
              />
              <ConnectorRow
                id="instagram"
                title="Instagram"
                enabled={c.instagram.enabled}
                url={c.instagram.url}
              />
              <ConnectorRow
                id="tiktok"
                title="TikTok"
                enabled={c.tiktok.enabled}
                url={c.tiktok.url}
              />
              <ConnectorRow
                id="telegram"
                title="Telegram"
                enabled={c.telegram.enabled}
                url={c.telegram.url}
              />
              <ConnectorRow
                id="chat_bridge_chat"
                title="Chat bridge chat"
                enabled={c.chatBridgeChat.enabled}
                url={c.chatBridgeChat.url}
              />
            </s-stack>
          </s-section>

          <s-inline-stack align="end">
            <button type="submit">Save settings</button>
          </s-inline-stack>
        </s-stack>
      </form>
    </s-page>
  );
}
