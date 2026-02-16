import type { CantonClient } from "../canton-client.js";

export interface SearchTransactionsArgs {
  party?: string | undefined;
  template_id?: string | undefined;
  start_time?: string | undefined;
  end_time?: string | undefined;
  limit?: number | undefined;
}

export async function searchTransactions(
  client: CantonClient,
  args: SearchTransactionsArgs,
): Promise<{ content: Array<{ type: "text"; text: string }> }> {
  const results = await client.searchTransactions({
    party: args.party,
    templateId: args.template_id,
    startTime: args.start_time,
    endTime: args.end_time,
    limit: args.limit,
  });

  return {
    content: [
      {
        type: "text",
        text: JSON.stringify(
          {
            source: client.source,
            count: results.length,
            transactions: results,
          },
          null,
          2,
        ),
      },
    ],
  };
}
