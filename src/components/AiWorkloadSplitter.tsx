import React, { useState } from 'react';
import { GpuNode, WorkloadCategory, WorkloadParallelism, WorkloadJob } from '../types';
import { 
  Cpu, 
  Sparkles, 
  Leaf, 
  Zap, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  RotateCw, 
  Layers, 
  Flame, 
  Sun, 
  Wind, 
  Droplet,
  Info,
  TrendingDown
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface AiWorkloadSplitterProps {
  nodes: GpuNode[];
  onJobDispatched: (job: WorkloadJob) => void;
}

const WORKLOAD_PRESETS = [
  {
    title: 'DeepSeek-V3 MoE 671B Sharded Pipeline',
    category: 'LLM_DISTRIBUTED_TRAINING' as WorkloadCategory,
    targetVramGb: 640,
    estimatedComputeTflops: 18400,
    batchSize: 128,
    precision: 'BF16' as const,
    parallelism: 'HYBRID_3D' as WorkloadParallelism,
    description: 'Mixture-of-Experts pipeline partitioned across high-bandwidth NVLink & low-PUE nodes.',
  },
  {
    title: 'Llama-3.3 70B Climate LoRA Fine-Tuning',
    category: 'LLM_DISTRIBUTED_TRAINING' as WorkloadCategory,
    targetVramGb: 480,
    estimatedComputeTflops: 14200,
    batchSize: 64,
    precision: 'BF16' as const,
    parallelism: 'TENSOR_PARALLEL' as WorkloadParallelism,
    description: 'Tensor parallel attention & MLP rank partition prioritizing curtailed solar power.',
  },
  {
    title: 'Stable Diffusion 3.5 Latent Batch Generation (100k)',
    category: 'DIFFUSION_BATCH' as WorkloadCategory,
    targetVramGb: 288,
    estimatedComputeTflops: 5200,
    batchSize: 512,
    precision: 'FP16' as const,
    parallelism: 'DATA_PARALLEL' as WorkloadParallelism,
    description: 'Independent latent space shard rendering across offshore wind & hydro nodes.',
  },
  {
    title: 'AlphaFold-3 Biomolecular Dynamics Simulation',
    category: 'BIOMOLECULAR_SIM' as WorkloadCategory,
    targetVramGb: 384,
    estimatedComputeTflops: 8400,
    batchSize: 32,
    precision: 'FP8' as const,
    parallelism: 'PIPELINE_PARALLEL' as WorkloadParallelism,
    description: 'Protein folding trajectory batching across cold geothermal sub-zero nodes.',
  },
];

export const AiWorkloadSplitter: React.FC<AiWorkloadSplitterProps> = ({
  nodes,
  onJobDispatched,
}) => {
  const [title, setTitle] = useState(WORKLOAD_PRESETS[1].title);
  const [category, setCategory] = useState<WorkloadCategory>(WORKLOAD_PRESETS[1].category);
  const [targetVramGb, setTargetVramGb] = useState<number>(WORKLOAD_PRESETS[1].targetVramGb);
  const [estimatedComputeTflops, setEstimatedComputeTflops] = useState<number>(WORKLOAD_PRESETS[1].estimatedComputeTflops);
  const [batchSize, setBatchSize] = useState<number>(WORKLOAD_PRESETS[1].batchSize);
  const [precision, setPrecision] = useState<'FP16' | 'BF16' | 'FP8' | 'INT4'>('BF16');
  const [parallelism, setParallelism] = useState<WorkloadParallelism>('TENSOR_PARALLEL');

  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [optimizationStep, setOptimizationStep] = useState<string>('');
  const [optimizationResult, setOptimizationResult] = useState<any | null>(null);
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [dispatchedJob, setDispatchedJob] = useState<WorkloadJob | null>(null);

  const applyPreset = (preset: typeof WORKLOAD_PRESETS[0]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setTargetVramGb(preset.targetVramGb);
    setEstimatedComputeTflops(preset.estimatedComputeTflops);
    setBatchSize(preset.batchSize);
    setPrecision(preset.precision);
    setParallelism(preset.parallelism);
    setOptimizationResult(null);
    setDispatchedJob(null);
  };

  const handleRunAiOptimization = async () => {
    setIsOptimizing(true);
    setOptimizationResult(null);
    setDispatchedJob(null);

    try {
      setOptimizationStep('Capturing real-time node temperatures, fans & PCIe bandwidth...');
      await new Promise((r) => setTimeout(r, 600));

      setOptimizationStep('Querying ONS renewable curtailment & climate PUE matrices...');
      await new Promise((r) => setTimeout(r, 600));

      setOptimizationStep('Running Gemini AI process splitting & thermal loss model...');

      const response = await fetch('/api/jobs/ai-split', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          targetVramGb,
          estimatedComputeTflops,
          batchSize,
          precision,
          parallelismPreference: parallelism,
        }),
      });

      const data = await response.json();
      setOptimizationResult(data);
    } catch (err) {
      console.error('Failed to optimize workload:', err);
    } finally {
      setIsOptimizing(false);
      setOptimizationStep('');
    }
  };

  const handleDispatchJob = async () => {
    if (!optimizationResult) return;
    setIsDispatching(true);

    try {
      const payload: Partial<WorkloadJob> = {
        title,
        category,
        targetVramGb,
        estimatedComputeTflops,
        batchSize,
        precision,
        parallelismStrategy: optimizationResult.parallelismStrategy,
        allocatedShards: optimizationResult.allocatedShards,
        costEscrowUsd: optimizationResult.costEscrowUsd,
        gridTokenReward: optimizationResult.gridTokenReward,
        carbonAvoidedKgCo2: optimizationResult.carbonAvoidedKgCo2,
        energySavedPct: optimizationResult.energySavedPct,
        aiOptimizationReasoning: optimizationResult.aiOptimizationReasoning,
        merkleProof: optimizationResult.merkleProof,
        txHash: optimizationResult.txHash,
        status: 'PROCESSING',
        progressPct: 0,
      };

      const res = await fetch('/api/jobs/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.job) {
        setDispatchedJob(data.job);
        onJobDispatched(data.job);
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      }
    } catch (err) {
      console.error('Error dispatching job:', err);
    } finally {
      setIsDispatching(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/60 via-slate-900 to-slate-950 p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-indigo-500/20 p-2 text-indigo-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="text-xl font-bold text-white">AI Green Process Splitter</h2>
            </div>
            <p className="mt-1 text-xs text-slate-300 max-w-2xl">
              Uses multimodal AI telemetry to dynamically capture GPU thermal states, climate cooling factors, and ONS clean power curtailment to shard compute across closed subnet nodes.
            </p>
          </div>

          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Presets:</span>
            {WORKLOAD_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => applyPreset(preset)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-all ${
                  title === preset.title
                    ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/30'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {preset.title.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Configuration & Optimization Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Form: Job Specs (5 Cols) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-5">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
            1. Configure AI Workload Specifications
          </h3>

          <div className="mt-4 space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300">Job Title / Model</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-300">Workload Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as WorkloadCategory)}
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="LLM_DISTRIBUTED_TRAINING">LLM Distributed Training</option>
                  <option value="LLM_SHARDED_INFERENCE">LLM Sharded Inference</option>
                  <option value="DIFFUSION_BATCH">Diffusion Batch Rendering</option>
                  <option value="BIOMOLECULAR_SIM">Biomolecular Simulation</option>
                  <option value="RAYTRACING_RENDER">Raytracing Cluster</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Target VRAM (GB)</label>
                <input
                  type="number"
                  min="32"
                  max="2048"
                  value={targetVramGb}
                  onChange={(e) => setTargetVramGb(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-300">Compute TFLOPS</label>
                <input
                  type="number"
                  min="500"
                  max="50000"
                  value={estimatedComputeTflops}
                  onChange={(e) => setEstimatedComputeTflops(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Batch Size</label>
                <input
                  type="number"
                  min="1"
                  max="2048"
                  value={batchSize}
                  onChange={(e) => setBatchSize(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Precision</label>
                <select
                  value={precision}
                  onChange={(e) => setPrecision(e.target.value as any)}
                  className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="BF16">BF16</option>
                  <option value="FP16">FP16</option>
                  <option value="FP8">FP8</option>
                  <option value="INT4">INT4</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-300">Parallelism Strategy Preference</label>
              <select
                value={parallelism}
                onChange={(e) => setParallelism(e.target.value as WorkloadParallelism)}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
              >
                <option value="TENSOR_PARALLEL">Tensor Parallelism (Inter-layer heads)</option>
                <option value="PIPELINE_PARALLEL">Pipeline Parallelism (Sequential stages)</option>
                <option value="DATA_PARALLEL">Data Parallelism (Distributed mini-batches)</option>
                <option value="HYBRID_3D">Hybrid 3D Mesh (Tensor + Pipeline + Data)</option>
              </select>
            </div>

            {/* Active Subnet Telemetry Input Snapshot */}
            <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                <Info className="h-3.5 w-3.5 text-indigo-400" />
                <span>Active Closed Subnet Context</span>
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                {nodes.length} registered nodes ({nodes.filter((n) => n.energy.isCurtailedSurplus).length} with active zero-carbon renewable surplus). AI orchestrator will mathematically optimize load splitting against thermal constraints.
              </p>
            </div>

            <button
              onClick={handleRunAiOptimization}
              disabled={isOptimizing}
              className={`w-full flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition-all shadow-lg ${
                isOptimizing
                  ? 'bg-indigo-700 text-indigo-200 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-emerald-600 text-white shadow-indigo-600/30 hover:scale-[1.01]'
              }`}
            >
              {isOptimizing ? (
                <>
                  <RotateCw className="h-4 w-4 animate-spin" />
                  <span>{optimizationStep || 'Analyzing Telemetry & Generating Shards...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Run AI Telemetry & Green Sharding Analysis</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Panel: AI Partition Results & Smart Contract Execution (7 Cols) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-7">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
            2. AI Process Splitting & Smart Contract Escrow
          </h3>

          {!optimizationResult && !isOptimizing && (
            <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
              <div className="rounded-2xl bg-slate-800/60 p-4 text-slate-500">
                <Cpu className="h-8 w-8" />
              </div>
              <h4 className="mt-3 text-sm font-semibold text-slate-300">No Active Split Matrix</h4>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Configure your workload on the left and click <strong>"Run AI Telemetry & Green Sharding Analysis"</strong> to generate the real-time node allocation plan.
              </p>
            </div>
          )}

          {isOptimizing && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="relative">
                <div className="h-14 w-14 rounded-full border-2 border-indigo-500/20 border-t-indigo-500 animate-spin" />
                <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-indigo-400 animate-pulse" />
              </div>
              <h4 className="mt-4 text-sm font-bold text-white">Gemini Orchestrator at Work</h4>
              <p className="mt-1 font-mono text-xs text-indigo-300 max-w-md">{optimizationStep}</p>
            </div>
          )}

          {optimizationResult && (
            <div className="mt-4 space-y-4">
              {/* Strategy & Efficiency Metrics */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center">
                  <span className="text-[10px] uppercase text-slate-400">Strategy</span>
                  <div className="mt-0.5 font-mono text-xs font-bold text-indigo-400">
                    {optimizationResult.parallelismStrategy}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center">
                  <span className="text-[10px] uppercase text-slate-400">Avoided Carbon</span>
                  <div className="mt-0.5 font-mono text-xs font-bold text-emerald-400">
                    {optimizationResult.carbonAvoidedKgCo2} kg CO₂
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center">
                  <span className="text-[10px] uppercase text-slate-400">Energy Saved</span>
                  <div className="mt-0.5 font-mono text-xs font-bold text-teal-400">
                    {optimizationResult.energySavedPct}%
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center">
                  <span className="text-[10px] uppercase text-slate-400">Escrow / Reward</span>
                  <div className="mt-0.5 font-mono text-xs font-bold text-amber-400">
                    ${optimizationResult.costEscrowUsd} / +{optimizationResult.gridTokenReward} $GRID
                  </div>
                </div>
              </div>

              {/* Sharding Distribution Matrix */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 mb-2">Partitioned Shards Across Closed Subnet</h4>
                <div className="space-y-2.5">
                  {optimizationResult.allocatedShards.map((shard: any, idx: number) => (
                    <div 
                      key={idx}
                      className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-500/20 font-mono text-[10px] font-bold text-indigo-300">
                            #{idx}
                          </span>
                          <strong className="text-white">{shard.nodeName}</strong>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="rounded bg-indigo-900/40 px-2 py-0.5 text-[11px] font-bold text-indigo-300">
                            {shard.workloadPct}% Workload ({shard.vramAllocatedGb} GB)
                          </span>
                          <span className="rounded bg-emerald-900/40 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                            {shard.greenMultiplier}x PoGC
                          </span>
                        </div>
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Role: <strong className="text-slate-300">{shard.role}</strong></span>
                        <span>Power Draw: <strong className="text-slate-300">{shard.estimatedPowerWatts}W</strong></span>
                        <span>Emissions: <strong className="text-emerald-400">{shard.carbonPerBatchGco2} gCO₂/batch</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Technical Reasoning Box */}
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-3.5 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-indigo-300">
                  <Sparkles className="h-4 w-4 text-indigo-400" />
                  <span>AI Telemetry & Green Dispatch Rationale</span>
                </div>
                <p className="mt-1.5 text-slate-300 leading-relaxed">
                  {optimizationResult.aiOptimizationReasoning}
                </p>
              </div>

              {/* Cryptographic Merkle Proof & Contract Calldata */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-[11px] font-mono text-slate-400">
                <div className="flex justify-between text-slate-300 font-semibold mb-1">
                  <span>Merkle Root Attestation:</span>
                  <span className="text-indigo-400">Valid zk-PoGC</span>
                </div>
                <div className="truncate text-slate-500">{optimizationResult.merkleProof}</div>
              </div>

              {/* Dispatch Action */}
              {!dispatchedJob ? (
                <button
                  onClick={handleDispatchJob}
                  disabled={isDispatching}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 transition-all hover:bg-emerald-500 hover:scale-[1.01]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{isDispatching ? 'Committing Escrow & Merkle Proof...' : 'Lock Escrow & Dispatch Shards to Smart Contract'}</span>
                </button>
              ) : (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 text-center">
                  <div className="flex items-center justify-center gap-2 text-sm font-bold text-emerald-400">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Job Successfully Dispatched to Escrow #{dispatchedJob.id}</span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-300 truncate">
                    Tx Hash: {dispatchedJob.txHash}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
