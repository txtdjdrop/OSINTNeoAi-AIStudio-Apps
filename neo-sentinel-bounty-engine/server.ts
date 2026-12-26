import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TruthChainServerStore } from './server/ledgerStore.ts';
import { runSecondaryVerifier, triangulateClaimWithDualAI } from './server/geminiVerifiers.ts';
import type { Verdict } from './src/lib/truthChainLogic.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: '1mb' }));

const store = new TruthChainServerStore();

// 1. Complete Dashboard State & Self-Check
app.get('/api/truth-chain/state', (_req, res) => {
  res.json(store.getState());
});

app.get('/api/truth-chain/verdict', (_req, res) => {
  res.json(store.runSelfCheck());
});

// 2. Origin/Mirror Gate Policies CRUD + Dry-Run Test
app.get('/api/truth-chain/policies', (_req, res) => {
  res.json({ policies: store.listPolicies() });
});

app.post('/api/truth-chain/policies', (req, res) => {
  try {
    const created = store.createPolicy(req.body);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid policy rule' });
  }
});

app.patch('/api/truth-chain/policies/:id', (req, res) => {
  try {
    const updated = store.updatePolicy(req.params.id, req.body);
    res.json(updated);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to update policy';
    res.status(msg.includes('not found') ? 404 : 400).json({ error: msg });
  }
});

app.delete('/api/truth-chain/policies/:id', (req, res) => {
  try {
    store.deletePolicy(req.params.id);
    res.json({ deleted: req.params.id });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Policy not found' });
  }
});

app.post('/api/truth-chain/policies/test', (req, res) => {
  const { stage = 'ORIGIN', payload = '', minGroundingCount } = req.body || {};
  const normalizedStage = String(stage).toUpperCase() === 'MIRROR' ? 'MIRROR' : 'ORIGIN';
  res.json(store.testPolicies(normalizedStage, String(payload), minGroundingCount));
});

// 3. Evaluate Intelligence Text (Origin Gate -> Atomic Split -> Dual AI or Manual -> Mirror Gate)
app.post('/api/truth-chain/evaluate', async (req, res) => {
  try {
    const {
      text,
      mode = 'DUAL_AI',
      manualVerifierA = 'DOCUMENTED',
      manualVerifierB = 'NOT_YET_DOCUMENTED',
      manualRefs = [],
    } = req.body || {};

    if (typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'Input text is required.' });
    }

    // Step 1: Origin Gate Check against user-defined policies
    const originResult = store.evaluateOriginGate(text);
    if (originResult.gate.decision === 'BLOCK') {
      return res.status(422).json({
        blocked: true,
        originGate: originResult.gate,
        matchedRules: originResult.matchedRules,
        error: `Origin Gate BLOCKED payload: ${originResult.gate.reason}`,
      });
    }

    // Step 2: Atomic Claim Splitting
    const claims = store.splitClaims(text);
    if (claims.length === 0) {
      return res.status(400).json({ error: 'No atomic claims could be extracted from input.' });
    }

    // Step 3: Claim Verification (Dual AI with Google Grounding OR Manual Mode)
    const claimEvaluations: Array<{
      claimText: string;
      verifierAVerdict: Verdict;
      verifierANote: string;
      verifierBVerdict: Verdict;
      verifierBNote: string;
      groundingRefs: string[];
    }> = [];

    if (mode === 'DUAL_AI') {
      const limitedClaims = claims.slice(0, 8);
      for (const claim of limitedClaims) {
        const tri = await triangulateClaimWithDualAI(claim);
        claimEvaluations.push({
          claimText: claim,
          verifierAVerdict: tri.verifierA.verdict,
          verifierANote: `[${tri.verifierA.model}] ${tri.verifierA.note}`,
          verifierBVerdict: tri.verifierB.verdict,
          verifierBNote: `[${tri.verifierB.model}] ${tri.verifierB.note}`,
          groundingRefs: tri.mergedRefs,
        });
      }
    } else {
      const refs = Array.isArray(manualRefs)
        ? manualRefs.filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
        : [];
      for (const claim of claims) {
        claimEvaluations.push({
          claimText: claim,
          verifierAVerdict: manualVerifierA as Verdict,
          verifierANote: 'Manual/Operator Verifier A verdict',
          verifierBVerdict: manualVerifierB as Verdict,
          verifierBNote: 'Manual/Operator Verifier B verdict',
          groundingRefs: refs,
        });
      }
    }

    // Step 4: Persist entries & Mirror Gate evaluation
    const recorded = store.recordAuditedClaims({
      runId: originResult.runId,
      originalText: text,
      claimEvaluations,
    });

    res.json({
      blocked: false,
      runId: originResult.runId,
      originGate: originResult.gate,
      originMatchedRules: originResult.matchedRules,
      ...recorded,
      state: store.getState(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Evaluation failed';
    res.status(500).json({ error: message });
  }
});

// 4. Direct Triangulated Claim Submission
app.post('/api/truth-chain/claims', (req, res) => {
  try {
    const { claimText, verifierA, verifierB, groundingRefs = [] } = req.body || {};
    if (typeof claimText !== 'string' || !claimText.trim()) {
      return res.status(400).json({ error: 'claimText is required.' });
    }
    const result = store.submitSingleClaim({
      claimText: claimText.trim(),
      verifierA: verifierA || 'NOT_YET_DOCUMENTED',
      verifierB: verifierB || 'NOT_YET_DOCUMENTED',
      groundingRefs: Array.isArray(groundingRefs) ? groundingRefs : [],
    });
    if (result.blocked) {
      return res.status(422).json({
        blocked: true,
        originGate: result.originGate,
        error: `Origin Gate BLOCKED claim: ${result.originGate.reason}`,
      });
    }
    res.status(201).json({ ...result, state: store.getState() });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to submit claim' });
  }
});

// 5. Bounty Queue: Manual Countersign & Secondary AI Re-assessment
app.get('/api/truth-chain/bounties', (_req, res) => {
  res.json({ bounties: store.listBounties() });
});

app.post('/api/truth-chain/entries/:entryId/verify', (req, res) => {
  try {
    const { verdict = 'USER_VERIFIED', note = '', groundingRefs = [] } = req.body || {};
    const valid: Verdict[] = [
      'DOCUMENTED',
      'CONTRADICTED',
      'NOT_YET_DOCUMENTED',
      'USER_VERIFIED',
    ];
    if (!valid.includes(verdict)) {
      return res.status(400).json({ error: `Invalid verdict: ${verdict}` });
    }
    const updated = store.userVerifyEntry(
      req.params.entryId,
      verdict,
      String(note),
      Array.isArray(groundingRefs) ? groundingRefs : []
    );
    res.json({ entry: updated, state: store.getState() });
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Entry not found' });
  }
});

app.post('/api/truth-chain/bounties/:entryId/reassess', async (req, res) => {
  try {
    const entry = store.getEntryById(req.params.entryId);
    if (!entry) {
      return res.status(404).json({ error: 'Entry not found' });
    }
    const assessment = await runSecondaryVerifier(entry.claimText);
    const updated = store.applySecondaryAssessment({
      entryId: entry.entryId,
      secondaryVerdict: assessment.verdict,
      secondaryNote: `[${assessment.model}] ${assessment.note}`,
      groundingRefs: assessment.groundingRefs,
    });
    res.json({ assessment, entry: updated, state: store.getState() });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Secondary AI reassessment failed',
    });
  }
});

// 6. RFC 6962 Block Sealing, O(log n) Inclusion Proofs & GitHub Anchor
app.post('/api/truth-chain/blocks/seal', (_req, res) => {
  const block = store.sealBlock();
  if (!block) {
    return res.status(400).json({ error: 'No unsealed claims available to seal.' });
  }
  res.json({ block, state: store.getState() });
});

app.get('/api/truth-chain/blocks/:blockId/proof/:entryId', (req, res) => {
  try {
    const blockId = Number(req.params.blockId);
    const proof = store.getInclusionProof(blockId, req.params.entryId);
    res.json(proof);
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Proof not found' });
  }
});

app.get('/api/truth-chain/blocks/:blockId/anchor', (req, res) => {
  try {
    const blockId = Number(req.params.blockId);
    res.json(store.getGithubAnchorManifest(blockId));
  } catch (err) {
    res.status(404).json({ error: err instanceof Error ? err.message : 'Block not found' });
  }
});

// 7. Calibration Training Export (JSONL)
app.get('/api/truth-chain/export/training.jsonl', (req, res) => {
  const includeUnsettled = req.query.include_unsettled !== 'false';
  const jsonl = store.exportTrainingJsonl(includeUnsettled);
  res.type('text/plain').send(jsonl);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const fallbackDistDir = path.resolve(process.cwd(), 'dist');
    const activeDistDir = fs.existsSync(distDir) ? distDir : fallbackDistDir;
    app.use(express.static(activeDistDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(activeDistDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OsintNeoAi Truth Chain v1 server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
