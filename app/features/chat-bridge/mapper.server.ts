import type { ChatBridgeSettings } from "./schema";

type UnknownRecord = Record<string, unknown>;

function normalizeConnector(raw: unknown) {
  const input = (raw ?? {}) as UnknownRecord;
  return {
    enabled: Boolean(input.enabled),
    url: typeof input.url === "string" ? input.url : "",
  };
}

export function mapFormToSettings(formData: FormData): ChatBridgeSettings {
  const enabled = (key: string) => formData.get(key) === "on";
  const value = (key: string) => String(formData.get(key) || "");

  return {
    appName: value("appName") || "Chat bridge",
    launcher: {
      enabled: enabled("launcher_enabled"),
      position: value("launcher_position") === "left" ? "left" : "right",
      label: value("launcher_label") || "Chat bridge",
    },
    calling: {
      enabled: enabled("calling_enabled"),
      endpoint:
        value("calling_endpoint") || "https://app.68.183.248.241.nip.io/calling",
    },
    connectors: {
      messenger: { enabled: enabled("messenger_enabled"), url: value("messenger_url") },
      whatsapp: { enabled: enabled("whatsapp_enabled"), url: value("whatsapp_url") },
      instagram: { enabled: enabled("instagram_enabled"), url: value("instagram_url") },
      tiktok: { enabled: enabled("tiktok_enabled"), url: value("tiktok_url") },
      telegram: { enabled: enabled("telegram_enabled"), url: value("telegram_url") },
      chatBridgeChat: {
        enabled: enabled("chat_bridge_chat_enabled"),
        url: value("chat_bridge_chat_url"),
      },
    },
  };
}

export function normalizeStoredSettings(input: unknown): ChatBridgeSettings {
  const raw = (input ?? {}) as UnknownRecord;
  const launcher = (raw.launcher ?? {}) as UnknownRecord;
  const calling = (raw.calling ?? {}) as UnknownRecord;
  const connectors = (raw.connectors ?? {}) as UnknownRecord;

  return {
    appName: typeof raw.appName === "string" ? raw.appName : "Chat bridge",
    launcher: {
      enabled: Boolean(launcher.enabled),
      position: launcher.position === "left" ? "left" : "right",
      label: typeof launcher.label === "string" ? launcher.label : "Chat bridge",
    },
    calling: {
      enabled: Boolean(calling.enabled),
      endpoint:
        typeof calling.endpoint === "string"
          ? calling.endpoint
          : "https://app.68.183.248.241.nip.io/calling",
    },
    connectors: {
      messenger: normalizeConnector(connectors.messenger),
      whatsapp: normalizeConnector(connectors.whatsapp),
      instagram: normalizeConnector(connectors.instagram),
      tiktok: normalizeConnector(connectors.tiktok),
      telegram: normalizeConnector(connectors.telegram),
      chatBridgeChat: normalizeConnector(connectors.chatBridgeChat),
    },
  };
}
