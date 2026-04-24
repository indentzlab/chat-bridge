import { authenticate } from "../shopify.server";

export async function loader({ request }: { request: Request }) {
  const { session } = await authenticate.admin(request);
  return { shop: session.shop };
}

export default function AppIndex() {
  return (
    <s-page heading="Chat bridge">
      <s-section heading="System model applied">
        <s-stack gap="small">
          <s-text>Primary module: Calling.</s-text>
          <s-text>Storefront model: social launcher + social platform panel.</s-text>
          <s-text>
            Next modules are prepared through connector settings and theme embed.
          </s-text>
        </s-stack>
      </s-section>
    </s-page>
  );
}
