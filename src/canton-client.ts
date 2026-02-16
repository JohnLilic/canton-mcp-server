/**
 * Canton Ledger API client abstraction.
 *
 * Defines TypeScript interfaces mirroring Canton's gRPC Ledger API,
 * with two implementations:
 *   - MockCantonClient: returns realistic fake data for testing/demos
 *   - GrpcCantonClient: stub for connecting to a real Canton node
 */

// ---------------------------------------------------------------------------
// Domain types (modeled after Canton's gRPC Ledger API protos)
// ---------------------------------------------------------------------------

/** Identifier for a Daml template, e.g. "Iou:Iou" in package "abc123" */
export interface TemplateId {
  packageId: string;
  moduleName: string;
  entityName: string;
}

/** A Daml-LF value — simplified to JSON-compatible record for MCP transport */
export type DamlValue = Record<string, unknown>;

/** A created event from the transaction stream */
export interface CreatedEvent {
  eventId: string;
  contractId: string;
  templateId: TemplateId;
  payload: DamlValue;
  signatories: string[];
  observers: string[];
  createdAt: string;
}

/** An archived (consumed) event */
export interface ArchivedEvent {
  eventId: string;
  contractId: string;
  templateId: TemplateId;
}

export type TransactionEvent =
  | { kind: "created"; event: CreatedEvent }
  | { kind: "archived"; event: ArchivedEvent };

/** A flat transaction from the ledger */
export interface Transaction {
  transactionId: string;
  offset: string;
  effectiveAt: string;
  events: TransactionEvent[];
}

/** Active contract as returned by the Active Contract Set service */
export interface ActiveContract {
  contractId: string;
  templateId: TemplateId;
  payload: DamlValue;
  signatories: string[];
  observers: string[];
  createdAt: string;
}

/** A party known to the participant node */
export interface PartyDetails {
  partyId: string;
  displayName: string;
  isLocal: boolean;
}

/** Network health status */
export interface NetworkStatus {
  participantId: string;
  ledgerId: string;
  healthy: boolean;
  activeContractCount: number;
  knownPartyCount: number;
  latestOffset: string;
}

// ---------------------------------------------------------------------------
// Query / filter types
// ---------------------------------------------------------------------------

export interface TransactionFilter {
  party?: string | undefined;
  templateId?: string | undefined;
  startTime?: string | undefined;
  endTime?: string | undefined;
  limit?: number | undefined;
}

export interface ActiveContractFilter {
  party?: string | undefined;
  templateId?: string | undefined;
  limit?: number | undefined;
}

// ---------------------------------------------------------------------------
// Client interface
// ---------------------------------------------------------------------------

export interface CantonClient {
  readonly source: "mock" | "live";

  searchTransactions(filter: TransactionFilter): Promise<Transaction[]>;
  getTransaction(transactionId: string): Promise<Transaction | null>;
  listActiveContracts(filter: ActiveContractFilter): Promise<ActiveContract[]>;
  getContract(contractId: string): Promise<ActiveContract | null>;
  listParties(): Promise<PartyDetails[]>;
  getNetworkStatus(): Promise<NetworkStatus>;
}

// ---------------------------------------------------------------------------
// Mock implementation — realistic Canton-style data
// ---------------------------------------------------------------------------

const MOCK_PARTIES: PartyDetails[] = [
  {
    partyId: "Alice::1220abcdef1234567890abcdef1234567890abcdef1234567890abcdef12345678",
    displayName: "Alice",
    isLocal: true,
  },
  {
    partyId: "Bob::1220fedcba0987654321fedcba0987654321fedcba0987654321fedcba09876543",
    displayName: "Bob",
    isLocal: true,
  },
  {
    partyId: "Bank::1220aabbccdd11223344aabbccdd11223344aabbccdd11223344aabbccdd112233",
    displayName: "Global Bank",
    isLocal: false,
  },
];

function mockTemplateId(module: string, entity: string): TemplateId {
  return {
    packageId: "daml-finance-0.1.0::abcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    moduleName: module,
    entityName: entity,
  };
}

const MOCK_CONTRACTS: ActiveContract[] = [
  {
    contractId: "#1:0",
    templateId: mockTemplateId("Daml.Finance.Iou", "Iou"),
    payload: {
      issuer: MOCK_PARTIES[2]!.partyId,
      owner: MOCK_PARTIES[0]!.partyId,
      currency: "USD",
      amount: "1000000.00",
      observers: [],
    },
    signatories: [MOCK_PARTIES[2]!.partyId, MOCK_PARTIES[0]!.partyId],
    observers: [],
    createdAt: "2025-01-15T10:30:00Z",
  },
  {
    contractId: "#2:0",
    templateId: mockTemplateId("Daml.Finance.Iou", "Iou"),
    payload: {
      issuer: MOCK_PARTIES[2]!.partyId,
      owner: MOCK_PARTIES[1]!.partyId,
      currency: "EUR",
      amount: "500000.00",
      observers: [MOCK_PARTIES[0]!.partyId],
    },
    signatories: [MOCK_PARTIES[2]!.partyId, MOCK_PARTIES[1]!.partyId],
    observers: [MOCK_PARTIES[0]!.partyId],
    createdAt: "2025-01-16T14:20:00Z",
  },
  {
    contractId: "#3:0",
    templateId: mockTemplateId("Daml.Finance.Account", "Account"),
    payload: {
      owner: MOCK_PARTIES[0]!.partyId,
      custodian: MOCK_PARTIES[2]!.partyId,
      accountId: "ACC-001",
      description: "Main trading account",
    },
    signatories: [MOCK_PARTIES[0]!.partyId, MOCK_PARTIES[2]!.partyId],
    observers: [],
    createdAt: "2025-01-10T09:00:00Z",
  },
  {
    contractId: "#4:0",
    templateId: mockTemplateId("Daml.Finance.Transfer", "TransferProposal"),
    payload: {
      from: MOCK_PARTIES[0]!.partyId,
      to: MOCK_PARTIES[1]!.partyId,
      asset: { currency: "USD", amount: "50000.00" },
      reason: "Invoice payment Q1-2025",
    },
    signatories: [MOCK_PARTIES[0]!.partyId],
    observers: [MOCK_PARTIES[1]!.partyId],
    createdAt: "2025-02-01T11:45:00Z",
  },
];

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    transactionId: "tx-001-abcdef1234",
    offset: "000000000000000010",
    effectiveAt: "2025-01-15T10:30:00Z",
    events: [
      {
        kind: "created",
        event: {
          eventId: "#tx-001-abcdef1234:0",
          contractId: MOCK_CONTRACTS[0]!.contractId,
          templateId: MOCK_CONTRACTS[0]!.templateId,
          payload: MOCK_CONTRACTS[0]!.payload,
          signatories: MOCK_CONTRACTS[0]!.signatories,
          observers: MOCK_CONTRACTS[0]!.observers,
          createdAt: MOCK_CONTRACTS[0]!.createdAt,
        },
      },
    ],
  },
  {
    transactionId: "tx-002-fedcba5678",
    offset: "000000000000000011",
    effectiveAt: "2025-01-16T14:20:00Z",
    events: [
      {
        kind: "created",
        event: {
          eventId: "#tx-002-fedcba5678:0",
          contractId: MOCK_CONTRACTS[1]!.contractId,
          templateId: MOCK_CONTRACTS[1]!.templateId,
          payload: MOCK_CONTRACTS[1]!.payload,
          signatories: MOCK_CONTRACTS[1]!.signatories,
          observers: MOCK_CONTRACTS[1]!.observers,
          createdAt: MOCK_CONTRACTS[1]!.createdAt,
        },
      },
    ],
  },
  {
    transactionId: "tx-003-112233aabb",
    offset: "000000000000000012",
    effectiveAt: "2025-02-01T11:45:00Z",
    events: [
      {
        kind: "created",
        event: {
          eventId: "#tx-003-112233aabb:0",
          contractId: MOCK_CONTRACTS[3]!.contractId,
          templateId: MOCK_CONTRACTS[3]!.templateId,
          payload: MOCK_CONTRACTS[3]!.payload,
          signatories: MOCK_CONTRACTS[3]!.signatories,
          observers: MOCK_CONTRACTS[3]!.observers,
          createdAt: MOCK_CONTRACTS[3]!.createdAt,
        },
      },
      {
        kind: "archived",
        event: {
          eventId: "#tx-003-112233aabb:1",
          contractId: "#0:0",
          templateId: mockTemplateId("Daml.Finance.Transfer", "TransferRequest"),
        },
      },
    ],
  },
];

function templateIdToString(t: TemplateId): string {
  return `${t.moduleName}:${t.entityName}`;
}

function matchesTemplate(
  templateId: TemplateId,
  filter: string,
): boolean {
  const full = templateIdToString(templateId);
  return full.toLowerCase().includes(filter.toLowerCase());
}

function matchesParty(
  signatories: string[],
  observers: string[],
  party: string,
): boolean {
  const lower = party.toLowerCase();
  return (
    signatories.some((s) => s.toLowerCase().includes(lower)) ||
    observers.some((o) => o.toLowerCase().includes(lower))
  );
}

export class MockCantonClient implements CantonClient {
  readonly source = "mock" as const;

  async searchTransactions(
    filter: TransactionFilter,
  ): Promise<Transaction[]> {
    let results = [...MOCK_TRANSACTIONS];

    if (filter.party) {
      results = results.filter((tx) =>
        tx.events.some((e) => {
          if (e.kind === "created") {
            return matchesParty(
              e.event.signatories,
              e.event.observers,
              filter.party!,
            );
          }
          return false;
        }),
      );
    }

    if (filter.templateId) {
      results = results.filter((tx) =>
        tx.events.some((e) =>
          matchesTemplate(e.event.templateId, filter.templateId!),
        ),
      );
    }

    if (filter.startTime) {
      const start = new Date(filter.startTime).getTime();
      results = results.filter(
        (tx) => new Date(tx.effectiveAt).getTime() >= start,
      );
    }

    if (filter.endTime) {
      const end = new Date(filter.endTime).getTime();
      results = results.filter(
        (tx) => new Date(tx.effectiveAt).getTime() <= end,
      );
    }

    const limit = filter.limit ?? 50;
    return results.slice(0, limit);
  }

  async getTransaction(
    transactionId: string,
  ): Promise<Transaction | null> {
    return (
      MOCK_TRANSACTIONS.find(
        (tx) => tx.transactionId === transactionId,
      ) ?? null
    );
  }

  async listActiveContracts(
    filter: ActiveContractFilter,
  ): Promise<ActiveContract[]> {
    let results = [...MOCK_CONTRACTS];

    if (filter.party) {
      results = results.filter((c) =>
        matchesParty(c.signatories, c.observers, filter.party!),
      );
    }

    if (filter.templateId) {
      results = results.filter((c) =>
        matchesTemplate(c.templateId, filter.templateId!),
      );
    }

    const limit = filter.limit ?? 50;
    return results.slice(0, limit);
  }

  async getContract(
    contractId: string,
  ): Promise<ActiveContract | null> {
    return (
      MOCK_CONTRACTS.find((c) => c.contractId === contractId) ?? null
    );
  }

  async listParties(): Promise<PartyDetails[]> {
    return [...MOCK_PARTIES];
  }

  async getNetworkStatus(): Promise<NetworkStatus> {
    return {
      participantId: "participant1::1220aabb",
      ledgerId: "canton-ledger-mock",
      healthy: true,
      activeContractCount: MOCK_CONTRACTS.length,
      knownPartyCount: MOCK_PARTIES.length,
      latestOffset: "000000000000000012",
    };
  }
}

// ---------------------------------------------------------------------------
// gRPC implementation — stub for connecting to a real Canton node
// ---------------------------------------------------------------------------

/**
 * GrpcCantonClient connects to a real Canton participant node via gRPC.
 *
 * ## Prerequisites
 *
 * 1. Install gRPC dependencies:
 *      npm install @grpc/grpc-js @grpc/proto-loader
 *
 * 2. Obtain Canton proto files from the Canton repository:
 *    - com/daml/ledger/api/v2/command_service.proto
 *    - com/daml/ledger/api/v2/transaction_service.proto
 *    - com/daml/ledger/api/v2/state_service.proto
 *    - com/daml/ledger/api/v2/event_query_service.proto
 *    - com/daml/ledger/api/v2/party_management_service.proto
 *    - com/daml/ledger/api/v2/version_service.proto
 *    - google/protobuf/*.proto (standard protobuf types)
 *    - google/rpc/status.proto
 *
 *    These are in the Canton open-source repo under:
 *    canton/community/ledger-api/src/main/protobuf/
 *
 * 3. Generate TypeScript bindings (recommended approach):
 *      npx proto-loader-gen-types \
 *        --longs=String --enums=String --defaults --oneofs \
 *        --grpcLib=@grpc/grpc-js \
 *        -O ./src/generated \
 *        proto/com/daml/ledger/api/v2/*.proto
 *
 *    Or use buf (buf.build) with the connect-es plugin for
 *    a more modern TypeScript-first approach.
 *
 * 4. Swap this client in by setting CANTON_USE_MOCK=false and
 *    providing CANTON_LEDGER_HOST and CANTON_LEDGER_PORT.
 *
 * ## Canton Ledger API v2 services used
 *
 * - TransactionService.GetTransactions — stream flat transactions
 * - TransactionService.GetTransactionById — single transaction lookup
 * - StateService.GetActiveContracts — stream active contract set
 * - StateService.GetConnectedDomains — check connectivity
 * - PartyManagementService.ListKnownParties — enumerate parties
 * - VersionService.GetLedgerApiVersion — health check
 */
export class GrpcCantonClient implements CantonClient {
  readonly source = "live" as const;

  constructor(
    private readonly host: string,
    private readonly port: number,
    private readonly party: string,
  ) {
    // TODO: Initialize gRPC channel
    // const channelCreds = grpc.credentials.createInsecure();
    // this.channel = new grpc.Channel(`${host}:${port}`, channelCreds);
    void this.host;
    void this.port;
    void this.party;
  }

  async searchTransactions(
    _filter: TransactionFilter,
  ): Promise<Transaction[]> {
    // TODO: Use TransactionService.GetTransactions with the
    // appropriate TransactionFilter proto message.
    // Convert the gRPC GetTransactionsResponse stream into
    // our Transaction[] format.
    throw new Error(
      "GrpcCantonClient.searchTransactions not implemented. " +
      "See class JSDoc for setup instructions.",
    );
  }

  async getTransaction(
    _transactionId: string,
  ): Promise<Transaction | null> {
    // TODO: Use TransactionService.GetTransactionById
    throw new Error(
      "GrpcCantonClient.getTransaction not implemented. " +
      "See class JSDoc for setup instructions.",
    );
  }

  async listActiveContracts(
    _filter: ActiveContractFilter,
  ): Promise<ActiveContract[]> {
    // TODO: Use StateService.GetActiveContracts with a
    // TransactionFilter scoped to the party and optional template.
    throw new Error(
      "GrpcCantonClient.listActiveContracts not implemented. " +
      "See class JSDoc for setup instructions.",
    );
  }

  async getContract(
    _contractId: string,
  ): Promise<ActiveContract | null> {
    // TODO: Use StateService.GetActiveContracts filtered to
    // the specific contract ID, or EventQueryService if available.
    throw new Error(
      "GrpcCantonClient.getContract not implemented. " +
      "See class JSDoc for setup instructions.",
    );
  }

  async listParties(): Promise<PartyDetails[]> {
    // TODO: Use PartyManagementService.ListKnownParties
    throw new Error(
      "GrpcCantonClient.listParties not implemented. " +
      "See class JSDoc for setup instructions.",
    );
  }

  async getNetworkStatus(): Promise<NetworkStatus> {
    // TODO: Combine VersionService.GetLedgerApiVersion with
    // StateService.GetConnectedDomains to build status.
    throw new Error(
      "GrpcCantonClient.getNetworkStatus not implemented. " +
      "See class JSDoc for setup instructions.",
    );
  }
}

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

export function createCantonClient(config: {
  useMock: boolean;
  ledgerHost: string;
  ledgerPort: number;
  party: string;
}): CantonClient {
  if (config.useMock) {
    return new MockCantonClient();
  }
  return new GrpcCantonClient(
    config.ledgerHost,
    config.ledgerPort,
    config.party,
  );
}
