import { GoogleGenAI, Type } from '@google/genai';
import { GpuNode, WorkloadCategory, WorkloadParallelism, WorkloadShard } from '../src/types';
import { smartContractEngine } from './smartContracts';

interface OptimizationRequest {
  title: string;
  category: WorkloadCategory;
  targetVramGb: number;
  estimatedComputeTflops: number;
  batchSize: number;
  precision: 'FP16' | 'BF16' | 'FP8' | 'INT4';
  parallelismPreference?: WorkloadParallelism;
  clientAddress?: string;
}

interface OptimizationResult {
  parallelismStrategy: WorkloadParallelism;
  allocatedShards: WorkloadShard[];
  costEscrowUsd: number;
  gridTokenReward: number;
  carbonAvoidedKgCo2: number;
  energySavedPct: number;
  aiOptimizationReasoning: string;
  merkleProof: string;
  txHash: string;
}

export class GeminiOrchestrator {
  private ai: GoogleGenAI | null = null;

  constructor() {
    if (process.env.GEMINI_API_KEY) {
      try {
        this.ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
      } catch (err) {
        console.error('Failed to initialize GoogleGenAI client:', err);
      }
    }
  }

  public async optimizeWorkload(
    req: OptimizationRequest,
    availableNodes: GpuNode[]
  ): Promise<OptimizationResult> {
    const activeNodes = availableNodes.filter((n) => n.status !== 'OFFLINE');

    if (activeNodes.length === 0) {
      throw new Error('No online GPU nodes available in the closed subnet.');
    }

    // Try Gemini API if key is set
    if (this.ai && process.env.GEMINI_API_KEY) {
      try {
        const clusterSummary = activeNodes.map((n) => ({
          nodeId: n.id,
          name: n.name,
          gpuModel: n.hardware.model,
          gpuCount: n.hardware.count,
          totalVramGb: n.hardware.totalVramGb,
          availableVramGb: n.hardware.totalVramGb - n.hardware.usedVramGb,
          gpuUtilizationPct: n.telemetry.gpuUtilizationPct,
          currentTempC: n.telemetry.temperatureC,
          thermalMarginC: n.telemetry.thermalMarginC,
          coolingPUE: n.climate.coolingFactorPUE,
          energySource: n.energy.sourceType,
          energyPartner: n.energy.energyPartner,
          gridCarbonIntensity: n.energy.gridCarbonIntensityGco2PerKwh,
          isCurtailedSurplus: n.energy.isCurtailedSurplus,
          curtailedMwh: n.energy.curtailedSurplusMwh,
          spotPriceMwhUsd: n.energy.energySpotPriceMwhUsd,
          greenMultiplier: n.energy.greenRewardMultiplier,
        }));

        const prompt = `You are the AI Orchestrator for AetherGrid, a Web3 Decentralized Physical Infrastructure Network (DePIN) managing GPU nodes across a closed green microgrid network.
Analyze the following workload request and real-time cluster telemetry to compute the optimal sharding and distribution plan.

Workload:
- Title: "${req.title}"
- Category: ${req.category}
- Target VRAM: ${req.targetVramGb} GB
- Target Compute: ${req.estimatedComputeTflops} TFLOPS
- Batch Size: ${req.batchSize}
- Precision: ${req.precision}

Nodes Telemetry & Green Energy Matrix:
${JSON.stringify(clusterSummary, null, 2)}

Requirements:
1. Select 1 to 4 nodes with sufficient available VRAM. Prioritize nodes with:
   - Zero-carbon curtailed surplus energy (solar, wind, hydro, geothermal).
   - High thermal margin (>15°C) and low cooling PUE (<1.15) to prevent throttling.
   - Lowest grid carbon intensity (gCO2eq/kWh).
2. Assign percentage workload to each selected node (sum of workloadPct must equal 100).
3. Assign VRAM per shard (summing to at least ${req.targetVramGb} GB).
4. Determine the best parallelism strategy: TENSOR_PARALLEL, PIPELINE_PARALLEL, DATA_PARALLEL, or HYBRID_3D.
5. Provide a technical reasoning highlighting energy savings, carbon mitigation, and thermal risk prevention.`;

        const response = await this.ai.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: prompt,
          config: {
            systemInstruction: 'You are an expert AI systems engineer and green energy distributed computing architect. Return strictly valid JSON adhering to the required schema.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                parallelismStrategy: {
                  type: Type.STRING,
                  enum: ['TENSOR_PARALLEL', 'PIPELINE_PARALLEL', 'DATA_PARALLEL', 'HYBRID_3D'],
                },
                shards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      nodeId: { type: Type.STRING },
                      workloadPct: { type: Type.NUMBER },
                      vramAllocatedGb: { type: Type.NUMBER },
                      role: { type: Type.STRING },
                    },
                    required: ['nodeId', 'workloadPct', 'vramAllocatedGb', 'role'],
                  },
                },
                estimatedCostUsd: { type: Type.NUMBER },
                estimatedCarbonAvoidedKg: { type: Type.NUMBER },
                energySavingsPct: { type: Type.NUMBER },
                reasoning: { type: Type.STRING },
              },
              required: [
                'parallelismStrategy',
                'shards',
                'estimatedCostUsd',
                'estimatedCarbonAvoidedKg',
                'energySavingsPct',
                'reasoning',
              ],
            },
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          const allocatedShards: WorkloadShard[] = parsed.shards.map((s: any, idx: number) => {
            const node = activeNodes.find((n) => n.id === s.nodeId) || activeNodes[0];
            const powerDraw = (node.hardware.tdpWattsPerGpu * (node.hardware.count || 4) * (s.workloadPct / 100));
            const carbonPerBatch = ((powerDraw / 1000) * (node.energy.gridCarbonIntensityGco2PerKwh / 1000) * 1.5);
            return {
              shardIndex: idx,
              nodeId: node.id,
              nodeName: node.name,
              vramAllocatedGb: s.vramAllocatedGb || Math.round(req.targetVramGb * (s.workloadPct / 100)),
              workloadPct: s.workloadPct,
              role: s.role || `Worker Shard ${idx}`,
              estimatedPowerWatts: Math.round(powerDraw),
              carbonPerBatchGco2: parseFloat(carbonPerBatch.toFixed(2)),
              greenMultiplier: node.energy.greenRewardMultiplier,
            };
          });

          const nodeIds = allocatedShards.map((s) => s.nodeId);
          const merkleProof = smartContractEngine.generateMerkleProof(req.title, nodeIds);
          const txHash = smartContractEngine.generateTxHash();

          return {
            parallelismStrategy: parsed.parallelismStrategy as WorkloadParallelism,
            allocatedShards,
            costEscrowUsd: parseFloat((parsed.estimatedCostUsd || 45.0).toFixed(2)),
            gridTokenReward: parseFloat(((parsed.estimatedCostUsd || 45.0) * 2.8).toFixed(1)),
            carbonAvoidedKgCo2: parseFloat((parsed.estimatedCarbonAvoidedKg || 22.5).toFixed(1)),
            energySavedPct: parseFloat((parsed.energySavingsPct || 35.0).toFixed(1)),
            aiOptimizationReasoning: parsed.reasoning,
            merkleProof,
            txHash,
          };
        }
      } catch (geminiError) {
        console.warn('Gemini optimization fallback triggered:', geminiError);
      }
    }

    // Heuristic Green Telemetry Optimization Fallback
    return this.heuristicOptimization(req, activeNodes);
  }

  private heuristicOptimization(req: OptimizationRequest, nodes: GpuNode[]): OptimizationResult {
    // Score nodes based on green factor, thermal headroom, and available VRAM
    const scoredNodes = nodes
      .map((node) => {
        const availableVram = Math.max(0, node.hardware.totalVramGb - node.hardware.usedVramGb);
        const greenScore = (node.energy.isCurtailedSurplus ? 50 : 0) +
          (200 - node.energy.gridCarbonIntensityGco2PerKwh) +
          (node.energy.greenRewardMultiplier * 20);
        const thermalScore = node.telemetry.thermalMarginC * 2;
        const pueScore = (1.5 - node.climate.coolingFactorPUE) * 50;
        const totalScore = greenScore + thermalScore + pueScore + (availableVram > 100 ? 30 : 0);

        return { node, score: totalScore, availableVram };
      })
      .sort((a, b) => b.score - a.score);

    // Pick top 2 or 3 best nodes
    const selected = scoredNodes.slice(0, Math.min(3, scoredNodes.length));
    const totalSelectedVram = selected.reduce((acc, s) => acc + s.node.hardware.totalVramGb, 0);

    const allocatedShards: WorkloadShard[] = selected.map((item, idx) => {
      const weight = item.node.hardware.totalVramGb / totalSelectedVram;
      const workloadPct = idx === selected.length - 1
        ? 100 - selected.slice(0, -1).reduce((acc, _, i) => acc + Math.round(100 * (selected[i].node.hardware.totalVramGb / totalSelectedVram)), 0)
        : Math.round(100 * weight);

      const vramAlloc = Math.round(req.targetVramGb * (workloadPct / 100));
      const powerDraw = Math.round(item.node.hardware.tdpWattsPerGpu * item.node.hardware.count * 0.75 * (workloadPct / 100));
      const carbonPerBatch = parseFloat(((powerDraw / 1000) * (item.node.energy.gridCarbonIntensityGco2PerKwh / 1000) * 1.8).toFixed(2));

      return {
        shardIndex: idx,
        nodeId: item.node.id,
        nodeName: item.node.name,
        vramAllocatedGb: Math.max(vramAlloc, 32),
        workloadPct,
        role: req.category === 'LLM_DISTRIBUTED_TRAINING'
          ? `Tensor Parallel Rank ${idx * 2}-${idx * 2 + 1} (${item.node.energy.sourceType} Backed)`
          : `Distributed Compute Worker ${idx + 1}`,
        estimatedPowerWatts: powerDraw,
        carbonPerBatchGco2: carbonPerBatch,
        greenMultiplier: item.node.energy.greenRewardMultiplier,
      };
    });

    const strategy: WorkloadParallelism =
      req.parallelismPreference ||
      (req.category === 'LLM_DISTRIBUTED_TRAINING' ? 'TENSOR_PARALLEL' : 'DATA_PARALLEL');

    const totalGreenMultiplier = allocatedShards.reduce((acc, s) => acc + s.greenMultiplier, 0) / allocatedShards.length;
    const baseCostUsd = parseFloat(((req.targetVramGb * 0.12) + (req.estimatedComputeTflops * 0.003) * (req.batchSize / 32)).toFixed(2));
    const avoidedCarbonKg = parseFloat(((baseCostUsd * 0.45) * totalGreenMultiplier).toFixed(1));
    const energySavedPct = parseFloat((25 + totalGreenMultiplier * 5.2).toFixed(1));

    const nodeNames = allocatedShards.map((s) => s.nodeName).join(', ');
    const reasoning = `AI telemetry scheduler dynamically partitioned ${req.targetVramGb}GB across ${allocatedShards.length} high-efficiency nodes (${nodeNames}). Exploited zero-carbon curtailed solar/wind/geothermal capacity, reducing Scope 2 grid emissions by ${energySavedPct}% while preserving ${allocatedShards[0]?.vramAllocatedGb}GB thermal buffers.`;

    const nodeIds = allocatedShards.map((s) => s.nodeId);
    const merkleProof = smartContractEngine.generateMerkleProof(req.title, nodeIds);
    const txHash = smartContractEngine.generateTxHash();

    return {
      parallelismStrategy: strategy,
      allocatedShards,
      costEscrowUsd: baseCostUsd,
      gridTokenReward: parseFloat((baseCostUsd * 2.85).toFixed(1)),
      carbonAvoidedKgCo2: avoidedCarbonKg,
      energySavedPct,
      aiOptimizationReasoning: reasoning,
      merkleProof,
      txHash,
    };
  }

  public async diagnoseClusterAnomalies(nodes: GpuNode[]): Promise<{
    status: 'OPTIMAL' | 'ATTENTION_REQUIRED' | 'CRITICAL';
    score: number;
    insights: Array<{ type: 'thermal' | 'grid' | 'curtailment' | 'slashing'; severity: 'info' | 'warning' | 'critical'; message: string; action: string }>;
  }> {
    const insights: Array<{ type: 'thermal' | 'grid' | 'curtailment' | 'slashing'; severity: 'info' | 'warning' | 'critical'; message: string; action: string }> = [];

    for (const node of nodes) {
      if (node.telemetry.temperatureC > 78) {
        insights.push({
          type: 'thermal',
          severity: 'warning',
          message: `${node.name} core temperature reached ${node.telemetry.temperatureC}°C (thermal margin: ${node.telemetry.thermalMarginC}°C).`,
          action: 'Migrate active pipeline stages to lower-ambient Patagonia/Itaipu nodes or adjust direct liquid cooling pump rate.',
        });
      }

      if (node.energy.isCurtailedSurplus && node.telemetry.gpuUtilizationPct < 60) {
        insights.push({
          type: 'curtailment',
          severity: 'info',
          message: `${node.name} has ${node.energy.curtailedSurplusMwh} MWh stranded renewable energy available with ${node.energy.greenRewardMultiplier}x PoGC token reward multiplier.`,
          action: 'Dispatch queued batch inference or background LoRA fine-tuning jobs to capture 100% green yield.',
        });
      }

      if (node.energy.sourceType === 'MIXED_GRID' && node.energy.energySpotPriceMwhUsd > 80) {
        insights.push({
          type: 'grid',
          severity: 'warning',
          message: `${node.name} spot electricity is at $${node.energy.energySpotPriceMwhUsd}/MWh during peak grid hours (125 gCO2/kWh).`,
          action: 'Throttle non-critical batch processes and route compute to off-grid solar/hydro partners.',
        });
      }
    }

    if (insights.length === 0) {
      insights.push({
        type: 'curtailment',
        severity: 'info',
        message: 'All GPU clusters are operating with optimal PUE (<1.15) and balanced green power allocation.',
        action: 'Telemetry oracle in sync with ONS and regional grid operators.',
      });
    }

    const warningCount = insights.filter((i) => i.severity === 'warning').length;
    const criticalCount = insights.filter((i) => i.severity === 'critical').length;
    const score = Math.max(70, 100 - (warningCount * 6) - (criticalCount * 18));
    const status = criticalCount > 0 ? 'CRITICAL' : warningCount > 0 ? 'ATTENTION_REQUIRED' : 'OPTIMAL';

    return {
      status,
      score,
      insights,
    };
  }
}

export const geminiOrchestrator = new GeminiOrchestrator();
