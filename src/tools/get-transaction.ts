import type { CantonClient } from "../canton-client.js";

export interface GetTransactionArgs {
  transaction_id: string;
}

export async function getTransaction(
  client: CantonClient,
  args: GetTransactionArgs,
): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const tx = await client.getTransaction(args.transaction_id);

  if (!tx) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              source: client.source,
              error: `Transaction '${args.transaction_id}' not found`,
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
          { source: client.source, transaction: tx },
          null,
          2,
        ),
      },
    ],
  };
}
