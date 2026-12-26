import { useState } from 'react';
import { Bot, Check, ExternalLink, ShieldCheck } from 'lucide-react';
import type { TruthEntry, Verdict } from '../lib/truthChainLogic';
import { VerdictLabel } from './VerdictLabel';

interface BountyQueueViewProps {
  entries: TruthEntry[];
  onRefreshState: () => Promise<void>;
}

export function BountyQueueView({ entries, onRefreshState }: BountyQueueViewProps) {
  const bounties = entries.filter((e) => e.verdict === 'NOT_YET_DOCUMENTED');

  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [selectedVerdict, setSelectedVerdict] = useState<Verdict>('USER_VERIFIED');
  const [note, setNote] = useState('');
  const [refsText, setRefsText] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSecondaryAiReassess(entryId: string) {
    setBusyId(entryId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/truth-chain/bounties/${entryId}/reassess`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data?.error || 'Secondary AI verification failed.' });
        return;
      }
      setFeedback({
        type: 'ok',
        text: `Secondary AI (${data.assessment.model}) graded ${data.assessment.verdict}. Resulting claim status: ${data.entry.verdict}.`,
      });
      await onRefreshState();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Network error during Secondary AI check.',
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleCountersignSubmit(entryId: string) {
    setBusyId(entryId);
    setFeedback(null);
    try {
      const refs = refsText
        .split(/[\n,]/)
        .map((r) => r.trim())
        .filter(Boolean);

      const res = await fetch(`/api/truth-chain/entries/${entryId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          verdict: selectedVerdict,
          note,
          groundingRefs: refs,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data?.error || 'Failed to settle claim.' });
        return;
      }
      setActiveEntryId(null);
      setNote('');
      setRefsText('');
      setFeedback({
        type: 'ok',
        text: `Claim settled as ${data.entry.verdict}.`,
      });
      await onRefreshState();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Network error during countersignature.',
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-lg font-semibold text-slate-900">
              02. Open Bounty Queue (NOT YET DOCUMENTED)
            </h1>
            <p className="text-sm text-slate-600 mt-1 max-w-3xl">
              Claims parked here had verifier disagreement or missing primary citations. Re-assess with the Secondary AI model (gemini-3.1-flash-lite + Google Search grounding) or apply a human countersignature.
            </p>
          </div>
          <div className="text-right tabular-nums">
            <div className="text-2xl font-semibold text-amber-700 font-display">{bounties.length}</div>
            <div className="text-xs text-slate-500">Open bounties</div>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`mt-4 rounded-md border px-4 py-3 text-sm ${
              feedback.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </section>

      {bounties.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-lg p-12 text-center">
          <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto mb-3" aria-hidden="true" />
          <h2 className="text-base font-semibold text-slate-900">Bounty Queue Clear</h2>
          <p className="text-sm text-slate-600 mt-1">
            All atomic claims in the Truth Chain have been corroborated, refuted, or user-verified.
          </p>
        </section>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200" data-testid="bounty-queue-list">
          {bounties.map((b) => {
            const isEditing = activeEntryId === b.entryId;
            const isBusy = busyId === b.entryId;

            return (
              <article key={b.entryId} className="p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums font-medium text-slate-700">
                        #{b.seqId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{b.runId}</span>
                      <span aria-hidden="true">·</span>
                      <span>{b.bountyReason}</span>
                    </div>
                    <h2 className="text-base font-medium text-slate-900 leading-snug">
                      {b.claimText}
                    </h2>
                  </div>
                  <VerdictLabel verdict={b.verdict} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-md bg-slate-50 border border-slate-200 p-4 text-xs">
                  <div>
                    <div className="font-semibold text-slate-800">
                      Verifier A: <span className="font-mono">{b.verifierAVerdict || 'NONE'}</span>
                    </div>
                    <p className="mt-1 text-slate-600">
                      {b.verifierANote || 'No rationale supplied.'}
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800">
                      Secondary Verifier B:{' '}
                      <span className="font-mono">{b.verifierBVerdict || 'NONE'}</span>
                    </div>
                    <p className="mt-1 text-slate-600">
                      {b.verifierBNote || 'No rationale supplied.'}
                    </p>
                  </div>
                </div>

                {b.groundingRefs.length > 0 && (
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-medium text-slate-600">Existing References:</span>
                    {b.groundingRefs.map((url) => (
                      <a
                        key={url}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        <span>{url}</span>
                      </a>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleSecondaryAiReassess(b.entryId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap"
                  >
                    <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isBusy ? 'Running Secondary AI...' : 'Re-assess with Secondary AI'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveEntryId(isEditing ? null : b.entryId);
                      setSelectedVerdict('USER_VERIFIED');
                      setNote('');
                      setRefsText('');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isEditing ? 'Cancel Countersign' : 'Countersign & Settle'}</span>
                  </button>
                </div>

                {isEditing && (
                  <div className="mt-3 pt-4 border-t border-slate-200 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor={`settle-verdict-${b.entryId}`}
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Settlement Verdict
                        </label>
                        <select
                          id={`settle-verdict-${b.entryId}`}
                          value={selectedVerdict}
                          onChange={(e) => setSelectedVerdict(e.target.value as Verdict)}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                        >
                          <option value="USER_VERIFIED">USER_VERIFIED (Highest Trust)</option>
                          <option value="DOCUMENTED">DOCUMENTED</option>
                          <option value="CONTRADICTED">CONTRADICTED</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`settle-refs-${b.entryId}`}
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Additional Source URLs (comma-separated)
                        </label>
                        <input
                          id={`settle-refs-${b.entryId}`}
                          type="text"
                          value={refsText}
                          onChange={(e) => setRefsText(e.target.value)}
                          placeholder="https://registry.example.org/doc.pdf"
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`settle-note-${b.entryId}`}
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Operator Verification Note
                      </label>
                      <input
                        id={`settle-note-${b.entryId}`}
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Verified directly against primary PDF filing / ASN WHOIS record."
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                      />
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleCountersignSubmit(b.entryId)}
                        className="px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-md transition-colors whitespace-nowrap"
                      >
                        {isBusy ? 'Saving...' : 'Confirm Settlement'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
