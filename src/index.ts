#!/usr/bin/env node
/**
 * Canton MCP Server — read-only access to Canton Network ledger data.
 *
 * This is intentionally READ-ONLY. No contract creation, no choice
 * exercises, no writes. AI agents can query but not modify the ledger.
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { loadConfig } from "./config.js";
import { createCantonClient } from "./canton-client.js";
import { searchTransactions } from "./tools/search-transactions.js";
import { getTransaction } from "./tools/get-transaction.js";
import { listActiveContracts } from "./tools/list-active-contracts.js";
import { getContract } from "./tools/get-contract.js";
import { listParties } from "./tools/list-parties.js";
import { networkStatus } from "./tools/network-status.js";

const config = loadConfig();
const client = createCantonClient(config);

const server = new McpServer({
  name: "canton-mcp-server",
  version: "0.1.0",
});

// -- canton_search_transactions ----------------------------------------

server.tool(
  "canton_search_transactions",
  "Search Canton ledger transactions by party, template ID, or time range. " +
    "Returns transaction ID, offset, effective time, and events.",
  {
    party: z
      .string()
      .optional()
      .describe("Filter by party ID or display name"),
    template_id: z
      .string()
      .optional()
      .describe("Filter by Daml template ID (e.g. 'Iou:Iou')"),
    start_time: z
      .string()
      .optional()
      .describe("ISO 8601 start time filter"),
    end_time: z
      .string()
      .optional()
      .describe("ISO 8601 end time filter"),
    limit: z
      .number()
      .int()
      .min(1)
      .max(100)
      .optional()
      .describe("Max results to return (default 50)"),
  },
  async (args) => searchTransactions(client, args),
);

// -- canton_get_transaction --------------------------------------------

server.tool(
  "canton_get_transaction",
  "Get details of a specific Canton transaction by ID. " +
    "Returns the full event tree including created and archived events.",
  {
    transaction_id: z
      .string()
      .describe("The transaction ID to look up"),
  },
  async (args) => getTransaction(client, args),
);

// -- canton_list_active_contracts --------------------------------------

server.tool(
  "canton_list_active_contracts",
  "List active contracts on the Canton ledger, optionally filtered " +
    "by template ID and/or party. Returns contract ID, template, " +
    "payload, signatories, and observers.",
  {
    party: z
      .string()
      .optional()
      .describe("Filter by party ID or display name"),
    template_id: z
      .string()
      .optional()
      .describe("Filter by Daml template ID"),
    limit: z
      .number()
      .int()
      .min(1)
      .max(100)
      .optional()
      .describe("Max results to return (default 50)"),
  },
  async (args) => listActiveContracts(client, args),
);

// -- canton_get_contract -----------------------------------------------

server.tool(
  "canton_get_contract",
  "Get a specific active contract by contract ID. " +
    "Returns the full payload, signatories, observers, and metadata.",
  {
    contract_id: z
      .string()
      .describe("The contract ID to look up (e.g. '#1:0')"),
  },
  async (args) => getContract(client, args),
);

// -- canton_list_parties -----------------------------------------------

server.tool(
  "canton_list_parties",
  "List known parties on the Canton ledger. " +
    "Returns party ID, display name, and whether the party is local.",
  {},
  async () => listParties(client),
);

// -- canton_network_status ---------------------------------------------

server.tool(
  "canton_network_status",
  "Get Canton network health and status information. " +
    "Returns participant ID, ledger ID, health status, counts, " +
    "and latest offset.",
  {},
  async () => networkStatus(client),
);

// -- Start server ------------------------------------------------------

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : String(error);
  process.stderr.write(`Canton MCP server failed to start: ${message}\n`);
  process.exit(1);
});
