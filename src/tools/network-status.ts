import type { CantonClient } from "../canton-client.js";

export async function networkStatus(
  client: CantonClient,
): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const status = await client.getNetworkStatus();

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          { source: client.source, status },
          null,
          2,
        ),
      },
    ],
  };
}
