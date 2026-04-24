import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { useState } from "react";
import type { ActionFunctionArgs, LoaderFunctionArgs } from "react-router";
import { Form, useActionData, useLoaderData } from "react-router";
import { login } from "../../shopify.server";

function getError(result: unknown) {
  const message = String(result || "");
  if (!message || message === "null" || message === "undefined") return {};
  return { shop: message };
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const result = await login(request);
  return { errors: getError(result) };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const result = await login(request);
  return { errors: getError(result) };
};

export default function LoginRoute() {
  const loaderData = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const [shop, setShop] = useState("");
  const { errors } = actionData || loaderData;

  return (
    <AppProvider embedded={false}>
      <s-page heading="Chat bridge">
        <Form method="post">
          <s-section heading="Log in">
            <label>
              Shop domain
              <input
                name="shop"
                value={shop}
                onChange={(e) => setShop(e.currentTarget.value)}
                placeholder="example.myshopify.com"
              />
            </label>
            {errors.shop ? <p>{errors.shop}</p> : null}
            <button type="submit">Log in</button>
          </s-section>
        </Form>
      </s-page>
    </AppProvider>
  );
}
