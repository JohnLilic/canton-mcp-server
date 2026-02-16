import { describe, expect, it, beforeAll } from "vitest";
import { MockCantonClient } from "../src/canton-client.js";
import { searchTransactions } from "../src/tools/search-transactions.js";
import { getTransaction } from "../src/tools/get-transaction.js";
import { listActiveContracts } from "../src/tools/list-active-contracts.js";
import { getContract } from "../src/tools/get-contract.js";
import { listParties } from "../src/tools/list-parties.js";
import { networkStatus } from "../src/tools/network-status.js";

let client: MockCantonClient;

beforeAll(() => {
  client = new MockCantonClient();
});

function parseResult(
  result: { content: Array<{ type: string; text: string }> },
): Record<string, unknown> {
  return JSON.parse(result.content[0]!.text) as Record<string, unknown>;
}

// -----------------------------------------------------------------------
// canton_search_transactions
// -----------------------------------------------------------------------

describe("canton_search_transactions", () => {
  it("returns all transactions with no filters", async () => {
    const result = await searchTransactions(client, {});
    const data = parseResult(result);

    expect(data["source"]).toBe("mock");
    expect(data["count"]).toBe(3);
    expect(data["transactions"]).toHaveLength(3);
  });

  it("filters by party name", async () => {
    const result = await searchTransactions(client, { party: "Bob" });
    const data = parseResult(result);

    expect((data["count"] as number)).toBeGreaterThanOrEqual(1);
  });

  it("filters by template ID", async () => {
    const result = await searchTransactions(client, {
      template_id: "Iou",
    });
    const data = parseResult(result);

    expect((data["count"] as number)).toBeGreaterThanOrEqual(1);
  });

  it("filters by time range", async () => {
    const result = await searchTransactions(client, {
      start_time: "2025-02-01T00:00:00Z",
      end_time: "2025-12-31T23:59:59Z",
    });
    const data = parseResult(result);

    expect((data["count"] as number)).toBe(1);
  });

  it("respects limit", async () => {
    const result = await searchTransactions(client, { limit: 1 });
    const data = parseResult(result);

    expect(data["count"]).toBe(1);
  });
});

// -----------------------------------------------------------------------
// canton_get_transaction
// -----------------------------------------------------------------------

describe("canton_get_transaction", () => {
  it("returns a transaction by ID", async () => {
    const result = await getTransaction(client, {
      transaction_id: "tx-001-abcdef1234",
    });
    const data = parseResult(result);

    expect(data["source"]).toBe("mock");
    expect(data["transaction"]).toBeDefined();
    const tx = data["transaction"] as Record<string, unknown>;
    expect(tx["transactionId"]).toBe("tx-001-abcdef1234");
  });

  it("returns error for unknown transaction", async () => {
    const result = await getTransaction(client, {
      transaction_id: "nonexistent",
    });
    const data = parseResult(result);

    expect(data["error"]).toContain("not found");
  });
});

// -----------------------------------------------------------------------
// canton_list_active_contracts
// -----------------------------------------------------------------------

describe("canton_list_active_contracts", () => {
  it("returns all contracts with no filters", async () => {
    const result = await listActiveContracts(client, {});
    const data = parseResult(result);

    expect(data["source"]).toBe("mock");
    expect(data["count"]).toBe(4);
  });

  it("filters by template ID", async () => {
    const result = await listActiveContracts(client, {
      template_id: "Account",
    });
    const data = parseResult(result);

    expect(data["count"]).toBe(1);
  });

  it("filters by party", async () => {
    const result = await listActiveContracts(client, {
      party: "Alice",
    });
    const data = parseResult(result);

    expect((data["count"] as number)).toBeGreaterThanOrEqual(1);
  });

  it("respects limit", async () => {
    const result = await listActiveContracts(client, { limit: 2 });
    const data = parseResult(result);

    expect(data["count"]).toBe(2);
  });
});

// -----------------------------------------------------------------------
// canton_get_contract
// -----------------------------------------------------------------------

describe("canton_get_contract", () => {
  it("returns a contract by ID", async () => {
    const result = await getContract(client, { contract_id: "#1:0" });
    const data = parseResult(result);

    expect(data["source"]).toBe("mock");
    expect(data["contract"]).toBeDefined();
    const c = data["contract"] as Record<string, unknown>;
    expect(c["contractId"]).toBe("#1:0");
  });

  it("returns error for unknown contract", async () => {
    const result = await getContract(client, {
      contract_id: "#999:0",
    });
    const data = parseResult(result);

    expect(data["error"]).toContain("not found");
  });
});

// -----------------------------------------------------------------------
// canton_list_parties
// -----------------------------------------------------------------------

describe("canton_list_parties", () => {
  it("returns known parties", async () => {
    const result = await listParties(client);
    const data = parseResult(result);

    expect(data["source"]).toBe("mock");
    expect(data["count"]).toBe(3);
    const parties = data["parties"] as Array<Record<string, unknown>>;
    expect(parties[0]!["displayName"]).toBe("Alice");
  });
});

// -----------------------------------------------------------------------
// canton_network_status
// -----------------------------------------------------------------------

describe("canton_network_status", () => {
  it("returns network health info", async () => {
    const result = await networkStatus(client);
    const data = parseResult(result);

    expect(data["source"]).toBe("mock");
    const status = data["status"] as Record<string, unknown>;
    expect(status["healthy"]).toBe(true);
    expect(status["activeContractCount"]).toBe(4);
    expect(status["knownPartyCount"]).toBe(3);
    expect(status["ledgerId"]).toBe("canton-ledger-mock");
  });
});
