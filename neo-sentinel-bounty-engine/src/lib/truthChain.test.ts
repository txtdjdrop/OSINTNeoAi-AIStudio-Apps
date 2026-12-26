import test from 'node:test';
import assert from 'node:assert/strict';
import nodeCrypto from 'node:crypto';

import { hmacSha256Hex, sha256Hex, utf8ToBytes } from './crypto';
import {
  generateInclusionProof,
  merkleTreeHash,
  verifyInclusionProof,
  verifyInclusionProofDetailed,
} from './merkle';
import {
  computeBlockHash,
  computeEntryHash,
  computeGateHash,
  GENESIS_HASH,
  splitAtomicClaims,
  triangulateVerdict,
  verifyLedgerIntegrity,
  type LedgerStore,
} from './truthChainLogic';
import {
  DEFAULT_GATE_POLICIES,
  evaluateGatePolicies,
  validatePolicyRuleInput,
  type GatePolicyRule,
} from './gatePolicyLogic';

test('isomorphic SHA-256 and HMAC-SHA256 match Node crypto byte-for-byte', () => {
  const samples = ['', 'hello', 'OsintNeoAi Truth Chain v1 — RFC 6962', 'a'.repeat(128)];
  for (const s of samples) {
    const expectedHash = nodeCrypto.createHash('sha256').update(s, 'utf8').digest('hex');
    assert.equal(sha256Hex(s), expectedHash);

    const expectedHmac = nodeCrypto
      .createHmac('sha256', 'unit-test-secret-key')
      .update(s, 'utf8')
      .digest('hex');
    assert.equal(hmacSha256Hex('unit-test-secret-key', s), expectedHmac);
  }
});

test('RFC 6962 Merkle tree and O(log n) inclusion proofs verify for all tree sizes', () => {
  for (const size of [1, 2, 3, 5, 7, 8, 13]) {
    const leaves = Array.from({ length: size }, (_, i) => utf8ToBytes(`entry-hash-${i}`));
    const rootHex = Buffer.from(merkleTreeHash(leaves)).toString('hex');

    for (let idx = 0; idx < size; idx++) {
      const proof = generateInclusionProof(leaves, idx);
      assert.ok(proof.length <= Math.ceil(Math.log2(Math.max(size, 2))) + 1);
      const result = verifyInclusionProofDetailed(leaves[idx], idx, size, proof, rootHex);
      assert.equal(result.valid, true, `Proof failed for size=${size}, idx=${idx}`);
      assert.equal(result.computedRootHex, rootHex);
    }

    // Tampered leaf must fail verification
    const proof0 = generateInclusionProof(leaves, 0);
    assert.equal(
      verifyInclusionProof(utf8ToBytes('tampered-leaf'), 0, size, proof0, rootHex),
      false
    );
  }
});

test('atomic claim splitter separates multi-sentence, numbered, and semicolon claims', () => {
  const input = `
    1. Entity Alpha registered in Delaware in 2021.
    2. Reported revenue was $4.2M; beneficial owner remains undisclosed.
    - Domain alpha-intel.org resolves to 198.51.100.42.
  `;
  const claims = splitAtomicClaims(input);
  assert.equal(claims.length, 4);
  assert.equal(claims[0], 'Entity Alpha registered in Delaware in 2021.');
  assert.equal(claims[1], 'Reported revenue was $4.2M');
  assert.equal(claims[2], 'beneficial owner remains undisclosed.');
  assert.equal(claims[3], 'Domain alpha-intel.org resolves to 198.51.100.42.');
});

test('4-state triangulation parks disagreements and ungrounded claims as NOT_YET_DOCUMENTED', () => {
  assert.equal(
    triangulateVerdict('DOCUMENTED', 'DOCUMENTED', ['https://sec.gov/filing']).verdict,
    'DOCUMENTED'
  );
  assert.equal(
    triangulateVerdict('CONTRADICTED', 'CONTRADICTED', []).verdict,
    'CONTRADICTED'
  );
  assert.equal(
    triangulateVerdict('DOCUMENTED', 'DOCUMENTED', []).verdict,
    'NOT_YET_DOCUMENTED'
  );
  assert.equal(
    triangulateVerdict('DOCUMENTED', 'CONTRADICTED', ['https://example.org']).verdict,
    'NOT_YET_DOCUMENTED'
  );
});

test('self-check detects tampering on entry chain and sealed Merkle blocks', () => {
  const secret = 'test-secret';
  const createdAt = '2026-11-15T12:00:00.000Z';

  const e1Hash = computeEntryHash({
    entryId: 'e1',
    runId: 'r1',
    claimIndex: 0,
    claimText: 'Claim 1',
    verifierAVerdict: 'DOCUMENTED',
    verifierBVerdict: 'DOCUMENTED',
    groundingRefs: ['https://example.com'],
    initialVerdict: 'DOCUMENTED',
    prevHash: GENESIS_HASH,
    createdAt,
  });

  const e2Hash = computeEntryHash({
    entryId: 'e2',
    runId: 'r1',
    claimIndex: 1,
    claimText: 'Claim 2',
    verifierAVerdict: 'CONTRADICTED',
    verifierBVerdict: 'CONTRADICTED',
    groundingRefs: ['https://example.com'],
    initialVerdict: 'CONTRADICTED',
    prevHash: e1Hash,
    createdAt,
  });

  const root = Buffer.from(
    merkleTreeHash([utf8ToBytes(e1Hash), utf8ToBytes(e2Hash)])
  ).toString('hex');

  const blockHash = computeBlockHash({
    merkleRoot: root,
    prevBlockHash: GENESIS_HASH,
    entryCount: 2,
    firstEntryId: 'e1',
    lastEntryId: 'e2',
    createdAt,
  });

  const gateHash = computeGateHash({
    eventId: 'g1',
    gateStage: 'ORIGIN',
    decision: 'PASS',
    runId: 'r1',
    payloadHash: sha256Hex('Claim 1'),
    reason: 'OK',
    prevHash: GENESIS_HASH,
    createdAt,
  });

  const store: LedgerStore = {
    batchSize: 256,
    gates: [
      {
        seqId: 1,
        eventId: 'g1',
        gateStage: 'ORIGIN',
        decision: 'PASS',
        runId: 'r1',
        payloadHash: sha256Hex('Claim 1'),
        reason: 'OK',
        prevHash: GENESIS_HASH,
        eventHash: gateHash,
        hmacSig: hmacSha256Hex(secret, gateHash),
        createdAt,
      },
    ],
    entries: [
      {
        seqId: 1,
        entryId: 'e1',
        runId: 'r1',
        claimIndex: 0,
        claimText: 'Claim 1',
        verifierAVerdict: 'DOCUMENTED',
        verifierBVerdict: 'DOCUMENTED',
        groundingRefs: ['https://example.com'],
        verdict: 'DOCUMENTED',
        bountyReason: 'Agreed',
        userNote: null,
        prevHash: GENESIS_HASH,
        entryHash: e1Hash,
        hmacSig: hmacSha256Hex(secret, e1Hash),
        blockId: 1,
        leafIndex: 0,
        createdAt,
        settledAt: createdAt,
      },
      {
        seqId: 2,
        entryId: 'e2',
        runId: 'r1',
        claimIndex: 1,
        claimText: 'Claim 2',
        verifierAVerdict: 'CONTRADICTED',
        verifierBVerdict: 'CONTRADICTED',
        groundingRefs: ['https://example.com'],
        verdict: 'CONTRADICTED',
        bountyReason: 'Agreed false',
        userNote: null,
        prevHash: e1Hash,
        entryHash: e2Hash,
        hmacSig: hmacSha256Hex(secret, e2Hash),
        blockId: 1,
        leafIndex: 1,
        createdAt,
        settledAt: createdAt,
      },
    ],
    blocks: [
      {
        blockId: 1,
        merkleRoot: root,
        prevBlockHash: GENESIS_HASH,
        blockHash,
        hmacSig: hmacSha256Hex(secret, blockHash),
        entryCount: 2,
        firstEntryId: 'e1',
        lastEntryId: 'e2',
        createdAt,
      },
    ],
  };

  const passReport = verifyLedgerIntegrity(store, secret);
  assert.equal(passReport.status, 'PASS');

  // Tamper with entry 1 hash -> self-check must flag REQUIRES_ATTENTION
  store.entries[0].entryHash = 'f'.repeat(64);
  const failReport = verifyLedgerIntegrity(store, secret);
  assert.equal(failReport.status, 'REQUIRES_ATTENTION');
  assert.equal(failReport.checks.entryChainIntegrity.ok, false);
  assert.equal(failReport.checks.merkleBlocksIntegrity.ok, false);
});

test('user-defined gate policy engine enforces keyword, regex, byte limit, and grounding rules', () => {
  const customRule: GatePolicyRule = {
    id: 'custom-1',
    name: 'No Classified Watermarks',
    stage: 'ORIGIN',
    ruleType: 'KEYWORD_BLACKLIST',
    patternOrLimit: 'TOP_SECRET_DOSSIER, INTERNAL_ONLY',
    action: 'BLOCK',
    enabled: true,
    description: 'Block classified marker',
    createdAt: '2026-11-15T10:00:00.000Z',
  };

  const policies = [...DEFAULT_GATE_POLICIES, customRule];

  // Clean payload passes ORIGIN
  const cleanRes = evaluateGatePolicies('ORIGIN', 'Company X filed Form 10-K in Delaware.', policies);
  assert.equal(cleanRes.decision, 'PASS');

  // SSN regex flags ORIGIN
  const ssnRes = evaluateGatePolicies('ORIGIN', 'Subject ID 123-45-6789 appeared in registry.', policies);
  assert.equal(ssnRes.decision, 'FLAG');
  assert.equal(ssnRes.matchedRules.length, 1);

  // Keyword blacklist blocks ORIGIN (overrides FLAG)
  const blockedRes = evaluateGatePolicies(
    'ORIGIN',
    'TOP_SECRET_DOSSIER with SSN 123-45-6789',
    policies
  );
  assert.equal(blockedRes.decision, 'BLOCK');
  assert.equal(blockedRes.matchedRules.length, 2);

  // Disabled rule does not trigger
  const disabledPolicies = policies.map((p) =>
    p.id === 'custom-1' ? { ...p, enabled: false } : p
  );
  const afterDisable = evaluateGatePolicies('ORIGIN', 'TOP_SECRET_DOSSIER report', disabledPolicies);
  assert.equal(afterDisable.decision, 'PASS');

  // MIRROR min grounding refs check
  const mirrorFlag = evaluateGatePolicies('MIRROR', 'Claim output text', policies, {
    minGroundingCount: 0,
  });
  assert.equal(mirrorFlag.decision, 'FLAG');

  // Validation rejects bad regex and negative integer limits
  assert.ok(validatePolicyRuleInput({
    name: 'Bad Regex',
    stage: 'ORIGIN',
    ruleType: 'REGEX_PATTERN',
    patternOrLimit: '[unclosed(',
    action: 'FLAG',
  }));
  assert.equal(
    validatePolicyRuleInput({
      name: 'Valid Max Bytes',
      stage: 'ORIGIN',
      ruleType: 'MAX_PAYLOAD_BYTES',
      patternOrLimit: '4096',
      action: 'BLOCK',
    }),
    null
  );
});
