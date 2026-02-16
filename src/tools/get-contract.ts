import type { CantonClient } from "../canton-client.js";

export interface GetContractArgs {
  contract_id: string;
}

export async function getContract(
  client: CantonClient,
  args: GetContractArgs,
): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const contract = await client.getContract(args.contract_id);

  if (!contract) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              source: client.source,
              error: `Contract '${args.contract_id}' not found`,
            },
            null,
            2,
          ),
        },
      ],
    };
  }

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          { source: client.source, contract },
          null,
          2,
        ),
      },
    ],
  };
}
