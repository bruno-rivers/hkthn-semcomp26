import React, { useState } from 'react';
import { GpuNode, WorkloadJob, Web3ContractState } from '../types';
import { 
  Cpu, 
  Zap, 
  Leaf, 
  Activity, 
  Sun, 
  Wind, 
  Droplet, 
  Flame, 
  CheckCircle2, 
  AlertTriangle, 
  Play, 
  ShieldCheck, 
  ArrowUpRight,
  TrendingDown,
  Globe,
  Radio
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';

interface OverviewDashboardProps {
  nodes: GpuNode[];
  jobs: WorkloadJob[];
  contractState: Web3ContractState | null;
  onBenchmarkNode: (nodeId: string) => void;
  onNavigateToSplitter: () => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  nodes,
  jobs,
  contractState,
  onBenchmarkNode,
  onNavigateToSplitter,
}) => {
  const [benchmarkingId, setBenchmarkingId] = useState<string | null>(null);

  // Compute cluster aggregates
  const totalTflops = nodes.reduce((acc, n) => acc + (n.status !== 'OFFLINE' ? n.hardware.fp16Tflops : 0), 0);
  const totalVram = nodes.reduce((acc, n) => acc + n.hardware.totalVramGb, 0);
  const usedVram = nodes.reduce((acc, n) => acc + n.hardware.usedVramGb, 0);
  const totalPowerKw = nodes.reduce((acc, n) => acc + (n.telemetry.powerDrawWatts / 1000), 0);
  const avgTemp = nodes.length > 0 ? (nodes.reduce((acc, n) => acc + n.telemetry.temperatureC, 0) / nodes.length).toFixed(1) : '56';
  const greenNodes = nodes.filter((n) => n.energy.sourceType !== 'MIXED_GRID');
  const cleanEnergyRatio = nodes.length > 0 ? Math.round((greenNodes.length / nodes.length) * 100) : 85;

  const handleBenchmark = async (nodeId: string) => {
    setBenchmarkingId(nodeId);
    await onBenchmarkNode(nodeId);
    setTimeout(() => setBenchmarkingId(null), 1500);
  };

  // Mock historical telemetry points for Recharts
  const chartData = [
    { time: '10m ago', powerKw: (totalPowerKw * 0.88).toFixed(1), avgTemp: 52, carbonGco2: 38 },
    { time: '8m ago', powerKw: (totalPowerKw * 0.94).toFixed(1), avgTemp: 55, carbonGco2: 34 },
    { time: '6m ago', powerKw: (totalPowerKw * 1.02).toFixed(1), avgTemp: 59, carbonGco2: 29 },
    { time: '4m ago', powerKw: (totalPowerKw * 0.96).toFixed(1), avgTemp: 57, carbonGco2: 26 },
    { time: '2m ago', powerKw: (totalPowerKw * 0.98).toFixed(1), avgTemp: 58, carbonGco2: 24 },
    { time: 'Now', powerKw: totalPowerKw.toFixed(1), avgTemp: Number(avgTemp), carbonGco2: 22 },
  ];

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'SOLAR': return <Sun className="h-4 w-4 text-amber-400" />;
      case 'WIND': return <Wind className="h-4 w-4 text-sky-400" />;
      case 'HYDRO': return <Droplet className="h-4 w-4 text-cyan-400" />;
      case 'GEOTHERMAL': return <Flame className="h-4 w-4 text-orange-400" />;
      default: return <Zap className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Value Proposition & Protocol Highlights */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Metric 1: Total Compute Power */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Compute Online</span>
            <div className="rounded-xl bg-indigo-500/10 p-2 text-indigo-400">
              <Cpu className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-white">
              {totalTflops.toLocaleString()}
            </span>
            <span className="text-xs font-medium text-slate-400">TFLOPS FP16</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{nodes.filter((n) => n.status !== 'OFFLINE').length} of {nodes.length} Subnet Nodes Active</span>
          </div>
        </div>

        {/* Metric 2: VRAM Allocation */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Distributed VRAM Pool</span>
            <div className="rounded-xl bg-cyan-500/10 p-2 text-cyan-400">
              <Activity className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-white">{usedVram}</span>
            <span className="text-xs font-medium text-slate-400">/ {totalVram} GB VRAM</span>
          </div>
          <div className="mt-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div 
              className="h-1.5 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-500"
              style={{ width: `${Math.round((usedVram / Math.max(1, totalVram)) * 100)}%` }}
            />
          </div>
        </div>

        {/* Metric 3: Clean Energy Index */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Clean Energy Index</span>
            <div className="rounded-xl bg-emerald-500/10 p-2 text-emerald-400">
              <Leaf className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-emerald-400">{cleanEnergyRatio}%</span>
            <span className="text-xs font-medium text-slate-400">Zero-Carbon PPA</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-300">
            <span>Avg PUE: <strong className="text-emerald-300">1.13</strong></span>
            <span className="text-slate-600">•</span>
            <span className="text-emerald-400">3.2x PoGC Yield</span>
          </div>
        </div>

        {/* Metric 4: Carbon Abatement */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avoided Scope 2 Carbon</span>
            <div className="rounded-xl bg-teal-500/10 p-2 text-teal-400">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold tracking-tight text-white">
              {contractState ? contractState.totalCarbonAbatedKg.toLocaleString() : '2,548.6'}
            </span>
            <span className="text-xs font-medium text-teal-400">kg CO₂e</span>
          </div>
          <div className="mt-2 flex items-center gap-1 text-xs text-slate-400">
            <span>Verified via Merkle & I-REC</span>
          </div>
        </div>
      </div>

      {/* Grid Oracle & Curtailed Energy Dispatch Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-slate-900/80 to-indigo-950/40 p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/20 text-emerald-400 shadow-inner">
              <Radio className="h-6 w-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white">ONS & Energy Grid Smart Dispatch Oracle</h3>
                <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  SURPLUS CURTAILMENT DETECTED
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300">
                Operador Nacional do Sistema (ONS) reports <strong>10,430 MW</strong> of curtailed solar & wind generation across Bahia and Ceará. AetherGrid AI is dynamically routing batch compute to capture zero-marginal-cost renewable power.
              </p>
            </div>
          </div>

          <button
            onClick={onNavigateToSplitter}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-500 hover:scale-[1.02]"
          >
            <span>Split Workload via AI</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Live Charts & Real-Time Telemetry Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Telemetry Area Chart */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Cluster Power & Carbon Intensity Matrix</h3>
              <p className="text-xs text-slate-400">Live energy draw (kW) vs Scope 2 carbon factor (gCO₂/kWh)</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                <span className="text-slate-300">Power (kW)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="text-slate-300">Carbon (gCO₂/kWh)</span>
              </div>
            </div>
          </div>

          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="powerGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="carbonGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff' }} 
                />
                <Area type="monotone" dataKey="powerKw" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#powerGrad)" name="Power (kW)" />
                <Area type="monotone" dataKey="carbonGco2" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#carbonGrad)" name="Carbon (gCO2/kWh)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Subnet Distribution Breakdown */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div>
            <h3 className="text-sm font-bold text-white">Closed Subnet Topologies</h3>
            <p className="text-xs text-slate-400">Microgrid partners & colocation interconnects</p>

            <div className="mt-4 space-y-3">
              {nodes.map((node) => (
                <div key={node.id} className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getSourceIcon(node.energy.sourceType)}
                      <span className="font-mono text-xs font-semibold text-slate-200">{node.name}</span>
                    </div>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                      {node.location.regionCode}
                    </span>
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{node.hardware.count}x {node.hardware.model.split(' ')[1]}</span>
                    <span className="font-semibold text-emerald-400">{node.energy.greenRewardMultiplier}x Multiplier</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-indigo-500/20 bg-indigo-950/20 p-3 text-xs text-indigo-300">
            <div className="flex items-center gap-1.5 font-semibold">
              <ShieldCheck className="h-4 w-4 text-indigo-400" />
              <span>PoGC Verifiable Execution</span>
            </div>
            <p className="mt-1 text-[11px] text-indigo-300/80">
              Each GPU core cycle is cryptographically proven via Merkle proofs signed by node enclaves.
            </p>
          </div>
        </div>
      </div>

      {/* GPU Nodes Real-Time Cluster Grid */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">GPU Node Clusters (Live Subnet Telemetry)</h2>
            <p className="text-xs text-slate-400">Real-time thermal monitoring, power draw, climate conditions, and energy pricing</p>
          </div>
          <span className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1 font-mono text-xs text-slate-400">
            Auto-refreshing every 3.0s
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {nodes.map((node) => {
            const isThrottling = node.telemetry.isThrottling || node.telemetry.temperatureC > 80;
            const isBenchmarking = benchmarkingId === node.id;

            return (
              <div 
                key={node.id}
                className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border transition-all ${
                  isThrottling 
                    ? 'border-amber-500/50 bg-slate-900/90 shadow-lg shadow-amber-500/10' 
                    : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                } p-5`}
              >
                {/* Node Card Header */}
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                        {getSourceIcon(node.energy.sourceType)}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{node.name}</h4>
                        <span className="font-mono text-[11px] text-indigo-400">{node.ensName}</span>
                      </div>
                    </div>

                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      node.status === 'ACTIVE_COMPUTE' 
                        ? 'bg-emerald-500/20 text-emerald-400' 
                        : node.status === 'ONLINE' 
                        ? 'bg-sky-500/20 text-sky-400' 
                        : 'bg-amber-500/20 text-amber-400'
                    }`}>
                      {node.status}
                    </span>
                  </div>

                  {/* Hardware & Energy Partner */}
                  <div className="mt-3.5 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-400">Hardware:</span>
                      <strong className="font-medium text-slate-100">{node.hardware.count}x {node.hardware.model}</strong>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-400">Energy Partner:</span>
                      <span className="font-medium text-emerald-400 truncate max-w-[180px]">{node.energy.energyPartner}</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-400">Carbon Intensity:</span>
                      <span className="font-mono text-slate-200">{node.energy.gridCarbonIntensityGco2PerKwh} gCO₂/kWh</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-400">Spot Price:</span>
                      <span className="font-mono text-slate-200">${node.energy.energySpotPriceMwhUsd}/MWh</span>
                    </div>
                  </div>

                  {/* VRAM Bar */}
                  <div className="mt-3.5">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>VRAM Allocated</span>
                      <span className="font-mono text-slate-200">
                        {node.hardware.usedVramGb} / {node.hardware.totalVramGb} GB ({Math.round((node.hardware.usedVramGb / node.hardware.totalVramGb) * 100)}%)
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div 
                        className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${(node.hardware.usedVramGb / node.hardware.totalVramGb) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Live Telemetry Gauges */}
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-3 text-center">
                    <div className="rounded-lg bg-slate-950/60 p-2">
                      <span className="text-[10px] uppercase text-slate-400">Core Temp</span>
                      <div className={`mt-0.5 font-mono text-sm font-bold ${node.telemetry.temperatureC > 75 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {node.telemetry.temperatureC}°C
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/60 p-2">
                      <span className="text-[10px] uppercase text-slate-400">Power Draw</span>
                      <div className="mt-0.5 font-mono text-sm font-bold text-slate-100">
                        {node.telemetry.powerDrawWatts}W
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/60 p-2">
                      <span className="text-[10px] uppercase text-slate-400">Cooling PUE</span>
                      <div className="mt-0.5 font-mono text-sm font-bold text-teal-400">
                        {node.climate.coolingFactorPUE}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Node Card Actions */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-800/60 pt-3">
                  <div className="text-[11px] text-slate-400">
                    Staked: <strong className="text-indigo-400">{node.staking.stakedGridTokens.toLocaleString()} $GRID</strong>
                  </div>

                  <button
                    onClick={() => handleBenchmark(node.id)}
                    disabled={isBenchmarking}
                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                      isBenchmarking 
                        ? 'bg-amber-600 text-white animate-pulse' 
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                    }`}
                  >
                    <Play className="h-3 w-3" />
                    <span>{isBenchmarking ? 'Testing...' : 'Benchmark'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Workload Jobs Queue */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Active Distributed Sharded Jobs</h3>
            <p className="text-xs text-slate-400">Real-time tensor & pipeline parallelism across closed GPU subnet</p>
          </div>
          <button
            onClick={onNavigateToSplitter}
            className="flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-all hover:bg-indigo-500"
          >
            <span>+ Dispatch New Job</span>
          </button>
        </div>

        <div className="mt-4 divide-y divide-slate-800/80">
          {jobs.map((job) => (
            <div key={job.id} className="py-3 first:pt-0 last:pb-0">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">{job.title}</h4>
                    <span className="rounded bg-indigo-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-300">
                      {job.parallelismStrategy}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      job.status === 'PROCESSING' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {job.status} ({job.progressPct}%)
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Target: {job.targetVramGb}GB VRAM • {job.estimatedComputeTflops} TFLOPS • Avoided: <strong className="text-emerald-400">{job.carbonAvoidedKgCo2} kg CO₂</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-32">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Progress</span>
                      <span>{job.progressPct}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div 
                        className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                        style={{ width: `${job.progressPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono text-xs font-bold text-emerald-400">+{job.gridTokenReward} $GRID</div>
                    <div className="font-mono text-[10px] text-slate-400">${job.costEscrowUsd} Escrow</div>
                  </div>
                </div>
              </div>

              {/* Shard Allocations Tags */}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold text-slate-400">Allocated Nodes:</span>
                {job.allocatedShards.map((shard) => (
                  <span key={shard.shardIndex} className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-300">
                    {shard.nodeName}: <strong className="text-indigo-400">{shard.workloadPct}%</strong> ({shard.vramAllocatedGb}GB)
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
