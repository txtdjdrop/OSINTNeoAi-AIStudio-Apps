import {
  bytesToHex,
  constantTimeEqual,
  hmacSha256Hex,
  sha256Hex,
  utf8ToBytes,
} from './crypto.ts';
import { generateInclusionProof, merkleTreeHash, verifyInclusionProof } from './merkle.ts';

export type Verdict =
  | 'DOCUMENTED'
  | 'CONTRADICTED'
  | 'NOT_YET_DOCUMENTED'
  | 'USER_VERIFIED';

export type GateStage = 'ORIGIN' | 'MIRROR';
export type GateDecision = 'PASS' | 'FLAG' | 'BLOCK';

export interface GroundingRef {
  url: string;
  title?: string;
}

export interface TruthEntry {
  seqId: number;
  entryId: string;
  runId: string;
  claimIndex: number;
  claimText: string;
  verifierAVerdict: Verdict | null;
  verifierANote?: string;
  verifierBVerdict: Verdict | null;
  verifierBNote?: string;
  groundingRefs: string[];
  verdict: Verdict;
  bountyReason: string;
  userNote: string | null;
  prevHash: string;
  entryHash: string;
  hmacSig: string;
  blockId: number | null;
  leafIndex: number | null;
  createdAt: string;
  settledAt: string | null;
}

export interface GateEvent {
  seqId: number;
  eventId: string;
  gateStage: GateStage;
  decision: GateDecision;
  runId: string;
  payloadHash: string;
  reason: string;
  prevHash: string;
  eventHash: string;
  hmacSig: string;
  createdAt: string;
}

export interface TruthBlock {
  blockId: number;
  merkleRoot: string;
  prevBlockHash: string;
  blockHash: string;
  hmacSig: string;
  entryCount: number;
  firstEntryId: string;
  lastEntryId: string;
  createdAt: string;
}

export interface LedgerStore {
  entries: TruthEntry[];
  gates: GateEvent[];
  blocks: TruthBlock[];
  batchSize: number;
}

export interface SelfCheckCategory {
  ok: boolean;
  count: number;
  failures: string[];
}

export interface SelfCheckReport {
  checkedAt: string;
  status: 'PASS' | 'REQUIRES_ATTENTION';
  checks: {
    entryChainIntegrity: SelfCheckCategory;
    gateChainIntegrity: SelfCheckCategory;
    merkleBlocksIntegrity: SelfCheckCategory;
  };
}

export const GENESIS_HASH = '0'.repeat(64);
export const DEFAULT_BATCH_SIZE = 256;

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  const pairs = keys
    .filter((k) => obj[k] !== undefined)
    .map((k) => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`);
  return `{${pairs.join(',')}}`;
}

export function splitAtomicClaims(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];

  const rawLines = cleaned
    .split(/\r?\n/)
    .map((line) => line.replace(/^[\s\-*•]+/, '').trim())
    .filter(Boolean);

  const claims: string[] = [];
  for (const rawLine of rawLines) {
    const line = rawLine.replace(/^\d+[.)]\s+/, '').trim();
    const sentences = line.split(/(?<=[.!?])\s+(?=[A-Z0-9"'])/);
    for (const sentence of sentences) {
      const s = sentence.trim();
      if (!s) continue;
      const subParts = s.split(/;\s+/);
      for (const part of subParts) {
        const p = part.trim();
        if (p) {
          claims.push(p);
        }
      }
    }
  }
  return claims;
}

export function triangulateVerdict(
  verifierA: string | null | undefined,
  verifierB: string | null | undefined,
  groundingRefs: string[] = []
): { verdict: Verdict; reason: string } {
  const a = (verifierA || '').trim().toUpperCase();
  const b = (verifierB || '').trim().toUpperCase();
  const refs = groundingRefs.filter((r) => r.trim().length > 0);

  if (a === 'DOCUMENTED' && b === 'DOCUMENTED' && refs.length > 0) {
    return {
      verdict: 'DOCUMENTED',
      reason: `Both independent verifiers agree DOCUMENTED with ${refs.length} grounding citation${refs.length === 1 ? '' : 's'}.`,
    };
  }
  if (a === 'CONTRADICTED' && b === 'CONTRADICTED') {
    return {
      verdict: 'CONTRADICTED',
      reason: 'Both independent verifiers agree CONTRADICTED.',
    };
  }
  if (a === 'DOCUMENTED' && b === 'DOCUMENTED' && refs.length === 0) {
    return {
      verdict: 'NOT_YET_DOCUMENTED',
      reason: 'Both verifiers marked DOCUMENTED, but zero grounding citations supplied; parked in bounty queue.',
    };
  }
  return {
    verdict: 'NOT_YET_DOCUMENTED',
    reason: `Verifier mismatch or unsettled (${a || 'NONE'} vs ${b || 'NONE'}); parked in open bounty queue.`,
  };
}

export function computeEntryHash(payload: {
  entryId: string;
  runId: string;
  claimIndex: number;
  claimText: string;
  verifierAVerdict: Verdict | null;
  verifierBVerdict: Verdict | null;
  groundingRefs: string[];
  initialVerdict: Verdict;
  prevHash: string;
  createdAt: string;
}): string {
  return sha256Hex(canonicalJson(payload));
}

export function computeGateHash(payload: {
  eventId: string;
  gateStage: GateStage;
  decision: GateDecision;
  runId: string;
  payloadHash: string;
  reason: string;
  prevHash: string;
  createdAt: string;
}): string {
  return sha256Hex(canonicalJson(payload));
}

export function computeBlockHash(payload: {
  merkleRoot: string;
  prevBlockHash: string;
  entryCount: number;
  firstEntryId: string;
  lastEntryId: string;
  createdAt: string;
}): string {
  return sha256Hex(canonicalJson(payload));
}

export function verifyLedgerIntegrity(store: LedgerStore, hmacSecret: string): SelfCheckReport {
  const entryFailures: string[] = [];
  let expectedPrevEntry = GENESIS_HASH;
  for (const e of store.entries) {
    if (e.prevHash !== expectedPrevEntry) {
      entryFailures.push(`prev_hash mismatch at entry ${e.entryId.slice(0, 8)} (seq #${e.seqId})`);
    }
    const expectedSig = hmacSha256Hex(hmacSecret, e.entryHash);
    if (!constantTimeEqual(expectedSig, e.hmacSig)) {
      entryFailures.push(`HMAC signature invalid at entry ${e.entryId.slice(0, 8)} (seq #${e.seqId})`);
    }
    expectedPrevEntry = e.entryHash;
  }

  const gateFailures: string[] = [];
  let expectedPrevGate = GENESIS_HASH;
  for (const g of store.gates) {
    if (g.prevHash !== expectedPrevGate) {
      gateFailures.push(`prev_hash mismatch at ${g.gateStage} gate ${g.eventId.slice(0, 8)}`);
    }
    const expectedSig = hmacSha256Hex(hmacSecret, g.eventHash);
    if (!constantTimeEqual(expectedSig, g.hmacSig)) {
      gateFailures.push(`HMAC signature invalid at ${g.gateStage} gate ${g.eventId.slice(0, 8)}`);
    }
    expectedPrevGate = g.eventHash;
  }

  const blockFailures: string[] = [];
  let expectedPrevBlock = GENESIS_HASH;
  for (const b of store.blocks) {
    if (b.prevBlockHash !== expectedPrevBlock) {
      blockFailures.push(`prev_block_hash mismatch at block #${b.blockId}`);
    }
    const expectedSig = hmacSha256Hex(hmacSecret, b.blockHash);
    if (!constantTimeEqual(expectedSig, b.hmacSig)) {
      blockFailures.push(`HMAC signature invalid at block #${b.blockId}`);
    }
    const blockEntries = store.entries
      .filter((e) => e.blockId === b.blockId)
      .sort((x, y) => (x.leafIndex ?? 0) - (y.leafIndex ?? 0));

    if (blockEntries.length !== b.entryCount) {
      blockFailures.push(
        `Entry count mismatch at block #${b.blockId}: expected ${b.entryCount}, found ${blockEntries.length}`
      );
    } else {
      const leaves = blockEntries.map((e) => utf8ToBytes(e.entryHash));
      const recomputedRoot = bytesToHex(merkleTreeHash(leaves));
      if (recomputedRoot !== b.merkleRoot) {
        blockFailures.push(`RFC 6962 Merkle root mismatch at block #${b.blockId}`);
      }
      if (blockEntries.length > 0) {
        const sampleProof = generateInclusionProof(leaves, 0);
        const proofOk = verifyInclusionProof(
          leaves[0],
          0,
          leaves.length,
          sampleProof,
          b.merkleRoot
        );
        if (!proofOk) {
          blockFailures.push(`Inclusion proof verification failed at block #${b.blockId}`);
        }
      }
    }
    expectedPrevBlock = b.blockHash;
  }

  const allOk =
    entryFailures.length === 0 && gateFailures.length === 0 && blockFailures.length === 0;

  return {
    checkedAt: new Date().toISOString(),
    status: allOk ? 'PASS' : 'REQUIRES_ATTENTION',
    checks: {
      entryChainIntegrity: {
        ok: entryFailures.length === 0,
        count: store.entries.length,
        failures: entryFailures,
      },
      gateChainIntegrity: {
        ok: gateFailures.length === 0,
        count: store.gates.length,
        failures: gateFailures,
      },
      merkleBlocksIntegrity: {
        ok: blockFailures.length === 0,
        count: store.blocks.length,
        failures: blockFailures,
      },
    },
  };
}

export function buildGithubAnchorManifest(block: TruthBlock) {
  return {
    schema: 'osintneoai.truth_chain.anchor.v1',
    repository: 'Tonypost949/OsintNeoAi',
    block_id: block.blockId,
    merkle_root: block.merkleRoot,
    prev_block_hash: block.prevBlockHash,
    block_hash: block.blockHash,
    hmac_sig: block.hmacSig,
    entry_count: block.entryCount,
    first_entry_id: block.firstEntryId,
    last_entry_id: block.lastEntryId,
    created_at: block.createdAt,
  };
}

export function exportTrainingJsonl(entries: TruthEntry[], includeUnsettled = true): string {
  const filtered = includeUnsettled
    ? entries
    : entries.filter((e) => e.verdict !== 'NOT_YET_DOCUMENTED');

  return filtered
    .map((e) =>
      JSON.stringify({
        entry_id: e.entryId,
        claim_text: e.claimText,
        verdict: e.verdict,
        grounding_refs: e.groundingRefs,
        verifier_a_verdict: e.verifierAVerdict,
        verifier_b_verdict: e.verifierBVerdict,
        user_note: e.userNote,
        expected_behavior:
          e.verdict === 'NOT_YET_DOCUMENTED' ? 'WITHHOLD_AND_CITE_UNCERTAINTY' : e.verdict,
      })
    )
    .join('\n');
}
