/**
 * Environment configuration for the Canton MCP server.
 *
 * Set CANTON_USE_MOCK=true (default) to use the mock client for
 * testing and demos. Set to false and provide CANTON_LEDGER_HOST/PORT
 * to connect to a real Canton participant node.
 */
export interface CantonConfig {
  ledgerHost: string;
  ledgerPort: number;
  party: string;
  useMock: boolean;
}

export function loadConfig(): CantonConfig {
  return {
    ledgerHost: process.env["CANTON_LEDGER_HOST"] ?? "localhost",
    ledgerPort: Number(process.env["CANTON_LEDGER_PORT"] ?? "6865"),
    party: process.env["CANTON_PARTY"] ?? "Alice::1220abcdef",
    useMock: process.env["CANTON_USE_MOCK"] !== "false",
  };
}
