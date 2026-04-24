import { defaultChatBridgeSettings } from "./defaults";
import { normalizeStoredSettings } from "./mapper.server";
import type { ChatBridgeSettings } from "./schema";

const CHAT_BRIDGE_NAMESPACE = "chat_bridge";
const CHAT_BRIDGE_KEY = "settings";

export const ChatBridgeSettingsService = {
  async get(admin: any): Promise<{ installationId: string; settings: ChatBridgeSettings }> {
    const response = await admin.graphql(`
      query ChatBridgeSettingsGet {
        currentAppInstallation {
          id
          metafield(namespace: "${CHAT_BRIDGE_NAMESPACE}", key: "${CHAT_BRIDGE_KEY}") {
            value
          }
        }
      }
    `);

    const data = await response.json();
    const installation = data?.data?.currentAppInstallation;
    const installationId = installation?.id;
    const rawValue = installation?.metafield?.value;
    const parsed = rawValue ? JSON.parse(rawValue) : defaultChatBridgeSettings;

    return {
      installationId,
      settings: normalizeStoredSettings(parsed),
    };
  },

  async save(admin: any, settings: ChatBridgeSettings, installationId: string) {
    const response = await admin.graphql(
      `#graphql
      mutation ChatBridgeSettingsSave($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
            key
            namespace
            value
          }
          userErrors {
            field
            message
          }
        }
      }
    `,
      {
        variables: {
          metafields: [
            {
              ownerId: installationId,
              namespace: CHAT_BRIDGE_NAMESPACE,
              key: CHAT_BRIDGE_KEY,
              type: "json",
              value: JSON.stringify(settings),
            },
          ],
        },
      },
    );

    return response.json();
  },

  async ensureInstalled(admin: any) {
    const { installationId, settings } = await this.get(admin);
    if (!installationId) {
      return;
    }
    await this.save(admin, settings || defaultChatBridgeSettings, installationId);
  },
};
