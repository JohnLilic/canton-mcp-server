import type { CantonClient } from "../canton-client.js";

export interface ListActiveContractsArgs {
  party?: string | undefined;
  template_id?: string | undefined;
  limit?: number | undefined;
}

export async function listActiveContracts(
  client: CantonClient,
  args: ListActiveContractsArgs,
): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const contracts = await client.listActiveContracts({
    party: args.party,
    templateId: args.template_id,
    limit: args.limit,
  });

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            source: client.source,
            count: contracts.length,
            contracts,
          },
          null,
          2,
        ),
      },
    ],
  };
}
