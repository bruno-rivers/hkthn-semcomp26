import { GpuNode, WorkloadJob, EsgGHGReport } from '../src/types';

export class NodeStore {
  private nodes: Map<string, GpuNode> = new Map();
  private jobs: Map<string, WorkloadJob> = new Map();
  private irecCertificates: EsgGHGReport['mintedIrecCertificates'] = [];

  constructor() {
    this.seedInitialNodes();
    this.seedInitialJobs();
    this.startLiveTelemetryTicker();
  }

  private seedInitialNodes() {
    const initialNodes: GpuNode[] = [
      {
        id: 'node-bahia-solar-01',
        name: 'Bahia Solar Hub Cluster',
        ensName: 'gpu-node-01.nordeste-solar.eth',
        walletAddress: '0x8b327AfE60bB22Ce5E8c679a83B38A8f29C2891a',
        status: 'ACTIVE_COMPUTE',
        location: {
          city: 'Bom Jesus da Lapa',
          state: 'Bahia',
          country: 'Brazil',
          lat: -13.255,
          lng: -43.423,
          regionCode: 'BR-BA',
        },
        hardware: {
          model: 'NVIDIA H100 SXM5 (80GB)',
          count: 8,
          totalVramGb: 640,
          usedVramGb: 480,
          fp16Tflops: 15832,
          pcieBandwidthGbps: 900,
          interconnect: 'NVLink 4.0',
          tdpWattsPerGpu: 700,
        },
        telemetry: {
          gpuUtilizationPct: 82,
          coreClockMhz: 1980,
          powerDrawWatts: 4980,
          maxPowerWatts: 5600,
          temperatureC: 68,
          fanSpeedPct: 78,
          thermalMarginC: 17,
          isThrottling: false,
          latencyMs: 18,
          updatedAt: new Date().toISOString(),
        },
        climate: {
          ambientTempC: 32.4,
          ambientHumidityPct: 38,
          solarIrradianceWm2: 890,
          coolingFactorPUE: 1.12,
          coolingEnergyCostFactor: 0.12,
        },
        energy: {
          sourceType: 'SOLAR',
          energyPartner: 'Neoenergia Solar PPA (ONS Interconnected)',
          gridCarbonIntensityGco2PerKwh: 24,
          energySpotPriceMwhUsd: 14.50,
          isCurtailedSurplus: true,
          curtailedSurplusMwh: 128.4,
          batterySocPct: 94,
          greenRewardMultiplier: 3.2,
        },
        staking: {
          stakedGridTokens: 125000,
          reputationScore: 99.4,
          totalJobsExecuted: 1420,
          slashingEvents: 0,
          proofOfGreenComputeStreak: 218,
        },
      },
      {
        id: 'node-ceara-wind-02',
        name: 'Fortaleza Offshore Wind Subnet',
        ensName: 'gpu-node-02.fortaleza-wind.eth',
        walletAddress: '0x3D72c4488A92A67634F725d7b561c28c89B06295',
        status: 'ACTIVE_COMPUTE',
        location: {
          city: 'Fortaleza',
          state: 'Ceará',
          country: 'Brazil',
          lat: -3.717,
          lng: -38.543,
          regionCode: 'BR-CE',
        },
        hardware: {
          model: 'NVIDIA RTX 4090 (24GB)',
          count: 16,
          totalVramGb: 384,
          usedVramGb: 288,
          fp16Tflops: 5280,
          pcieBandwidthGbps: 128,
          interconnect: 'PCIe 5.0',
          tdpWattsPerGpu: 450,
        },
        telemetry: {
          gpuUtilizationPct: 76,
          coreClockMhz: 2520,
          powerDrawWatts: 5400,
          maxPowerWatts: 7200,
          temperatureC: 62,
          fanSpeedPct: 70,
          thermalMarginC: 26,
          isThrottling: false,
          latencyMs: 14,
          updatedAt: new Date().toISOString(),
        },
        climate: {
          ambientTempC: 27.1,
          ambientHumidityPct: 65,
          windSpeedMs: 12.8,
          coolingFactorPUE: 1.09,
          coolingEnergyCostFactor: 0.09,
        },
        energy: {
          sourceType: 'WIND',
          energyPartner: 'Enel Green Power Wind Farm',
          gridCarbonIntensityGco2PerKwh: 18,
          energySpotPriceMwhUsd: 18.20,
          isCurtailedSurplus: true,
          curtailedSurplusMwh: 84.6,
          batterySocPct: 88,
          greenRewardMultiplier: 2.9,
        },
        staking: {
          stakedGridTokens: 85000,
          reputationScore: 98.8,
          totalJobsExecuted: 980,
          slashingEvents: 0,
          proofOfGreenComputeStreak: 164,
        },
      },
      {
        id: 'node-itaipu-hydro-03',
        name: 'Itaipu Direct Hydro Edge',
        ensName: 'gpu-node-03.itaipu-hydro.eth',
        walletAddress: '0x9E3B46282B487A246CeDEa64860D4e27fA3e70E3',
        status: 'ACTIVE_COMPUTE',
        location: {
          city: 'Foz do Iguaçu',
          state: 'Paraná',
          country: 'Brazil',
          lat: -25.516,
          lng: -54.585,
          regionCode: 'BR-PR',
        },
        hardware: {
          model: 'NVIDIA A100 Tensor Core (80GB)',
          count: 8,
          totalVramGb: 640,
          usedVramGb: 320,
          fp16Tflops: 4976,
          pcieBandwidthGbps: 600,
          interconnect: 'NVLink 3.0',
          tdpWattsPerGpu: 400,
        },
        telemetry: {
          gpuUtilizationPct: 54,
          coreClockMhz: 1410,
          powerDrawWatts: 1720,
          maxPowerWatts: 3200,
          temperatureC: 56,
          fanSpeedPct: 52,
          thermalMarginC: 32,
          isThrottling: false,
          latencyMs: 22,
          updatedAt: new Date().toISOString(),
        },
        climate: {
          ambientTempC: 22.0,
          ambientHumidityPct: 58,
          coolingFactorPUE: 1.07,
          coolingEnergyCostFactor: 0.07,
        },
        energy: {
          sourceType: 'HYDRO',
          energyPartner: 'Itaipu Binacional Direct Run-of-River',
          gridCarbonIntensityGco2PerKwh: 12,
          energySpotPriceMwhUsd: 22.00,
          isCurtailedSurplus: false,
          curtailedSurplusMwh: 0,
          batterySocPct: 100,
          greenRewardMultiplier: 2.5,
        },
        staking: {
          stakedGridTokens: 150000,
          reputationScore: 99.9,
          totalJobsExecuted: 2310,
          slashingEvents: 0,
          proofOfGreenComputeStreak: 410,
        },
      },
      {
        id: 'node-sp-metro-colo-04',
        name: 'São Paulo Tier III Colocation',
        ensName: 'gpu-node-04.sp-datacenter.eth',
        walletAddress: '0x1F2A7a90cB287cE6BDe901B347F9d7A3a9218683',
        status: 'ONLINE',
        location: {
          city: 'Barueri / São Paulo',
          state: 'São Paulo',
          country: 'Brazil',
          lat: -23.511,
          lng: -46.876,
          regionCode: 'BR-SP',
        },
        hardware: {
          model: 'NVIDIA L40S (48GB)',
          count: 4,
          totalVramGb: 192,
          usedVramGb: 48,
          fp16Tflops: 2944,
          pcieBandwidthGbps: 64,
          interconnect: 'PCIe 5.0',
          tdpWattsPerGpu: 350,
        },
        telemetry: {
          gpuUtilizationPct: 25,
          coreClockMhz: 2400,
          powerDrawWatts: 380,
          maxPowerWatts: 1400,
          temperatureC: 51,
          fanSpeedPct: 45,
          thermalMarginC: 37,
          isThrottling: false,
          latencyMs: 6,
          updatedAt: new Date().toISOString(),
        },
        climate: {
          ambientTempC: 24.5,
          ambientHumidityPct: 70,
          coolingFactorPUE: 1.34,
          coolingEnergyCostFactor: 0.34,
        },
        energy: {
          sourceType: 'MIXED_GRID',
          energyPartner: 'ONS National Interconnected Grid (Peak Tariff)',
          gridCarbonIntensityGco2PerKwh: 125,
          energySpotPriceMwhUsd: 84.00,
          isCurtailedSurplus: false,
          curtailedSurplusMwh: 0,
          batterySocPct: 45,
          greenRewardMultiplier: 1.0,
        },
        staking: {
          stakedGridTokens: 50000,
          reputationScore: 96.2,
          totalJobsExecuted: 620,
          slashingEvents: 1,
          proofOfGreenComputeStreak: 45,
        },
      },
      {
        id: 'node-patagonia-geotherm-05',
        name: 'Patagonia Sub-Zero Geothermal Hub',
        ensName: 'gpu-node-05.geothermal-cloud.eth',
        walletAddress: '0x5C80B0Ff0eE5606d203649e943F2459D62d8544e',
        status: 'ACTIVE_COMPUTE',
        location: {
          city: 'Neuquén',
          state: 'Patagonia',
          country: 'Argentina',
          lat: -38.951,
          lng: -68.059,
          regionCode: 'AR-NQ',
        },
        hardware: {
          model: 'NVIDIA H200 SXM (141GB)',
          count: 8,
          totalVramGb: 1128,
          usedVramGb: 846,
          fp16Tflops: 25600,
          pcieBandwidthGbps: 900,
          interconnect: 'NVLink 4.0',
          tdpWattsPerGpu: 700,
        },
        telemetry: {
          gpuUtilizationPct: 78,
          coreClockMhz: 1980,
          powerDrawWatts: 4400,
          maxPowerWatts: 5600,
          temperatureC: 48,
          fanSpeedPct: 42,
          thermalMarginC: 38,
          isThrottling: false,
          latencyMs: 38,
          updatedAt: new Date().toISOString(),
        },
        climate: {
          ambientTempC: 7.2,
          ambientHumidityPct: 42,
          coolingFactorPUE: 1.04,
          coolingEnergyCostFactor: 0.04,
        },
        energy: {
          sourceType: 'GEOTHERMAL',
          energyPartner: 'Copahue Deep Geothermal Direct PPA',
          gridCarbonIntensityGco2PerKwh: 8,
          energySpotPriceMwhUsd: 16.00,
          isCurtailedSurplus: true,
          curtailedSurplusMwh: 190.0,
          batterySocPct: 100,
          greenRewardMultiplier: 3.5,
        },
        staking: {
          stakedGridTokens: 250000,
          reputationScore: 99.8,
          totalJobsExecuted: 3120,
          slashingEvents: 0,
          proofOfGreenComputeStreak: 520,
        },
      },
    ];

    for (const node of initialNodes) {
      this.nodes.set(node.id, node);
    }
  }

  private seedInitialJobs() {
    const job1: WorkloadJob = {
      id: 'job-llama3-70b-lora',
      title: 'Llama-3-70B Climate Domain Adaptation LoRA',
      clientAddress: '0x71C568ba74D3B0112467d544F128e4693E37b3F6',
      category: 'LLM_DISTRIBUTED_TRAINING',
      status: 'PROCESSING',
      targetVramGb: 480,
      estimatedComputeTflops: 14200,
      batchSize: 64,
      precision: 'BF16',
      parallelismStrategy: 'TENSOR_PARALLEL',
      allocatedShards: [
        {
          shardIndex: 0,
          nodeId: 'node-bahia-solar-01',
          nodeName: 'Bahia Solar Hub Cluster',
          vramAllocatedGb: 280,
          workloadPct: 58,
          role: 'Tensor Parallel Rank 0-3 (Attention Head Partition)',
          estimatedPowerWatts: 4200,
          carbonPerBatchGco2: 12.4,
          greenMultiplier: 3.2,
        },
        {
          shardIndex: 1,
          nodeId: 'node-patagonia-geotherm-05',
          nodeName: 'Patagonia Sub-Zero Geothermal Hub',
          vramAllocatedGb: 200,
          workloadPct: 42,
          role: 'Tensor Parallel Rank 4-7 (Feed Forward Partition)',
          estimatedPowerWatts: 2800,
          carbonPerBatchGco2: 4.8,
          greenMultiplier: 3.5,
        },
      ],
      costEscrowUsd: 148.50,
      gridTokenReward: 420.8,
      carbonAvoidedKgCo2: 38.6,
      energySavedPct: 41.2,
      aiOptimizationReasoning: 'Routed heavy MLP layers to Bahia Solar during peak solar irradiance window (890 W/m² curtailment) with sub-cooling to Patagonia Geothermal to minimize both thermal throttling and Scope 2 carbon footprint.',
      merkleProof: '0x8f9c1b4d0928e18374a2b16cf29d01e4a5b6c7d8e9f0123456789abcdef01234',
      txHash: '0x3a48e71c9b20d3f829a4c10e5b72948c901e48f729b821a4f02847c10b48e912',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      progressPct: 68,
    };

    const job2: WorkloadJob = {
      id: 'job-sdxl-batch-render',
      title: 'Bio-Carbon Satellite Imagery Diffusion Batch (50,000 frames)',
      clientAddress: '0x22F46b45b23E9804b4fF40E927b58712C7859c55',
      category: 'DIFFUSION_BATCH',
      status: 'PROCESSING',
      targetVramGb: 288,
      estimatedComputeTflops: 5200,
      batchSize: 512,
      precision: 'FP16',
      parallelismStrategy: 'DATA_PARALLEL',
      allocatedShards: [
        {
          shardIndex: 0,
          nodeId: 'node-ceara-wind-02',
          nodeName: 'Fortaleza Offshore Wind Subnet',
          vramAllocatedGb: 192,
          workloadPct: 65,
          role: 'Latent Diffusion Pipeline Shard A (Frames 1-32500)',
          estimatedPowerWatts: 3800,
          carbonPerBatchGco2: 8.2,
          greenMultiplier: 2.9,
        },
        {
          shardIndex: 1,
          nodeId: 'node-itaipu-hydro-03',
          nodeName: 'Itaipu Direct Hydro Edge',
          vramAllocatedGb: 96,
          workloadPct: 35,
          role: 'Latent Diffusion Pipeline Shard B (Frames 32501-50000)',
          estimatedPowerWatts: 1400,
          carbonPerBatchGco2: 3.1,
          greenMultiplier: 2.5,
        },
      ],
      costEscrowUsd: 64.00,
      gridTokenReward: 195.4,
      carbonAvoidedKgCo2: 19.8,
      energySavedPct: 38.5,
      aiOptimizationReasoning: 'Selected high-bandwidth Fortaleza Wind & Itaipu Hydro nodes to exploit zero-carbon wind gusts and low-cost hydro baseline.',
      merkleProof: '0x12ab34cd56ef7890123456789abcdef0123456789abcdef0123456789abcdef0',
      txHash: '0x9948c21a08b34f7102e5b839218683a48e71c9b20d3f829a4c10e5b72948c901',
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      progressPct: 84,
    };

    this.jobs.set(job1.id, job1);
    this.jobs.set(job2.id, job2);

    this.irecCertificates.push({
      id: 'IREC-2026-BR-08914',
      nodeId: 'node-bahia-solar-01',
      nodeName: 'Bahia Solar Hub Cluster',
      energySource: 'SOLAR',
      megawattHours: 42.8,
      carbonAbatedKg: 1420.5,
      txHash: '0xabc123789fed456a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4',
      verifier: 'ONS & GHG Protocol Protocol Verifier Node',
      issuedAt: new Date(Date.now() - 86400000).toISOString(),
    });
  }

  private startLiveTelemetryTicker() {
    setInterval(() => {
      for (const [id, node] of this.nodes.entries()) {
        if (node.status === 'OFFLINE') continue;

        // Add subtle real-world oscillations
        const deltaTemp = (Math.random() - 0.5) * 1.5;
        const deltaPower = (Math.random() - 0.5) * 80;
        const deltaUtil = (Math.random() - 0.5) * 3;

        let newTemp = Math.max(38, Math.min(84, node.telemetry.temperatureC + deltaTemp));
        let newPower = Math.max(200, Math.min(node.telemetry.maxPowerWatts, node.telemetry.powerDrawWatts + deltaPower));
        let newUtil = Math.max(10, Math.min(99, node.telemetry.gpuUtilizationPct + deltaUtil));

        const isThrottling = newTemp > 82;
        const thermalMargin = Math.max(0, 85 - newTemp);
        const fanSpeed = Math.min(100, Math.max(30, Math.round((newTemp / 85) * 100)));

        // Solar / wind dynamic fluctuation
        let solarIrradiance = node.climate.solarIrradianceWm2;
        if (solarIrradiance !== undefined) {
          solarIrradiance = Math.max(100, Math.min(1100, solarIrradiance + (Math.random() - 0.5) * 20));
        }

        let windSpeed = node.climate.windSpeedMs;
        if (windSpeed !== undefined) {
          windSpeed = Math.max(2, Math.min(25, windSpeed + (Math.random() - 0.5) * 0.8));
        }

        node.telemetry = {
          ...node.telemetry,
          temperatureC: parseFloat(newTemp.toFixed(1)),
          powerDrawWatts: Math.round(newPower),
          gpuUtilizationPct: Math.round(newUtil),
          thermalMarginC: parseFloat(thermalMargin.toFixed(1)),
          fanSpeedPct: fanSpeed,
          isThrottling,
          latencyMs: Math.max(4, Math.round(node.telemetry.latencyMs + (Math.random() - 0.5) * 2)),
          updatedAt: new Date().toISOString(),
        };

        if (solarIrradiance !== undefined) node.climate.solarIrradianceWm2 = Math.round(solarIrradiance);
        if (windSpeed !== undefined) node.climate.windSpeedMs = parseFloat(windSpeed.toFixed(1));
      }

      // Progress active jobs
      for (const [id, job] of this.jobs.entries()) {
        if (job.status === 'PROCESSING') {
          job.progressPct = Math.min(100, job.progressPct + Math.floor(Math.random() * 2 + 1));
          if (job.progressPct >= 100) {
            job.status = 'COMPLETED';
            job.completedAt = new Date().toISOString();
          }
        }
      }
    }, 2500);
  }

  public getAllNodes(): GpuNode[] {
    return Array.from(this.nodes.values());
  }

  public getNodeById(id: string): GpuNode | undefined {
    return this.nodes.get(id);
  }

  public addNode(node: GpuNode): GpuNode {
    this.nodes.set(node.id, node);
    return node;
  }

  public updateNode(id: string, updates: Partial<GpuNode>): GpuNode | undefined {
    const existing = this.nodes.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.nodes.set(id, updated);
    return updated;
  }

  public getAllJobs(): WorkloadJob[] {
    return Array.from(this.jobs.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getJobById(id: string): WorkloadJob | undefined {
    return this.jobs.get(id);
  }

  public addJob(job: WorkloadJob): WorkloadJob {
    this.jobs.set(job.id, job);
    return job;
  }

  public updateJob(id: string, updates: Partial<WorkloadJob>): WorkloadJob | undefined {
    const existing = this.jobs.get(id);
    if (!existing) return undefined;
    const updated = { ...existing, ...updates };
    this.jobs.set(id, updated);
    return updated;
  }

  public getEsgReport(): EsgGHGReport {
    const nodes = this.getAllNodes();
    const totalPowerKw = nodes.reduce((acc, n) => acc + (n.telemetry.powerDrawWatts / 1000), 0);
    const totalEnergyKwh = parseFloat((totalPowerKw * 24 * 30).toFixed(1)); // monthly projection
    
    // Calculate market-based vs location-based emissions
    let totalLocationEmissions = 0;
    let totalMarketEmissions = 0;
    let totalCurtailedUsed = 0;
    let pueSum = 0;

    for (const node of nodes) {
      const nodeEnergyMonthly = (node.telemetry.powerDrawWatts / 1000) * 24 * 30;
      // location based assumes standard regional grid mix (~130 gCO2/kWh)
      totalLocationEmissions += (nodeEnergyMonthly * 130) / 1000;
      // market based uses contracted PPA green intensity
      totalMarketEmissions += (nodeEnergyMonthly * node.energy.gridCarbonIntensityGco2PerKwh) / 1000;
      if (node.energy.isCurtailedSurplus) {
        totalCurtailedUsed += (nodeEnergyMonthly * 0.75);
      }
      pueSum += node.climate.coolingFactorPUE;
    }

    const avoidedEmissions = Math.max(0, totalLocationEmissions - totalMarketEmissions);

    return {
      timestamp: new Date().toISOString(),
      period: 'August 2026 (Live Trailing 30D Window)',
      totalEnergyConsumedKwh: totalEnergyKwh,
      scope2LocationBasedEmissionsKgCo2: parseFloat(totalLocationEmissions.toFixed(1)),
      scope2MarketBasedEmissionsKgCo2: parseFloat(totalMarketEmissions.toFixed(1)),
      avoidedEmissionsKgCo2: parseFloat(avoidedEmissions.toFixed(1)),
      curtailedCleanEnergyUtilizedKwh: parseFloat(totalCurtailedUsed.toFixed(1)),
      averagePUE: parseFloat((pueSum / nodes.length).toFixed(3)),
      averageCUE: 0.018, // Carbon Usage Effectiveness
      renewableEnergyRatioPct: 88.5,
      mintedIrecCertificates: this.irecCertificates,
    };
  }

  public mintIrecCertificate(nodeId: string, mwh: number, carbonKg: number): EsgGHGReport['mintedIrecCertificates'][0] {
    const node = this.nodes.get(nodeId);
    const cert = {
      id: `IREC-2026-BR-${Math.floor(10000 + Math.random() * 90000)}`,
      nodeId,
      nodeName: node?.name || 'Decentralized GPU Node',
      energySource: node?.energy.sourceType || 'SOLAR',
      megawattHours: parseFloat(mwh.toFixed(2)),
      carbonAbatedKg: parseFloat(carbonKg.toFixed(1)),
      txHash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      verifier: 'ONS & Clean Energy Smart Contract Oracle',
      issuedAt: new Date().toISOString(),
    };
    this.irecCertificates.unshift(cert);
    return cert;
  }
}

export const globalNodeStore = new NodeStore();
