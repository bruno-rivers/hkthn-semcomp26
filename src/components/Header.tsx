import React from 'react';
import { Web3ContractState } from '../types';
import { 
  Activity, 
  Cpu, 
  Leaf, 
  Zap, 
  ShieldCheck, 
  Terminal, 
  Layers, 
  FileText, 
  Server,
  Radio,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';

interface HeaderProps {
  contractState: Web3ContractState | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isLiveConnected: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  contractState,
  activeTab,
  setActiveTab,
  isLiveConnected,
}) => {
  const [copied, setCopied] = React.useState(false);

  const copyRpcUrl = () => {
    const rpcUrl = `${window.location.origin}/api/rpc`;
    navigator.clipboard.writeText(rpcUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const navItems = [
    { id: 'overview', label: 'Visão Geral da Rede', icon: Activity },
    { id: 'ai-splitter', label: 'Fatiador de Processos de IA', icon: Cpu },
    { id: 'nodes', label: 'Nós de GPU & Hardware', icon: Server },
    { id: 'web3-ledger', label: 'Contratos & PoGC', icon: ShieldCheck },
    { id: 'esg-audit', label: 'Auditoria ESG & I-REC', icon: Leaf },
    { id: 'rpc-console', label: 'Console JSON-RPC', icon: Terminal },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      {/* Top Protocol Status Bar */}
      <div className="border-b border-slate-800/60 bg-slate-900/50 px-4 py-1.5 text-xs text-slate-400">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-mono text-emerald-400">
              <span className={`inline-block h-2 w-2 rounded-full ${isLiveConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              {isLiveConnected ? 'SUBNET #2622 LIVE' : 'SYNCING TELEMETRY'}
            </span>
            <span className="text-slate-600">|</span>
            <span className="font-mono text-slate-300">
              Block #{contractState ? contractState.blockHeight.toLocaleString() : '4,819,204'}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">
              PoUW Consensus: <strong className="text-indigo-400">Proof-of-Green-Compute</strong>
            </span>
          </div>

          <div className="flex items-center gap-4 font-mono">
            <div className="flex items-center gap-1.5 text-slate-300">
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>Gas: <strong className="text-slate-100">{contractState?.gasPriceGwei || 0.08} Gwei</strong></span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="font-bold text-indigo-400">$GRID</span>
              <span>${contractState?.gridTokenPriceUsd || 4.38}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <Leaf className="h-3.5 w-3.5 text-emerald-400" />
              <span>$CARB: <strong className="text-slate-100">${contractState?.carbTokenPriceUsd || 19.50}</strong>/t</span>
            </div>
            <button
              onClick={copyRpcUrl}
              className="flex items-center gap-1 rounded bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300 transition-colors hover:bg-slate-700 hover:text-white"
              title="Copy JSON-RPC URL"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'RPC Copied' : 'JSON-RPC'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Header & Navigation */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-emerald-500 p-0.5 shadow-lg shadow-indigo-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950">
              <Cpu className="h-5 w-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white">Data.Hive</h1>
              <span className="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">
                DePIN v2.6.0
              </span>
            </div>
            <p className="text-xs text-slate-400">Orquestrador Descentralizado de GPUs &amp; Energia Limpa</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30 font-semibold'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
