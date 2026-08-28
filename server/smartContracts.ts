import { Web3ContractState, GpuNode } from '../src/types';
import { globalNodeStore } from './nodeStore';

export class SmartContractEngine {
  private blockHeight: number = 4819204;
  private gasPriceGwei: number = 0.08;
  private gridTokenPriceUsd: number = 4.38;
  private carbTokenPriceUsd: number = 19.50;

  private registryAddress = '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D';
  private escrowAddress = '0x9c41793282b487A246CeDea64860D4e27fA3e70E';
  private proofOfGreenComputeAddress = '0x3f18C7486e9f2910B96a6039572B285149Fa0581';
  private onsGridOracleAddress = '0x5d928A64972E9D8436B093b16A9d980F2A9b8214';
  private carbonCreditMinterAddress = '0x8144Eb3c6B321f8323a76FeA5A2B5E28564D7029';

  constructor() {
    // Generate new blocks periodically
    setInterval(() => {
      this.blockHeight += 1;
      this.gasPriceGwei = Math.max(0.04, parseFloat((0.08 + (Math.random() - 0.5) * 0.02).toFixed(3)));
      this.gridTokenPriceUsd = parseFloat((4.38 + (Math.random() - 0.5) * 0.05).toFixed(2));
    }, 3000);
  }

  public getContractState(): Web3ContractState {
    const nodes = globalNodeStore.getAllNodes();
    const jobs = globalNodeStore.getAllJobs();

    const totalGridStaked = nodes.reduce((acc, n) => acc + n.staking.stakedGridTokens, 0);
    const totalTflopsOnline = nodes
      .filter((n) => n.status !== 'OFFLINE')
      .reduce((acc, n) => acc + n.hardware.fp16Tflops, 0);

    const greenNodes = nodes.filter((n) => n.energy.sourceType !== 'MIXED_GRID');
    const totalCleanEnergyPct = nodes.length > 0
      ? parseFloat(((greenNodes.length / nodes.length) * 100).toFixed(1))
      : 80;

    const totalCarbonAbatedKg = jobs.reduce((acc, j) => acc + (j.carbonAvoidedKgCo2 || 0), 2480);

    return {
      blockHeight: this.blockHeight,
      gasPriceGwei: this.gasPriceGwei,
      gridTokenPriceUsd: this.gridTokenPriceUsd,
      carbTokenPriceUsd: this.carbTokenPriceUsd,
      totalGridStaked,
      totalTflopsOnline,
      totalCleanEnergyPct,
      totalCarbonAbatedKg: parseFloat(totalCarbonAbatedKg.toFixed(1)),
      activeNodesCount: nodes.filter((n) => n.status === 'ACTIVE_COMPUTE' || n.status === 'ONLINE').length,
      activeJobsCount: jobs.filter((j) => j.status === 'PROCESSING' || j.status === 'QUEUED').length,
      contracts: {
        registry: this.registryAddress,
        escrow: this.escrowAddress,
        proofOfGreenCompute: this.proofOfGreenComputeAddress,
        onsGridOracle: this.onsGridOracleAddress,
        carbonCreditMinter: this.carbonCreditMinterAddress,
      },
    };
  }

  public generateMerkleProof(jobId: string, nodeIds: string[]): string {
    const data = `${jobId}:${nodeIds.join(',')}:${this.blockHeight}:${Date.now()}`;
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      hash = (hash << 5) - hash + data.charCodeAt(i);
      hash |= 0;
    }
    const hex = Math.abs(hash).toString(16).padStart(16, '0');
    return `0x${hex}${Array.from({ length: 48 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
  }

  public generateTxHash(): string {
    return '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  }

  public slashNodeForSLA(nodeId: string, reason: string): { slashed: boolean; penaltyTokens: number; txHash: string } {
    const node = globalNodeStore.getNodeById(nodeId);
    if (!node) return { slashed: false, penaltyTokens: 0, txHash: '' };

    const penaltyTokens = Math.min(node.staking.stakedGridTokens, 5000);
    node.staking.stakedGridTokens -= penaltyTokens;
    node.staking.slashingEvents += 1;
    node.staking.reputationScore = Math.max(50, node.staking.reputationScore - 12);
    node.staking.proofOfGreenComputeStreak = 0;

    const txHash = this.generateTxHash();
    return {
      slashed: true,
      penaltyTokens,
      txHash,
    };
  }
}

export const smartContractEngine = new SmartContractEngine();
