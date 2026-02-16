import type { CantonClient } from "../canton-client.js";

export async function listParties(
  client: CantonClient,
): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const parties = await client.listParties();

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            source: client.source,
            count: parties.length,
            parties,
          },
          null,
          2,
        ),
      },
    ],
  };
}
