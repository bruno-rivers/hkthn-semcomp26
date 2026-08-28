import { RpcRequest, RpcResponse, GpuNode, WorkloadJob } from '../src/types';
import { globalNodeStore } from './nodeStore';
import { smartContractEngine } from './smartContracts';
import { geminiOrchestrator } from './geminiOrchestrator';

export async function handleRpcRequest(req: RpcRequest): Promise<RpcResponse> {
  const { method, params = [], id } = req;

  try {
    switch (method) {
      // Standard Ethereum JSON-RPC
      case 'eth_blockNumber': {
        const state = smartContractEngine.getContractState();
        return {
          jsonrpc: '2.0',
          id,
          result: `0x${state.blockHeight.toString(16)}`,
        };
      }

      case 'eth_chainId': {
        return {
          jsonrpc: '2.0',
          id,
          result: '0xa3e', // Chain ID 2622 (AetherGrid Subnet)
        };
      }

      case 'eth_gasPrice': {
        const state = smartContractEngine.getContractState();
        const wei = Math.round(state.gasPriceGwei * 1e9);
        return {
          jsonrpc: '2.0',
          id,
          result: `0x${wei.toString(16)}`,
        };
      }

      case 'eth_getBalance': {
        const address = params[0] || '0x71C568ba74D3B0112467d544F128e4693E37b3F6';
        const node = globalNodeStore.getAllNodes().find((n) => n.walletAddress.toLowerCase() === address.toLowerCase());
        const balanceGrid = node ? node.staking.stakedGridTokens : 2450.0;
        return {
          jsonrpc: '2.0',
          id,
          result: {
            address,
            gridTokenBalance: balanceGrid,
            carbOffsetBalance: 140.5,
            ethEquivalent: (balanceGrid * 0.0012).toFixed(4),
          },
        };
      }

      case 'eth_call': {
        const to = params[0]?.to?.toLowerCase();
        const state = smartContractEngine.getContractState();
        return {
          jsonrpc: '2.0',
          id,
          result: {
            targetContract: to,
            blockNumber: state.blockHeight,
            status: '0x1',
            rawOutput: '0x0000000000000000000000000000000000000000000000000000000000000001',
          },
        };
      }

      // DePIN Web3 Methods
      case 'depin_getNodes': {
        const nodes = globalNodeStore.getAllNodes();
        return {
          jsonrpc: '2.0',
          id,
          result: {
            totalNodes: nodes.length,
            nodes,
          },
        };
      }

      case 'depin_getNodeTelemetry': {
        const nodeId = params[0];
        const node = globalNodeStore.getNodeById(nodeId);
        if (!node) {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: `Node with id '${nodeId}' not found.` },
          };
        }
        return {
          jsonrpc: '2.0',
          id,
          result: {
            nodeId: node.id,
            name: node.name,
            telemetry: node.telemetry,
            climate: node.climate,
            energy: node.energy,
          },
        };
      }

      case 'depin_registerNode': {
        const nodeData: GpuNode = params[0];
        if (!nodeData || !nodeData.name || !nodeData.hardware) {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: 'Invalid node registration parameters.' },
          };
        }
        const created = globalNodeStore.addNode({
          ...nodeData,
          id: nodeData.id || `node-${Date.now().toString(36)}`,
          status: 'ONLINE',
          staking: {
            stakedGridTokens: nodeData.staking?.stakedGridTokens || 25000,
            reputationScore: 100,
            totalJobsExecuted: 0,
            slashingEvents: 0,
            proofOfGreenComputeStreak: 1,
          },
        });
        return {
          jsonrpc: '2.0',
          id,
          result: {
            status: 'REGISTERED',
            node: created,
            attestationTx: smartContractEngine.generateTxHash(),
          },
        };
      }

      case 'depin_dispatchWorkload': {
        const jobData: Partial<WorkloadJob> = params[0];
        if (!jobData || !jobData.title || !jobData.allocatedShards) {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: 'Invalid workload dispatch parameters.' },
          };
        }
        const job: WorkloadJob = {
          id: jobData.id || `job-${Date.now().toString(36)}`,
          title: jobData.title,
          clientAddress: jobData.clientAddress || '0x71C568ba74D3B0112467d544F128e4693E37b3F6',
          category: jobData.category || 'LLM_DISTRIBUTED_TRAINING',
          status: 'PROCESSING',
          targetVramGb: jobData.targetVramGb || 256,
          estimatedComputeTflops: jobData.estimatedComputeTflops || 5000,
          batchSize: jobData.batchSize || 64,
          precision: jobData.precision || 'BF16',
          parallelismStrategy: jobData.parallelismStrategy || 'TENSOR_PARALLEL',
          allocatedShards: jobData.allocatedShards,
          costEscrowUsd: jobData.costEscrowUsd || 45.0,
          gridTokenReward: jobData.gridTokenReward || 120.0,
          carbonAvoidedKgCo2: jobData.carbonAvoidedKgCo2 || 15.0,
          energySavedPct: jobData.energySavedPct || 32.0,
          aiOptimizationReasoning: jobData.aiOptimizationReasoning || 'AI optimal green dispatch.',
          merkleProof: jobData.merkleProof || smartContractEngine.generateMerkleProof(jobData.title, jobData.allocatedShards.map((s) => s.nodeId)),
          txHash: jobData.txHash || smartContractEngine.generateTxHash(),
          createdAt: new Date().toISOString(),
          progressPct: 0,
        };

        const createdJob = globalNodeStore.addJob(job);
        return {
          jsonrpc: '2.0',
          id,
          result: {
            jobId: createdJob.id,
            status: 'DISPATCHED_TO_ESCROW',
            txHash: createdJob.txHash,
            merkleProof: createdJob.merkleProof,
            job: createdJob,
          },
        };
      }

      case 'depin_getJobs': {
        const jobs = globalNodeStore.getAllJobs();
        return {
          jsonrpc: '2.0',
          id,
          result: {
            totalJobs: jobs.length,
            jobs,
          },
        };
      }

      // AI Telemetry & Workload Optimization
      case 'ai_optimizeWorkload': {
        const workloadReq = params[0];
        const nodes = globalNodeStore.getAllNodes();
        const optimization = await geminiOrchestrator.optimizeWorkload(workloadReq, nodes);
        return {
          jsonrpc: '2.0',
          id,
          result: optimization,
        };
      }

      case 'ai_getClusterDiagnosis': {
        const nodes = globalNodeStore.getAllNodes();
        const diagnosis = await geminiOrchestrator.diagnoseClusterAnomalies(nodes);
        return {
          jsonrpc: '2.0',
          id,
          result: diagnosis,
        };
      }

      // ESG & Grid Integrations
      case 'grid_getONSForecast': {
        return {
          jsonrpc: '2.0',
          id,
          result: {
            gridOperator: 'ONS - Operador Nacional do Sistema Elétrico',
            timestamp: new Date().toISOString(),
            nationalRenewableGenerationMw: 38420,
            regionalCurtailedWindMw: 4180,
            regionalCurtailedSolarMw: 6250,
            recommendedDispatchWindow: '11:00 - 15:30 BRT (Solar Peak) & 23:00 - 04:30 BRT (Wind Surge)',
            greenComputePriorityRegions: ['BR-BA', 'BR-CE', 'BR-RN', 'BR-PR'],
          },
        };
      }

      case 'esg_getGHGReport': {
        const report = globalNodeStore.getEsgReport();
        return {
          jsonrpc: '2.0',
          id,
          result: report,
        };
      }

      default:
        return {
          jsonrpc: '2.0',
          id,
          error: {
            code: -32601,
            message: `Method '${method}' not found. Supported methods: eth_blockNumber, eth_gasPrice, depin_getNodes, depin_dispatchWorkload, ai_optimizeWorkload, ai_getClusterDiagnosis, grid_getONSForecast, esg_getGHGReport.`,
          },
        };
    }
  } catch (err: any) {
    return {
      jsonrpc: '2.0',
      id,
      error: {
        code: -32000,
        message: err.message || 'Internal server error during RPC execution.',
      },
    };
  }
}
