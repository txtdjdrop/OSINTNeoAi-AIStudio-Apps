import { useState } from 'react';
import { CheckCircle2, Copy, Download, FileCode2, Lock, RefreshCw, ShieldAlert } from 'lucide-react';
import { utf8ToBytes } from '../lib/crypto';
import { verifyInclusionProofDetailed, type ProofVerificationResult } from '../lib/merkle';
import {
  buildGithubAnchorManifest,
  type SelfCheckReport,
  type TruthBlock,
  type TruthEntry,
} from '../lib/truthChainLogic';

interface MerkleAndProofsViewProps {
  blocks: TruthBlock[];
  entries: TruthEntry[];
  selfCheck: SelfCheckReport;
  onRefreshState: () => Promise<void>;
  onSealBlock: () => Promise<void>;
  sealing: boolean;
}

interface ProofPayload {
  blockId: number;
  entryId: string;
  entryHash: string;
  leafIndex: number;
  treeSize: number;
  merkleRoot: string;
  auditPath: string[];
}

export function MerkleAndProofsView({
  blocks,
  entries,
  selfCheck,
  onRefreshState,
  onSealBlock,
  sealing,
}: MerkleAndProofsViewProps) {
  const unsealedCount = entries.filter((e) => e.blockId === null).length;
  const sealedEntries = entries.filter((e) => e.blockId !== null);

  const [selectedEntryId, setSelectedEntryId] = useState<string>(
    sealedEntries[0]?.entryId || ''
  );
  const [proofData, setProofData] = useState<ProofPayload | null>(null);
  const [proofVerify, setProofVerify] = useState<ProofVerificationResult | null>(null);
  const [selectedAnchorBlockId, setSelectedAnchorBlockId] = useState<number | null>(
    blocks[blocks.length - 1]?.blockId ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [includeUnsettledJsonl, setIncludeUnsettledJsonl] = useState(true);
  const [jsonlPreview, setJsonlPreview] = useState<string | null>(null);

  async function handleFetchAndVerifyProof(entryId: string) {
    const entry = entries.find((e) => e.entryId === entryId);
    if (!entry || entry.blockId === null) return;
    setSelectedEntryId(entryId);
    const res = await fetch(
      `/api/truth-chain/blocks/${entry.blockId}/proof/${entry.entryId}`
    );
    const data = (await res.json()) as ProofPayload;
    setProofData(data);
    const verified = verifyInclusionProofDetailed(
      utf8ToBytes(data.entryHash),
      data.leafIndex,
      data.treeSize,
      data.auditPath,
      data.merkleRoot
    );
    setProofVerify(verified);
  }

  async function handlePreviewJsonl() {
    const res = await fetch(
      `/api/truth-chain/export/training.jsonl?include_unsettled=${includeUnsettledJsonl}`
    );
    const text = await res.text();
    setJsonlPreview(text);
  }

  function copyText(id: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }

  function downloadFile(filename: string, content: string, mime = 'application/json') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  const activeAnchorBlock =
    blocks.find((b) => b.blockId === selectedAnchorBlockId) || blocks[blocks.length - 1] || null;
  const anchorJson = activeAnchorBlock
    ? JSON.stringify(buildGithubAnchorManifest(activeAnchorBlock), null, 2)
    : null;

  return (
    <div className="space-y-8">
      {/* Transparent Self-Check Audit */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              04. RFC 6962 Sealing, O(log n) Proofs & Self-Check
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Transparent integrity verification across Entry Chain, Gate Chain, and Merkle Blocks—reporting both passes and failures.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onRefreshState}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Run Self-Check</span>
            </button>
            <button
              type="button"
              disabled={unsealedCount === 0 || sealing}
              onClick={onSealBlock}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-md whitespace-nowrap"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {sealing ? 'Sealing...' : `Seal Pending Block (${unsealedCount})`}
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: 'Entry Chain (prev_hash + HMAC)', data: selfCheck.checks.entryChainIntegrity },
            { label: 'Gate Chain (Origin + Mirror)', data: selfCheck.checks.gateChainIntegrity },
            { label: 'RFC 6962 Merkle Blocks', data: selfCheck.checks.merkleBlocksIntegrity },
          ].map((item) => (
            <div
              key={item.label}
              className="border border-slate-200 rounded-md p-4 bg-slate-50/70 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">{item.label}</span>
                {item.data.ok ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    PASS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-red-700">
                    <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                    FAIL
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-600 tabular-nums">
                Verified {item.data.count} record{item.data.count === 1 ? '' : 's'}
              </div>
              {item.data.failures.length > 0 && (
                <ul className="text-xs text-red-700 list-disc pl-4 space-y-0.5">
                  {item.data.failures.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Sealed Blocks & GitHub Anchor Manifest */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="min-w-0 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Sealed Truth Blocks ({blocks.length})
            </h2>
            <span className="text-xs text-slate-500">Default auto-seal batch: 256</span>
          </div>
          <div className="divide-y divide-slate-200">
            {blocks.map((b) => (
              <div
                key={b.blockId}
                className="px-6 py-4 space-y-1.5 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-900 font-display tabular-nums">
                    Block #{b.blockId} · {b.entryCount} entries
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedAnchorBlockId(b.blockId)}
                    className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    View GitHub Anchor
                  </button>
                </div>
                <div className="text-xs font-mono text-slate-600 break-all">
                  Merkle Root: {b.merkleRoot}
                </div>
                <div className="text-xs font-mono text-slate-500 break-all">
                  Block Hash: {b.blockHash.slice(0, 32)}…
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="min-w-0 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900 truncate">
              GitHub Anchor Manifest (Tonypost949/OsintNeoAi)
            </h2>
            {anchorJson && activeAnchorBlock && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => copyText('anchor', anchorJson)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded whitespace-nowrap"
                >
                  <Copy className="w-3 h-3" aria-hidden="true" />
                  <span>{copiedId === 'anchor' ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadFile(
                      `block_${activeAnchorBlock.blockId}.json`,
                      anchorJson
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded whitespace-nowrap"
                >
                  <Download className="w-3 h-3" aria-hidden="true" />
                  <span>Save JSON</span>
                </button>
              </div>
            )}
          </div>
          <div className="p-6 flex flex-col justify-between bg-slate-50/50">
            {anchorJson ? (
              <>
                <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap break-all leading-relaxed">
                  {anchorJson}
                </pre>
                <p className="text-xs text-slate-500 mt-4">
                  Commit to <span className="font-mono">truth_anchors/block_{activeAnchorBlock?.blockId}.json</span> in{' '}
                  <span className="font-mono">Tonypost949/OsintNeoAi</span> so the Merkle root cannot be quietly truncated.
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-500">Seal a block to generate a GitHub anchor manifest.</p>
            )}
          </div>
        </section>
      </div>

      {/* Interactive O(log n) Inclusion Proof Verifier */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            O(log n) RFC 6962 Inclusion Proof Verifier
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Select any sealed claim to compute its audit path from the server and cryptographically verify leaf-to-root reconstruction in the browser.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[260px]">
            <label htmlFor="proof-entry-select" className="block text-xs font-semibold text-slate-700 mb-1">
              Sealed Claim Entry
            </label>
            <select
              id="proof-entry-select"
              value={selectedEntryId}
              onChange={(e) => setSelectedEntryId(e.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
            >
              {sealedEntries.map((e) => (
                <option key={e.entryId} value={e.entryId}>
                  Block #{e.blockId} · Leaf {e.leafIndex} — {e.claimText.slice(0, 90)}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            disabled={!selectedEntryId}
            onClick={() => handleFetchAndVerifyProof(selectedEntryId)}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-md whitespace-nowrap"
          >
            Verify Inclusion Proof
          </button>
        </div>

        {proofData && proofVerify && (
          <div className="border border-slate-200 rounded-md bg-slate-50 p-4 space-y-3 text-xs" data-testid="inclusion-proof-result">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-slate-900">
                Proof Result:{' '}
                <span className={proofVerify.valid ? 'text-emerald-700' : 'text-red-700'}>
                  {proofVerify.valid
                    ? 'VALID RFC 6962 PROOF'
                    : `INVALID (${proofVerify.error || 'Root mismatch'})`}
                </span>
              </span>
              <span className="font-mono text-slate-600 tabular-nums">
                Tree Size: {proofData.treeSize} · Leaf Index: {proofData.leafIndex} · Hashes: {proofData.auditPath.length}
              </span>
            </div>

            <div className="font-mono text-slate-700 space-y-1 break-all">
              <div>Leaf Hash (0x00 || entryHash): {proofVerify.leafHashHex}</div>
              {proofVerify.steps.map((s) => (
                <div key={s.step} className="text-slate-600">
                  Step {s.step} (0x01 || {s.side === 'left' ? 'sibling, current' : 'current, sibling'}):{' '}
                  {s.combinedHashHex}
                </div>
              ))}
              <div className="font-semibold text-slate-900">
                Computed Root: {proofVerify.computedRootHex}
              </div>
              <div>Expected Root: {proofVerify.expectedRootHex}</div>
            </div>
          </div>
        )}
      </section>

      {/* Calibration Training Data Export */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Calibration Training Export (JSONL)
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Exports settled truths, contradicted claims, and open NOT YET DOCUMENTED rows (teaching models when to withhold instead of hallucinate).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={includeUnsettledJsonl}
                onChange={(e) => setIncludeUnsettledJsonl(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span>Include NOT YET DOCUMENTED rows</span>
            </label>
            <button
              type="button"
              onClick={handlePreviewJsonl}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap"
            >
              <FileCode2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Preview JSONL</span>
            </button>
            <a
              href={`/api/truth-chain/export/training.jsonl?include_unsettled=${includeUnsettledJsonl}`}
              download="osintneoai_truth_chain_training.jsonl"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Download JSONL</span>
            </a>
          </div>
        </div>

        {jsonlPreview !== null && (
          <pre className="rounded-md border border-slate-200 bg-slate-900 text-slate-100 p-4 text-xs font-mono overflow-x-auto max-h-60">
            {jsonlPreview || '(No entries)'}
          </pre>
        )}
      </section>
    </div>
  );
}
