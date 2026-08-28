export type GpuModel = 
  | 'NVIDIA H100 SXM5 (80GB)'
  | 'NVIDIA H200 SXM (141GB)'
  | 'NVIDIA A100 Tensor Core (80GB)'
  | 'NVIDIA RTX 4090 (24GB)'
  | 'NVIDIA L40S (48GB)'
  | 'NVIDIA GH200 Grace Hopper (480GB)';

export type EnergySourceType = 
  | 'SOLAR'
  | 'WIND'
  | 'HYDRO'
  | 'GEOTHERMAL'
  | 'MIXED_GRID'
  | 'NUCLEAR_PPA';

export type NodeStatus = 'ONLINE' | 'ACTIVE_COMPUTE' | 'THROTTLED' | 'OFFLINE' | 'DRAINING';

export interface GpuNode {
  id: string;
  name: string;
  ensName: string;
  walletAddress: string;
  status: NodeStatus;
  location: {
    city: string;
    state: string;
    country: string;
    lat: number;
    lng: number;
    regionCode: string;
  };
  hardware: {
    model: GpuModel;
    count: number;
    totalVramGb: number;
    usedVramGb: number;
    fp16Tflops: number;
    pcieBandwidthGbps: number;
    interconnect: 'NVLink 4.0' | 'NVLink 3.0' | 'PCIe 5.0' | 'InfiniBand HDR';
    tdpWattsPerGpu: number;
  };
  telemetry: {
    gpuUtilizationPct: number;
    coreClockMhz: number;
    powerDrawWatts: number;
    maxPowerWatts: number;
    temperatureC: number;
    fanSpeedPct: number;
    thermalMarginC: number;
    isThrottling: boolean;
    latencyMs: number;
    updatedAt: string;
  };
  climate: {
    ambientTempC: number;
    ambientHumidityPct: number;
    solarIrradianceWm2?: number;
    windSpeedMs?: number;
    coolingFactorPUE: number; // e.g. 1.08 (direct evaporative) to 1.38 (mechanical chillers)
    coolingEnergyCostFactor: number;
  };
  energy: {
    sourceType: EnergySourceType;
    energyPartner: string; // e.g. 'Neoenergia PPA', 'Enel Green Power', 'Itaipu Direct Hydro Link', 'ONS National Grid'
    gridCarbonIntensityGco2PerKwh: number; // gCO2eq/kWh
    energySpotPriceMwhUsd: number; // $/MWh
    isCurtailedSurplus: boolean; // Flagged when grid has stranded renewable energy
    curtailedSurplusMwh: number;
    batterySocPct?: number;
    greenRewardMultiplier: number; // 1.0x (standard) to 3.5x (curtailed green)
  };
  staking: {
    stakedGridTokens: number;
    reputationScore: number; // 0 - 100
    totalJobsExecuted: number;
    slashingEvents: number;
    proofOfGreenComputeStreak: number;
  };
}

export type WorkloadCategory = 
  | 'LLM_DISTRIBUTED_TRAINING'
  | 'LLM_SHARDED_INFERENCE'
  | 'DIFFUSION_BATCH'
  | 'BIOMOLECULAR_SIM'
  | 'RAYTRACING_RENDER';

export type WorkloadParallelism = 
  | 'TENSOR_PARALLEL'
  | 'PIPELINE_PARALLEL'
  | 'DATA_PARALLEL'
  | 'HYBRID_3D';

export interface WorkloadShard {
  shardIndex: number;
  nodeId: string;
  nodeName: string;
  vramAllocatedGb: number;
  workloadPct: number;
  role: string;
  estimatedPowerWatts: number;
  carbonPerBatchGco2: number;
  greenMultiplier: number;
}

export interface WorkloadJob {
  id: string;
  title: string;
  clientAddress: string;
  category: WorkloadCategory;
  status: 'QUEUED' | 'OPTIMIZING_AI' | 'DISPATCHED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  targetVramGb: number;
  estimatedComputeTflops: number;
  batchSize: number;
  precision: 'FP16' | 'BF16' | 'FP8' | 'INT4';
  parallelismStrategy: WorkloadParallelism;
  allocatedShards: WorkloadShard[];
  costEscrowUsd: number;
  gridTokenReward: number;
  carbonAvoidedKgCo2: number;
  energySavedPct: number;
  aiOptimizationReasoning: string;
  merkleProof: string;
  txHash: string;
  createdAt: string;
  completedAt?: string;
  progressPct: number;
}

export interface Web3ContractState {
  blockHeight: number;
  gasPriceGwei: number;
  gridTokenPriceUsd: number;
  carbTokenPriceUsd: number;
  totalGridStaked: number;
  totalTflopsOnline: number;
  totalCleanEnergyPct: number;
  totalCarbonAbatedKg: number;
  activeNodesCount: number;
  activeJobsCount: number;
  contracts: {
    registry: string;
    escrow: string;
    proofOfGreenCompute: string;
    onsGridOracle: string;
    carbonCreditMinter: string;
  };
}

export interface EsgGHGReport {
  timestamp: string;
  period: string;
  totalEnergyConsumedKwh: number;
  scope2MarketBasedEmissionsKgCo2: number;
  scope2LocationBasedEmissionsKgCo2: number;
  avoidedEmissionsKgCo2: number;
  curtailedCleanEnergyUtilizedKwh: number;
  averagePUE: number;
  averageCUE: number;
  renewableEnergyRatioPct: number;
  mintedIrecCertificates: Array<{
    id: string;
    nodeId: string;
    nodeName: string;
    energySource: EnergySourceType;
    megawattHours: number;
    carbonAbatedKg: number;
    txHash: string;
    verifier: string;
    issuedAt: string;
  }>;
}

export interface RpcRequest {
  jsonrpc: '2.0';
  method: string;
  params: any[];
  id: number | string;
}

export interface RpcResponse {
  jsonrpc: '2.0';
  result?: any;
  error?: {
    code: number;
    message: string;
    data?: any;
  };
  id: number | string;
}

