import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { chatBridgeSettingsSchema } from "../features/chat-bridge/schema";
import { mapFormToSettings } from "../features/chat-bridge/mapper.server";
import { ChatBridgeSettingsService } from "../features/chat-bridge/settings.server";
import { ChatBridgeForm } from "../features/chat-bridge/ui/ChatBridgeForm";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  return ChatBridgeSettingsService.get(admin);
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const mapped = mapFormToSettings(formData);
  const parsed = chatBridgeSettingsSchema.safeParse(mapped);

  if (!parsed.success) {
    return {
      status: "error",
      errors: parsed.error.flatten(),
    };
  }

  const current = await ChatBridgeSettingsService.get(admin);
  await ChatBridgeSettingsService.save(admin, parsed.data, current.installationId);

  return { status: "success" };
};

export default function SettingsRoute() {
  const data = useLoaderData<typeof loader>();
  return <ChatBridgeForm defaultValues={data.settings} />;
}
