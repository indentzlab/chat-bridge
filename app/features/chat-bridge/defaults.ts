import type { ChatBridgeSettings } from "./schema";

export const defaultChatBridgeSettings: ChatBridgeSettings = {
  appName: "Chat bridge",
  launcher: {
    enabled: true,
    position: "right",
    label: "Chat bridge",
  },
  calling: {
    enabled: true,
    endpoint: "https://app.68.183.248.241.nip.io/calling",
  },
  connectors: {
    messenger: { enabled: true, url: "" },
    whatsapp: { enabled: true, url: "" },
    instagram: { enabled: true, url: "" },
    tiktok: { enabled: false, url: "" },
    telegram: { enabled: true, url: "" },
    chatBridgeChat: { enabled: true, url: "" },
  },
};
