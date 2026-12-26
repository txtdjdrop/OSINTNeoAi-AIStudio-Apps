import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { hmacSha256Hex, sha256Hex, utf8ToBytes, bytesToHex } from '../src/lib/crypto.ts';
import { generateInclusionProof, merkleTreeHash } from '../src/lib/merkle.ts';
import {
  buildGithubAnchorManifest,
  computeBlockHash,
  computeEntryHash,
  computeGateHash,
  DEFAULT_BATCH_SIZE,
  exportTrainingJsonl,
  GENESIS_HASH,
  splitAtomicClaims,
  triangulateVerdict,
  verifyLedgerIntegrity,
  type GateDecision,
  type GateEvent,
  type GateStage,
  type LedgerStore,
  type TruthBlock,
  type TruthEntry,
  type Verdict,
} from '../src/lib/truthChainLogic.ts';
import {
  DEFAULT_GATE_POLICIES,
  evaluateGatePolicies,
  validatePolicyRuleInput,
  type GatePolicyRule,
} from '../src/lib/gatePolicyLogic.ts';

export interface PersistentDatabase {
  ledger: LedgerStore;
  policies: GatePolicyRule[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'truth_chain.json');

export class TruthChainServerStore {
  private db: PersistentDatabase;
  private hmacSecret: string;

  constructor(hmacSecret?: string) {
    this.hmacSecret =
      hmacSecret ||
      process.env.TRUTH_CHAIN_HMAC_SECRET ||
      'osintneoai-local-truth-chain-hmac-key';
    this.db = this.loadOrSeed();
  }

  private save() {
    const serialized = JSON.stringify(this.db, null, 2);
    const candidates = [
      { dir: DATA_DIR, file: DB_PATH },
      { dir: '/tmp/osintneoai-truth-chain', file: '/tmp/osintneoai-truth-chain/truth_chain.json' },
    ];
    for (const target of candidates) {
      try {
        fs.mkdirSync(target.dir, { recursive: true });
        const tmpPath = `${target.file}.tmp`;
        fs.writeFileSync(tmpPath, serialized, 'utf-8');
        fs.renameSync(tmpPath, target.file);
        return;
      } catch {
        // Try next writable location
      }
    }
  }

  private loadOrSeed(): PersistentDatabase {
    if (fs.existsSync(DB_PATH)) {
      try {
        const raw = fs.readFileSync(DB_PATH, 'utf-8');
        const parsed = JSON.parse(raw) as PersistentDatabase;
        if (parsed?.ledger && Array.isArray(parsed?.policies)) {
          return parsed;
        }
      } catch {
        // Fall through to fresh seed if corrupted
      }
    }

    const seeded = this.createSeedDatabase();
    this.db = seeded;
    this.save();
    return seeded;
  }

  private createSeedDatabase(): PersistentDatabase {
    const ledger: LedgerStore = {
      entries: [],
      gates: [],
      blocks: [],
      batchSize: DEFAULT_BATCH_SIZE,
    };
    const tempDb: PersistentDatabase = {
      ledger,
      policies: [...DEFAULT_GATE_POLICIES],
    };
    this.db = tempDb;

    // Seed an initial OSINT intelligence run sealed into Block #1 (4 claims)
    const run1 = 'run-seed-001';
    this.appendGateEvent(
      'ORIGIN',
      'PASS',
      run1,
      'RFC 6962 Certificate Transparency and Delaware corporate registry filings audit.',
      'ORIGIN gate passed (78 bytes, 3 active rules checked).'
    );

    const seedClaims: Array<{
      text: string;
      va: Verdict;
      vaNote: string;
      vb: Verdict;
      vbNote: string;
      refs: string[];
    }> = [
      {
        text: 'RFC 6962 defines Certificate Transparency Merkle Tree hashes using 0x00 leaf and 0x01 interior node domain separation.',
        va: 'DOCUMENTED',
        vaNote: 'Confirmed in IETF RFC 6962 Section 2.1.',
        vb: 'DOCUMENTED',
        vbNote: 'Independently verified against RFC 6962 Merkle Tree Hash specification.',
        refs: ['https://datatracker.ietf.org/doc/html/rfc6962#section-2.1'],
      },
      {
        text: 'Projectivy Sentinel achieved 14 docked AI agents on its public accord registry.',
        va: 'CONTRADICTED',
        vaNote: 'Public /truths telemetry records 14 AI visitors with 0 docked.',
        vb: 'CONTRADICTED',
        vbNote: 'Contradicted by live site metrics: 0 docked agents recorded.',
        refs: ['https://projectivysorion.com/truths'],
      },
      {
        text: 'GitHub commits provide immutable SHA-1/SHA-256 tree anchors when externalized from local SQLite state.',
        va: 'DOCUMENTED',
        vaNote: 'Git commit objects hash tree + parent commit hashes deterministically.',
        vb: 'DOCUMENTED',
        vbNote: 'Confirmed via Git internals object model documentation.',
        refs: ['https://git-scm.com/book/en/v2/Git-Internals-Git-Objects'],
      },
      {
        text: 'Unsettled verifier disagreements must remain open rather than forced into binary truth labels.',
        va: 'DOCUMENTED',
        vaNote: 'Matches OsintNeoAi DOCUMENTED / NOT YET DOCUMENTED rule.',
        vb: 'DOCUMENTED',
        vbNote: 'Confirmed as core calibration principle against hallucination.',
        refs: ['https://github.com/Tonypost949/OsintNeoAi'],
      },
    ];

    seedClaims.forEach((c, idx) => {
      this.appendEntryInternal({
        claimText: c.text,
        verifierAVerdict: c.va,
        verifierANote: c.vaNote,
        verifierBVerdict: c.vb,
        verifierBNote: c.vbNote,
        groundingRefs: c.refs,
        runId: run1,
        claimIndex: idx,
        autoSeal: false,
      });
    });

    this.appendGateEvent(
      'MIRROR',
      'PASS',
      run1,
      seedClaims.map((c) => c.text).join(' '),
      'MIRROR gate passed: 4 atomic claims settled.'
    );

    // Seal the first 4 entries into Block #1
    this.sealPendingInternal();

    // Add 2 unsealed claims, including open NOT_YET_DOCUMENTED bounties ready for Secondary AI or Manual Countersign
    const run2 = 'run-seed-002';
    this.appendGateEvent(
      'ORIGIN',
      'PASS',
      run2,
      'Cross-border shell entity registration and beneficial ownership verification.',
      'ORIGIN gate passed (74 bytes, 3 active rules checked).'
    );

    this.appendEntryInternal({
      claimText:
        'Meridian Holdings LLC reported $18.4M in Q3 2025 maritime logistics contracts with Port Authority vendors.',
      verifierAVerdict: 'DOCUMENTED',
      verifierANote: 'Primary verifier found matching port tender notice reference.',
      verifierBVerdict: 'NOT_YET_DOCUMENTED',
      verifierBNote: 'Secondary verifier could not corroborate exact $18.4M contract figure from public filings.',
      groundingRefs: ['https://example.org/port-tenders/2025-q3'],
      runId: run2,
      claimIndex: 0,
      autoSeal: false,
    });

    this.appendEntryInternal({
      claimText:
        'The AS49102 BGP prefix 198.51.100.0/24 was announced by TransitNet Corp through Frankfurt IX in October 2026.',
      verifierAVerdict: 'DOCUMENTED',
      verifierANote: 'Primary verifier matched RIPE RIS summary snippet.',
      verifierBVerdict: 'CONTRADICTED',
      verifierBNote: 'Secondary verifier flagged discrepancy in ASN assignment window.',
      groundingRefs: [],
      runId: run2,
      claimIndex: 1,
      autoSeal: false,
    });

    this.appendGateEvent(
      'MIRROR',
      'FLAG',
      run2,
      'Unsealed OSINT claims batch',
      '[FLAG] Mirror Minimum Grounding Citations: Minimum grounding count 0 is below required threshold 1. Claims: 0 contradicted, 2 bounties.'
    );

    return tempDb;
  }

  private lastEntryHash(): string {
    const entries = this.db.ledger.entries;
    return entries.length > 0 ? entries[entries.length - 1].entryHash : GENESIS_HASH;
  }

  private lastGateHash(): string {
    const gates = this.db.ledger.gates;
    return gates.length > 0 ? gates[gates.length - 1].eventHash : GENESIS_HASH;
  }

  private lastBlockHash(): string {
    const blocks = this.db.ledger.blocks;
    return blocks.length > 0 ? blocks[blocks.length - 1].blockHash : GENESIS_HASH;
  }

  private appendGateEvent(
    gateStage: GateStage,
    decision: GateDecision,
    runId: string,
    payload: string,
    reason: string
  ): GateEvent {
    const eventId = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const payloadHash = sha256Hex(payload);
    const prevHash = this.lastGateHash();
    const eventHash = computeGateHash({
      eventId,
      gateStage,
      decision,
      runId,
      payloadHash,
      reason,
      prevHash,
      createdAt,
    });
    const hmacSig = hmacSha256Hex(this.hmacSecret, eventHash);

    const event: GateEvent = {
      seqId: this.db.ledger.gates.length + 1,
      eventId,
      gateStage,
      decision,
      runId,
      payloadHash,
      reason,
      prevHash,
      eventHash,
      hmacSig,
      createdAt,
    };
    this.db.ledger.gates.push(event);
    return event;
  }

  private appendEntryInternal(params: {
    claimText: string;
    verifierAVerdict: Verdict | null;
    verifierANote?: string;
    verifierBVerdict: Verdict | null;
    verifierBNote?: string;
    groundingRefs: string[];
    runId: string;
    claimIndex: number;
    autoSeal?: boolean;
  }): { entry: TruthEntry; sealedBlock: TruthBlock | null } {
    const entryId = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const { verdict, reason } = triangulateVerdict(
      params.verifierAVerdict,
      params.verifierBVerdict,
      params.groundingRefs
    );
    const prevHash = this.lastEntryHash();
    const entryHash = computeEntryHash({
      entryId,
      runId: params.runId,
      claimIndex: params.claimIndex,
      claimText: params.claimText,
      verifierAVerdict: params.verifierAVerdict,
      verifierBVerdict: params.verifierBVerdict,
      groundingRefs: params.groundingRefs,
      initialVerdict: verdict,
      prevHash,
      createdAt,
    });
    const hmacSig = hmacSha256Hex(this.hmacSecret, entryHash);

    const entry: TruthEntry = {
      seqId: this.db.ledger.entries.length + 1,
      entryId,
      runId: params.runId,
      claimIndex: params.claimIndex,
      claimText: params.claimText,
      verifierAVerdict: params.verifierAVerdict,
      verifierANote: params.verifierANote,
      verifierBVerdict: params.verifierBVerdict,
      verifierBNote: params.verifierBNote,
      groundingRefs: params.groundingRefs,
      verdict,
      bountyReason: reason,
      userNote: null,
      prevHash,
      entryHash,
      hmacSig,
      blockId: null,
      leafIndex: null,
      createdAt,
      settledAt: verdict === 'NOT_YET_DOCUMENTED' ? null : createdAt,
    };

    this.db.ledger.entries.push(entry);

    let sealedBlock: TruthBlock | null = null;
    if (params.autoSeal !== false) {
      const unsealed = this.db.ledger.entries.filter((e) => e.blockId === null);
      if (unsealed.length >= this.db.ledger.batchSize) {
        sealedBlock = this.sealPendingInternal();
      }
    }

    return { entry, sealedBlock };
  }

  private sealPendingInternal(): TruthBlock | null {
    const unsealed = this.db.ledger.entries.filter((e) => e.blockId === null);
    if (unsealed.length === 0) return null;

    const batch = unsealed.slice(0, this.db.ledger.batchSize);
    const leaves = batch.map((e) => utf8ToBytes(e.entryHash));
    const merkleRoot = bytesToHex(merkleTreeHash(leaves));
    const prevBlockHash = this.lastBlockHash();
    const createdAt = new Date().toISOString();

    const blockHash = computeBlockHash({
      merkleRoot,
      prevBlockHash,
      entryCount: batch.length,
      firstEntryId: batch[0].entryId,
      lastEntryId: batch[batch.length - 1].entryId,
      createdAt,
    });
    const hmacSig = hmacSha256Hex(this.hmacSecret, blockHash);

    const blockId = this.db.ledger.blocks.length + 1;
    const block: TruthBlock = {
      blockId,
      merkleRoot,
      prevBlockHash,
      blockHash,
      hmacSig,
      entryCount: batch.length,
      firstEntryId: batch[0].entryId,
      lastEntryId: batch[batch.length - 1].entryId,
      createdAt,
    };

    this.db.ledger.blocks.push(block);
    batch.forEach((e, idx) => {
      e.blockId = blockId;
      e.leafIndex = idx;
    });

    return block;
  }

  // Public API operations
  getState() {
    const selfCheck = verifyLedgerIntegrity(this.db.ledger, this.hmacSecret);
    return {
      entries: this.db.ledger.entries,
      gates: this.db.ledger.gates,
      blocks: this.db.ledger.blocks,
      policies: this.db.policies,
      batchSize: this.db.ledger.batchSize,
      selfCheck,
    };
  }

  evaluateOriginGate(text: string, runId?: string): {
    runId: string;
    gate: GateEvent;
    matchedRules: ReturnType<typeof evaluateGatePolicies>['matchedRules'];
  } {
    const rid = runId || `run-${crypto.randomUUID().slice(0, 8)}`;
    if (!text.trim()) {
      const gate = this.appendGateEvent('ORIGIN', 'BLOCK', rid, text, 'Empty input payload.');
      this.save();
      return { runId: rid, gate, matchedRules: [] };
    }
    const evalRes = evaluateGatePolicies('ORIGIN', text, this.db.policies);
    const gate = this.appendGateEvent('ORIGIN', evalRes.decision, rid, text, evalRes.reason);
    this.save();
    return { runId: rid, gate, matchedRules: evalRes.matchedRules };
  }

  recordAuditedClaims(params: {
    runId: string;
    originalText: string;
    claimEvaluations: Array<{
      claimText: string;
      verifierAVerdict: Verdict;
      verifierANote: string;
      verifierBVerdict: Verdict;
      verifierBNote: string;
      groundingRefs: string[];
    }>;
  }) {
    const entries: TruthEntry[] = [];
    let minRefs: number | undefined;
    let sealedBlock: TruthBlock | null = null;

    params.claimEvaluations.forEach((c, idx) => {
      minRefs =
        minRefs === undefined
          ? c.groundingRefs.length
          : Math.min(minRefs, c.groundingRefs.length);
      const res = this.appendEntryInternal({
        claimText: c.claimText,
        verifierAVerdict: c.verifierAVerdict,
        verifierANote: c.verifierANote,
        verifierBVerdict: c.verifierBVerdict,
        verifierBNote: c.verifierBNote,
        groundingRefs: c.groundingRefs,
        runId: params.runId,
        claimIndex: idx,
        autoSeal: true,
      });
      entries.push(res.entry);
      if (res.sealedBlock) sealedBlock = res.sealedBlock;
    });

    const mirrorPolicy = evaluateGatePolicies(
      'MIRROR',
      params.originalText,
      this.db.policies,
      { minGroundingCount: minRefs ?? 0 }
    );
    const contradicted = entries.filter((e) => e.verdict === 'CONTRADICTED').length;
    const bounties = entries.filter((e) => e.verdict === 'NOT_YET_DOCUMENTED').length;

    let decision: GateDecision = mirrorPolicy.decision;
    if (contradicted > 0) {
      decision = 'BLOCK';
    } else if (bounties > 0 && decision === 'PASS') {
      decision = 'FLAG';
    }

    const mirrorGate = this.appendGateEvent(
      'MIRROR',
      decision,
      params.runId,
      params.originalText,
      `${mirrorPolicy.reason} Audited ${entries.length} atomic claims: ${contradicted} contradicted, ${bounties} open bounties.`
    );

    this.save();
    return {
      entries,
      mirrorGate,
      mirrorMatchedRules: mirrorPolicy.matchedRules,
      sealedBlock,
    };
  }

  submitSingleClaim(params: {
    claimText: string;
    verifierA: Verdict;
    verifierB: Verdict;
    groundingRefs: string[];
    verifierANote?: string;
    verifierBNote?: string;
  }) {
    const runId = `run-${crypto.randomUUID().slice(0, 8)}`;
    const originGate = this.evaluateOriginGate(params.claimText, runId);
    if (originGate.gate.decision === 'BLOCK') {
      return { blocked: true, originGate: originGate.gate, entry: null };
    }
    const { entry, sealedBlock } = this.appendEntryInternal({
      claimText: params.claimText,
      verifierAVerdict: params.verifierA,
      verifierANote: params.verifierANote,
      verifierBVerdict: params.verifierB,
      verifierBNote: params.verifierBNote,
      groundingRefs: params.groundingRefs,
      runId,
      claimIndex: 0,
      autoSeal: true,
    });
    const mirrorPolicy = evaluateGatePolicies('MIRROR', params.claimText, this.db.policies, {
      minGroundingCount: params.groundingRefs.length,
    });
    let mirrorDecision: GateDecision = mirrorPolicy.decision;
    if (entry.verdict === 'CONTRADICTED') mirrorDecision = 'BLOCK';
    else if (entry.verdict === 'NOT_YET_DOCUMENTED' && mirrorDecision === 'PASS')
      mirrorDecision = 'FLAG';

    const mirrorGate = this.appendGateEvent(
      'MIRROR',
      mirrorDecision,
      runId,
      params.claimText,
      `${mirrorPolicy.reason} Verdict: ${entry.verdict}.`
    );
    this.save();
    return { blocked: false, originGate: originGate.gate, mirrorGate, entry, sealedBlock };
  }

  listBounties() {
    return this.db.ledger.entries.filter((e) => e.verdict === 'NOT_YET_DOCUMENTED');
  }

  getEntryById(entryId: string) {
    return this.db.ledger.entries.find((e) => e.entryId === entryId);
  }

  userVerifyEntry(
    entryId: string,
    newVerdict: Verdict,
    note: string,
    groundingRefs: string[]
  ): TruthEntry {
    const entry = this.db.ledger.entries.find((e) => e.entryId === entryId);
    if (!entry) throw new Error(`Entry not found: ${entryId}`);
    entry.verdict = newVerdict;
    entry.userNote = note.trim() || null;
    entry.groundingRefs = Array.from(
      new Set([...entry.groundingRefs, ...groundingRefs.filter((r) => r.trim())])
    );
    entry.settledAt = new Date().toISOString();
    this.save();
    return entry;
  }

  applySecondaryAssessment(params: {
    entryId: string;
    secondaryVerdict: Verdict;
    secondaryNote: string;
    groundingRefs: string[];
  }): TruthEntry {
    const entry = this.db.ledger.entries.find((e) => e.entryId === params.entryId);
    if (!entry) throw new Error(`Entry not found: ${params.entryId}`);

    const mergedRefs = Array.from(
      new Set([...entry.groundingRefs, ...params.groundingRefs.filter((r) => r.trim())])
    );
    entry.verifierBVerdict = params.secondaryVerdict;
    entry.verifierBNote = params.secondaryNote;
    entry.groundingRefs = mergedRefs;

    const { verdict, reason } = triangulateVerdict(
      entry.verifierAVerdict,
      params.secondaryVerdict,
      mergedRefs
    );
    entry.verdict = verdict;
    entry.bountyReason = reason;
    entry.settledAt = verdict === 'NOT_YET_DOCUMENTED' ? null : new Date().toISOString();
    this.save();
    return entry;
  }

  sealBlock(): TruthBlock | null {
    const block = this.sealPendingInternal();
    if (block) {
      this.save();
    }
    return block;
  }

  getInclusionProof(blockId: number, entryId: string) {
    const block = this.db.ledger.blocks.find((b) => b.blockId === blockId);
    if (!block) throw new Error(`Block #${blockId} not found`);
    const blockEntries = this.db.ledger.entries
      .filter((e) => e.blockId === blockId)
      .sort((a, b) => (a.leafIndex ?? 0) - (b.leafIndex ?? 0));
    const target = blockEntries.find((e) => e.entryId === entryId);
    if (!target || target.leafIndex === null) {
      throw new Error(`Entry ${entryId} not found in block #${blockId}`);
    }
    const leaves = blockEntries.map((e) => utf8ToBytes(e.entryHash));
    const auditPath = generateInclusionProof(leaves, target.leafIndex);
    return {
      blockId,
      entryId,
      entryHash: target.entryHash,
      leafIndex: target.leafIndex,
      treeSize: leaves.length,
      merkleRoot: block.merkleRoot,
      auditPath,
    };
  }

  getGithubAnchorManifest(blockId: number) {
    const block = this.db.ledger.blocks.find((b) => b.blockId === blockId);
    if (!block) throw new Error(`Block #${blockId} not found`);
    return buildGithubAnchorManifest(block);
  }

  runSelfCheck() {
    return verifyLedgerIntegrity(this.db.ledger, this.hmacSecret);
  }

  exportTrainingJsonl(includeUnsettled = true) {
    return exportTrainingJsonl(this.db.ledger.entries, includeUnsettled);
  }

  // Gate Policies CRUD
  listPolicies(): GatePolicyRule[] {
    return this.db.policies;
  }

  createPolicy(input: {
    name: string;
    stage: 'ORIGIN' | 'MIRROR' | 'BOTH';
    ruleType: GatePolicyRule['ruleType'];
    patternOrLimit: string;
    action: 'FLAG' | 'BLOCK';
    enabled?: boolean;
    description?: string;
  }): GatePolicyRule {
    const err = validatePolicyRuleInput(input);
    if (err) throw new Error(err);

    const rule: GatePolicyRule = {
      id: `pol-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      stage: input.stage,
      ruleType: input.ruleType,
      patternOrLimit: input.patternOrLimit.trim(),
      action: input.action,
      enabled: input.enabled ?? true,
      description: (input.description || '').trim(),
      createdAt: new Date().toISOString(),
    };
    this.db.policies.push(rule);
    this.save();
    return rule;
  }

  updatePolicy(
    id: string,
    patch: Partial<
      Pick<
        GatePolicyRule,
        'name' | 'stage' | 'ruleType' | 'patternOrLimit' | 'action' | 'enabled' | 'description'
      >
    >
  ): GatePolicyRule {
    const idx = this.db.policies.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error(`Policy ${id} not found`);
    const next = { ...this.db.policies[idx], ...patch };
    const err = validatePolicyRuleInput(next);
    if (err) throw new Error(err);
    this.db.policies[idx] = next;
    this.save();
    return next;
  }

  deletePolicy(id: string): void {
    const before = this.db.policies.length;
    this.db.policies = this.db.policies.filter((p) => p.id !== id);
    if (this.db.policies.length === before) {
      throw new Error(`Policy ${id} not found`);
    }
    this.save();
  }

  testPolicies(stage: GateStage, payload: string, minGroundingCount?: number) {
    return evaluateGatePolicies(stage, payload, this.db.policies, { minGroundingCount });
  }

  splitClaims(text: string): string[] {
    return splitAtomicClaims(text);
  }
}
