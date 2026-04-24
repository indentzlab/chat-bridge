import { z } from "zod";

const connectorSchema = z.object({
  enabled: z.boolean(),
  url: z.string().default(""),
});

export const chatBridgeSettingsSchema = z.object({
  appName: z.string().min(1).default("Chat bridge"),
  launcher: z.object({
    enabled: z.boolean().default(true),
    position: z.enum(["left", "right"]).default("right"),
    label: z.string().min(1).default("Chat bridge"),
  }),
  calling: z.object({
    enabled: z.boolean().default(true),
    endpoint: z.string().url(),
  }),
  connectors: z.object({
    messenger: connectorSchema,
    whatsapp: connectorSchema,
    instagram: connectorSchema,
    tiktok: connectorSchema,
    telegram: connectorSchema,
    chatBridgeChat: connectorSchema,
  }),
});

export type ChatBridgeSettings = z.infer<typeof chatBridgeSettingsSchema>;
