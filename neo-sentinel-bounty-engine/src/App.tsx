import { useCallback, useEffect, useState } from 'react';
import type {
  GateEvent,
  SelfCheckReport,
  TruthBlock,
  TruthEntry,
} from './lib/truthChainLogic';
import type { GatePolicyRule } from './lib/gatePolicyLogic';
import { AuditAndGatesView } from './components/AuditAndGatesView';
import { BountyQueueView } from './components/BountyQueueView';
import { GatePoliciesView } from './components/GatePoliciesView';
import { MerkleAndProofsView } from './components/MerkleAndProofsView';
import { GithubAddonView } from './components/GithubAddonView';

type TabKey = 'audit' | 'bounties' | 'policies' | 'merkle' | 'addon';

interface AppStateResponse {
  entries: TruthEntry[];
  gates: GateEvent[];
  blocks: TruthBlock[];
  policies: GatePolicyRule[];
  batchSize: number;
  selfCheck: SelfCheckReport;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('audit');
  const [state, setState] = useState<AppStateResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sealing, setSealing] = useState(false);

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch('/api/truth-chain/state');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as AppStateResponse;
      setState(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load Truth Chain ledger.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  async function handleSealBlock() {
    setSealing(true);
    try {
      const res = await fetch('/api/truth-chain/blocks/seal', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Unable to seal block.');
        return;
      }
      await fetchState();
      setActiveTab('merkle');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error sealing block.');
    } finally {
      setSealing(false);
    }
  }

  const unsealedCount = state
    ? state.entries.filter((e) => e.blockId === null).length
    : 0;
  const openBounties = state
    ? state.entries.filter((e) => e.verdict === 'NOT_YET_DOCUMENTED').length
    : 0;
  const activePolicies = state
    ? state.policies.filter((p) => p.enabled).length
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 font-display text-left"
          >
            OsintNeoAi Truth Chain
          </button>

          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium overflow-x-auto"
          >
            {[
              { key: 'audit', label: 'Audit & Gates' },
              {
                key: 'bounties',
                label: openBounties > 0 ? `Bounty Queue (${openBounties})` : 'Bounty Queue',
              },
              { key: 'policies', label: 'Gate Policies' },
              { key: 'merkle', label: 'Merkle & Proofs' },
              { key: 'addon', label: 'GitHub Add-On' },
            ].map((item) => {
              const isActive = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key as TabKey)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'border-slate-900 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              disabled={unsealedCount === 0 || sealing}
              onClick={handleSealBlock}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-40 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {sealing
                ? 'Sealing...'
                : unsealedCount > 0
                ? `Seal Block (${unsealedCount})`
                : 'Seal Block'}
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Mobile sections"
          className="md:hidden border-t border-slate-200 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium"
        >
          {[
            { key: 'audit', label: 'Audit & Gates' },
            { key: 'bounties', label: `Bounties (${openBounties})` },
            { key: 'policies', label: 'Gate Policies' },
            { key: 'merkle', label: 'Merkle & Proofs' },
            { key: 'addon', label: 'GitHub Add-On' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveTab(item.key as TabKey)}
              className={`py-1 whitespace-nowrap shrink-0 ${
                activeTab === item.key ? 'text-slate-900 font-semibold underline' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {loading && !state ? (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-sm text-slate-500">
            Loading Truth Chain ledger...
          </div>
        ) : error && !state ? (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-lg p-6 text-sm text-red-800"
          >
            {error}
          </div>
        ) : state ? (
          <>
            {error && (
              <div
                role="alert"
                className="mb-6 bg-red-50 border border-red-200 rounded-md px-4 py-3 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            {activeTab === 'audit' && (
              <AuditAndGatesView
                entries={state.entries}
                gates={state.gates}
                blocks={state.blocks}
                selfCheck={state.selfCheck}
                activePolicyCount={activePolicies}
                onRefreshState={fetchState}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'bounties' && (
              <BountyQueueView entries={state.entries} onRefreshState={fetchState} />
            )}

            {activeTab === 'policies' && (
              <GatePoliciesView policies={state.policies} onRefreshState={fetchState} />
            )}

            {activeTab === 'merkle' && (
              <MerkleAndProofsView
                blocks={state.blocks}
                entries={state.entries}
                selfCheck={state.selfCheck}
                onRefreshState={fetchState}
                onSealBlock={handleSealBlock}
                sealing={sealing}
              />
            )}

            {activeTab === 'addon' && <GithubAddonView />}
          </>
        ) : null}
      </main>
    </div>
  );
}
