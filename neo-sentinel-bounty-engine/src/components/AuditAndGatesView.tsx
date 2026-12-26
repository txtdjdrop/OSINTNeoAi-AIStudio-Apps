import { useMemo, useState, type FormEvent } from 'react';
import { ExternalLink, Search, Send, ShieldAlert } from 'lucide-react';
import type {
  GateEvent,
  SelfCheckReport,
  TruthBlock,
  TruthEntry,
  Verdict,
} from '../lib/truthChainLogic';
import { GateDecisionLabel, VerdictLabel } from './VerdictLabel';

interface AuditAndGatesViewProps {
  entries: TruthEntry[];
  gates: GateEvent[];
  blocks: TruthBlock[];
  selfCheck: SelfCheckReport;
  activePolicyCount: number;
  onRefreshState: () => Promise<void>;
  onNavigateTab: (tab: 'audit' | 'bounties' | 'policies' | 'merkle' | 'addon') => void;
}

const SAMPLE_OSINT_BRIEF = `1. IETF RFC 6962 specifies Certificate Transparency Merkle tree hashing using 0x00 leaf prefixes and 0x01 interior node prefixes.
2. Acme Maritime Holdings registered a new Panama vessel subsidiary in Q4 2025; beneficial owner details remain unverified in public registry filings.`;

export function AuditAndGatesView({
  entries,
  gates,
  blocks,
  selfCheck,
  activePolicyCount,
  onRefreshState,
  onNavigateTab,
}: AuditAndGatesViewProps) {
  const [inputText, setInputText] = useState('');
  const [mode, setMode] = useState<'DUAL_AI' | 'MANUAL'>('DUAL_AI');
  const [manualVerifierA, setManualVerifierA] = useState<Verdict>('DOCUMENTED');
  const [manualVerifierB, setManualVerifierB] = useState<Verdict>('NOT_YET_DOCUMENTED');
  const [manualRefsText, setManualRefsText] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastAuditSummary, setLastAuditSummary] = useState<{
    originGate: GateEvent;
    mirrorGate?: GateEvent;
    claimCount: number;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<'ALL' | Verdict>('ALL');
  const [subView, setSubView] = useState<'LEDGER' | 'GATES'>('LEDGER');

  const openBountyCount = useMemo(
    () => entries.filter((e) => e.verdict === 'NOT_YET_DOCUMENTED').length,
    [entries]
  );
  const unsealedCount = useMemo(
    () => entries.filter((e) => e.blockId === null).length,
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...entries]
      .reverse()
      .filter((e) => {
        if (verdictFilter !== 'ALL' && e.verdict !== verdictFilter) return false;
        if (!q) return true;
        return (
          e.claimText.toLowerCase().includes(q) ||
          e.entryHash.toLowerCase().includes(q) ||
          e.runId.toLowerCase().includes(q)
        );
      });
  }, [entries, searchQuery, verdictFilter]);

  async function handleAuditSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setLastAuditSummary(null);

    if (!inputText.trim()) {
      setErrorMsg('Enter an OSINT brief, AI reply, or atomic claim to audit.');
      return;
    }

    setSubmitting(true);
    try {
      const refs = manualRefsText
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/truth-chain/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          mode,
          manualVerifierA,
          manualVerifierB,
          manualRefs: refs,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (data?.blocked && data?.originGate) {
          setLastAuditSummary({
            originGate: data.originGate,
            claimCount: 0,
          });
          await onRefreshState();
        }
        setErrorMsg(data?.error || 'Evaluation failed.');
        return;
      }

      setLastAuditSummary({
        originGate: data.originGate,
        mirrorGate: data.mirrorGate,
        claimCount: Array.isArray(data.entries) ? data.entries.length : 0,
      });
      setInputText('');
      await onRefreshState();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Network error during audit.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* 4-Column Metric Strip */}
      <section aria-label="Ledger Overview" className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Atomic Claims</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums font-display">
            {entries.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {blocks.length} sealed block{blocks.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Open Bounty Queue</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-amber-700 tabular-nums font-display">
              {openBountyCount}
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('bounties')}
              className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
            >
              Review queue
            </button>
          </div>
          <div className="mt-1 text-xs text-slate-500">NOT YET DOCUMENTED</div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Unsealed Pending</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold text-slate-900 tabular-nums font-display">
              {unsealedCount}
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('merkle')}
              className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
            >
              Inspect blocks
            </button>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {activePolicyCount} active gate policies
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Chain Integrity</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span
              className={`text-2xl font-semibold font-display ${
                selfCheck.status === 'PASS' ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {selfCheck.status === 'PASS' ? 'PASS' : 'ATTENTION'}
            </span>
            <button
              type="button"
              onClick={() => onNavigateTab('merkle')}
              className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
            >
              Self-check
            </button>
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            {gates.length} gate events logged
          </div>
        </div>
      </section>

      {/* Primary Audit & Gate Composer */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              01. Atomic Claim Audit & Gate Evaluation
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Input runs through user-defined Origin policies, splits into atomic claims, triangulates across two verifiers, and logs a Mirror decision.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInputText(SAMPLE_OSINT_BRIEF)}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Load Sample OSINT Brief
          </button>
        </div>

        <form onSubmit={handleAuditSubmit} className="space-y-4">
          <div>
            <label htmlFor="audit-input-text" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Intelligence Brief or AI Output
            </label>
            <textarea
              id="audit-input-text"
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste OSINT findings or an AI response. Multi-sentence paragraphs and numbered lists will be split into separate atomic claims..."
              className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label htmlFor="verifier-mode-select" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Triangulation Mode
              </label>
              <select
                id="verifier-mode-select"
                value={mode}
                onChange={(e) => setMode(e.target.value as 'DUAL_AI' | 'MANUAL')}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              >
                <option value="DUAL_AI">
                  Dual AI + Google Search Grounding (gemini-4-hydrogen + gemini-3.1-flash-lite)
                </option>
                <option value="MANUAL">
                  Manual / Direct Verifier Grading (Deterministic Offline)
                </option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{submitting ? 'Auditing Claims...' : 'Audit & Record Claims'}</span>
              </button>
            </div>
          </div>

          {mode === 'MANUAL' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-200">
              <div>
                <label htmlFor="manual-va" className="block text-xs font-semibold text-slate-700 mb-1">
                  Verifier A Verdict
                </label>
                <select
                  id="manual-va"
                  value={manualVerifierA}
                  onChange={(e) => setManualVerifierA(e.target.value as Verdict)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="DOCUMENTED">DOCUMENTED</option>
                  <option value="CONTRADICTED">CONTRADICTED</option>
                  <option value="NOT_YET_DOCUMENTED">NOT_YET_DOCUMENTED</option>
                </select>
              </div>
              <div>
                <label htmlFor="manual-vb" className="block text-xs font-semibold text-slate-700 mb-1">
                  Secondary Verifier B Verdict
                </label>
                <select
                  id="manual-vb"
                  value={manualVerifierB}
                  onChange={(e) => setManualVerifierB(e.target.value as Verdict)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="DOCUMENTED">DOCUMENTED</option>
                  <option value="CONTRADICTED">CONTRADICTED</option>
                  <option value="NOT_YET_DOCUMENTED">NOT_YET_DOCUMENTED</option>
                </select>
              </div>
              <div>
                <label htmlFor="manual-refs" className="block text-xs font-semibold text-slate-700 mb-1">
                  Grounding URLs (comma-separated)
                </label>
                <input
                  id="manual-refs"
                  type="text"
                  value={manualRefsText}
                  onChange={(e) => setManualRefsText(e.target.value)}
                  placeholder="https://sec.gov/filing, https://..."
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>
          )}
        </form>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
            <div>{errorMsg}</div>
          </div>
        )}

        {lastAuditSummary && !errorMsg && (
          <div className="mt-4 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-slate-900">Origin Gate:</span>
              <GateDecisionLabel decision={lastAuditSummary.originGate.decision} />
              <span className="text-slate-600">{lastAuditSummary.originGate.reason}</span>
            </div>
            {lastAuditSummary.mirrorGate && (
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-semibold text-slate-900">Mirror Gate:</span>
                <GateDecisionLabel decision={lastAuditSummary.mirrorGate.decision} />
                <span className="text-slate-600">{lastAuditSummary.mirrorGate.reason}</span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Ledger & Gate Events Log */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubView('LEDGER')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subView === 'LEDGER'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Atomic Truth Ledger ({entries.length})
            </button>
            <button
              type="button"
              onClick={() => setSubView('GATES')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subView === 'GATES'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Origin & Mirror Gates ({gates.length})
            </button>
          </div>

          {subView === 'LEDGER' && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search atomic claims"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter claims or hashes..."
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter by verdict"
                value={verdictFilter}
                onChange={(e) => setVerdictFilter(e.target.value as 'ALL' | Verdict)}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white text-slate-900"
              >
                <option value="ALL">All Verdicts</option>
                <option value="DOCUMENTED">DOCUMENTED</option>
                <option value="NOT_YET_DOCUMENTED">NOT YET DOCUMENTED</option>
                <option value="CONTRADICTED">CONTRADICTED</option>
                <option value="USER_VERIFIED">USER VERIFIED</option>
              </select>
            </div>
          )}
        </div>

        {subView === 'LEDGER' ? (
          filteredEntries.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No atomic claims match the current filter.
            </div>
          ) : (
            <div className="divide-y divide-slate-200" data-testid="truth-ledger-list">
              {filteredEntries.map((entry) => (
                <article key={entry.entryId} className="px-6 py-4 hover:bg-slate-50/70 transition-colors">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5 max-w-4xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono tabular-nums text-slate-700 font-medium">
                          #{entry.seqId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{entry.runId}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {entry.blockId !== null
                            ? `Block #${entry.blockId} (Leaf ${entry.leafIndex})`
                            : 'Unsealed'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono truncate max-w-[180px]" title={entry.entryHash}>
                          {entry.entryHash.slice(0, 14)}…
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-900 leading-relaxed">
                        {entry.claimText}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <VerdictLabel verdict={entry.verdict} />
                    </div>
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600">
                    <div>
                      <span className="font-semibold text-slate-700">Verifier A:</span>{' '}
                      <span className="font-mono">{entry.verifierAVerdict || 'NONE'}</span>
                      {entry.verifierANote ? ` — ${entry.verifierANote}` : ''}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Secondary Verifier B:</span>{' '}
                      <span className="font-mono">{entry.verifierBVerdict || 'NONE'}</span>
                      {entry.verifierBNote ? ` — ${entry.verifierBNote}` : ''}
                    </div>
                  </div>

                  {(entry.groundingRefs.length > 0 || entry.userNote) && (
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      {entry.groundingRefs.map((refUrl) => (
                        <a
                          key={refUrl}
                          href={refUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-blue-700 hover:underline truncate max-w-sm"
                        >
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{refUrl}</span>
                        </a>
                      ))}
                      {entry.userNote && (
                        <span className="text-slate-700">
                          <span className="font-semibold">Operator Note:</span> {entry.userNote}
                        </span>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )
        ) : (
          <div className="divide-y divide-slate-200" data-testid="gate-events-list">
            {[...gates].reverse().map((g) => (
              <div key={g.eventId} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="space-y-1 max-w-4xl">
                  <div className="flex flex-wrap items-center gap-2 text-slate-500">
                    <span className="font-mono tabular-nums text-slate-700 font-medium">
                      #{g.seqId}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-800">{g.gateStage} GATE</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{g.runId}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{g.eventHash.slice(0, 14)}…</span>
                  </div>
                  <p className="text-slate-700">{g.reason}</p>
                </div>
                <GateDecisionLabel decision={g.decision} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
