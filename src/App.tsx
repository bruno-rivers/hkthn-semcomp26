import React, { useState, useEffect } from 'react';
import { GpuNode, WorkloadJob, Web3ContractState } from './types';
import { Header } from './components/Header';
import { OverviewDashboard } from './components/OverviewDashboard';
import { AiWorkloadSplitter } from './components/AiWorkloadSplitter';
import { NodeManager } from './components/NodeManager';
import { Web3Ledger } from './components/Web3Ledger';
import { EsgAuditCenter } from './components/EsgAuditCenter';
import { RpcConsole } from './components/RpcConsole';
import { ShieldCheck, Cpu, Leaf, Terminal, Activity, Zap } from 'lucide-react';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [nodes, setNodes] = useState<GpuNode[]>([]);
  const [jobs, setJobs] = useState<WorkloadJob[]>([]);
  const [contractState, setContractState] = useState<Web3ContractState | null>(null);
  const [isLiveConnected, setIsLiveConnected] = useState<boolean>(false);
  const [initialLoading, setInitialLoading] = useState<boolean>(true);

  // Initial Fetch & SSE Connection
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [nodesRes, jobsRes, web3Res] = await Promise.all([
          fetch('/api/nodes'),
          fetch('/api/jobs'),
          fetch('/api/web3/state'),
        ]);

        const nodesData = await nodesRes.json();
        const jobsData = await jobsRes.json();
        const web3Data = await web3Res.json();

        setNodes(nodesData.nodes || []);
        setJobs(jobsData.jobs || []);
        setContractState(web3Data);
      } catch (err) {
        console.error('Initial data fetch error:', err);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchInitialData();

    // Setup SSE stream for live telemetry & node drift
    const eventSource = new EventSource('/api/telemetry/stream');

    eventSource.onopen = () => {
      setIsLiveConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'TELEMETRY_UPDATE' || payload.type === 'INITIAL_STATE') {
          if (payload.nodes) setNodes(payload.nodes);
          if (payload.jobs) setJobs(payload.jobs);
          if (payload.web3State) setContractState(payload.web3State);
        }
      } catch (err) {
        console.error('Error parsing SSE event:', err);
      }
    };

    eventSource.onerror = () => {
      setIsLiveConnected(false);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const handleBenchmarkNode = async (nodeId: string) => {
    try {
      const res = await fetch(`/api/nodes/${nodeId}/benchmark`, { method: 'POST' });
      const data = await res.json();
      if (data.node) {
        setNodes((prev) => prev.map((n) => (n.id === nodeId ? data.node : n)));
      }
    } catch (err) {
      console.error('Benchmark failed:', err);
    }
  };

  const handleSlashNode = async (nodeId: string, reason: string) => {
    try {
      const res = await fetch(`/api/nodes/${nodeId}/slash`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, penaltyTokens: 2500 }),
      });
      const data = await res.json();
      if (data.node) {
        setNodes((prev) => prev.map((n) => (n.id === nodeId ? data.node : n)));
      }
    } catch (err) {
      console.error('Slashing failed:', err);
    }
  };

  const handleAddNode = async (newNode: GpuNode) => {
    try {
      const res = await fetch('/api/nodes/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newNode),
      });
      const data = await res.json();
      if (data.node) {
        setNodes((prev) => [...prev, data.node]);
      }
    } catch (err) {
      console.error('Failed to register node:', err);
    }
  };

  const handleJobDispatched = (newJob: WorkloadJob) => {
    setJobs((prev) => [newJob, ...prev.filter((j) => j.id !== newJob.id)]);
  };

  if (initialLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <div className="font-mono text-xs text-slate-400">Booting AetherGrid DePIN Subnet Orchestrator...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-indigo-500 selection:text-white">
      {/* Protocol Header */}
      <Header
        contractState={contractState}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isLiveConnected={isLiveConnected}
      />

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 pt-6">
        {activeTab === 'overview' && (
          <OverviewDashboard
            nodes={nodes}
            jobs={jobs}
            contractState={contractState}
            onBenchmarkNode={handleBenchmarkNode}
            onNavigateToSplitter={() => setActiveTab('ai-splitter')}
          />
        )}

        {activeTab === 'ai-splitter' && (
          <AiWorkloadSplitter
            nodes={nodes}
            onJobDispatched={handleJobDispatched}
          />
        )}

        {activeTab === 'nodes' && (
          <NodeManager
            nodes={nodes}
            onAddNode={handleAddNode}
            onBenchmarkNode={handleBenchmarkNode}
            onSlashNode={handleSlashNode}
          />
        )}

        {activeTab === 'web3-ledger' && (
          <Web3Ledger
            contractState={contractState}
            jobs={jobs}
          />
        )}

        {activeTab === 'esg-audit' && (
          <EsgAuditCenter
            nodes={nodes}
          />
        )}

        {activeTab === 'rpc-console' && (
          <RpcConsole />
        )}
      </main>

      {/* Protocol Footer */}
      <footer className="mt-12 border-t border-slate-900 bg-slate-950 py-6 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-emerald-400" />
            <span>AetherGrid DePIN • Proof-of-Green-Compute (PoGC) Consensus</span>
          </div>
          <div className="flex items-center gap-6 font-mono text-[11px]">
            <span>Closed Subnet #2622</span>
            <span>ONS Oracle v1.4</span>
            <span>Gemini AI Orchestrator</span>
            <span>GHG Protocol Scope 2 Certified</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
