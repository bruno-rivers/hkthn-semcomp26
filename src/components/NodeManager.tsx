import React, { useState } from 'react';
import { GpuNode, GpuModel, EnergySourceType } from '../types';
import { 
  Server, 
  Plus, 
  Play, 
  AlertOctagon, 
  ShieldAlert, 
  Sun, 
  Wind, 
  Droplet, 
  Flame, 
  Zap, 
  Cpu, 
  Check, 
  X,
  Radio
} from 'lucide-react';

interface NodeManagerProps {
  nodes: GpuNode[];
  onAddNode: (node: GpuNode) => void;
  onBenchmarkNode: (nodeId: string) => void;
  onSlashNode: (nodeId: string, reason: string) => void;
}

export const NodeManager: React.FC<NodeManagerProps> = ({
  nodes,
  onAddNode,
  onBenchmarkNode,
  onSlashNode,
}) => {
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [selectedNode, setSelectedNode] = useState<GpuNode | null>(nodes[0] || null);

  // Form State
  const [name, setName] = useState('Recife Coastal Edge Cluster');
  const [ensName, setEnsName] = useState('gpu-node-06.recife-edge.eth');
  const [model, setModel] = useState<GpuModel>('NVIDIA H100 SXM5 (80GB)');
  const [gpuCount, setGpuCount] = useState<number>(8);
  const [energySource, setEnergySource] = useState<EnergySourceType>('WIND');
  const [energyPartner, setEnergyPartner] = useState('Engie Brasil Offshore Wind PPA');
  const [city, setCity] = useState('Recife');
  const [state, setState] = useState('Pernambuco');
  const [stakedTokens, setStakedTokens] = useState<number>(50000);

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'SOLAR': return <Sun className="h-4 w-4 text-amber-400" />;
      case 'WIND': return <Wind className="h-4 w-4 text-sky-400" />;
      case 'HYDRO': return <Droplet className="h-4 w-4 text-cyan-400" />;
      case 'GEOTHERMAL': return <Flame className="h-4 w-4 text-orange-400" />;
      default: return <Zap className="h-4 w-4 text-slate-400" />;
    }
  };

  const handleRegisterNode = (e: React.FormEvent) => {
    e.preventDefault();

    const totalVram = model.includes('141GB') ? 141 * gpuCount : model.includes('80GB') ? 80 * gpuCount : model.includes('48GB') ? 48 * gpuCount : 24 * gpuCount;
    const tflops = model.includes('H200') ? 25600 : model.includes('H100') ? 15832 : model.includes('A100') ? 4976 : 5280;

    const newNode: GpuNode = {
      id: `node-${Date.now().toString(36)}`,
      name,
      ensName,
      walletAddress: '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
      status: 'ONLINE',
      location: {
        city,
        state,
        country: 'Brazil',
        lat: -8.047,
        lng: -34.877,
        regionCode: 'BR-PE',
      },
      hardware: {
        model,
        count: gpuCount,
        totalVramGb: totalVram,
        usedVramGb: 0,
        fp16Tflops: tflops,
        pcieBandwidthGbps: 900,
        interconnect: 'NVLink 4.0',
        tdpWattsPerGpu: 700,
      },
      telemetry: {
        gpuUtilizationPct: 15,
        coreClockMhz: 1980,
        powerDrawWatts: 420,
        maxPowerWatts: 700 * gpuCount,
        temperatureC: 46,
        fanSpeedPct: 40,
        thermalMarginC: 39,
        isThrottling: false,
        latencyMs: 12,
        updatedAt: new Date().toISOString(),
      },
      climate: {
        ambientTempC: 28.0,
        ambientHumidityPct: 62,
        windSpeedMs: 11.2,
        coolingFactorPUE: 1.10,
        coolingEnergyCostFactor: 0.10,
      },
      energy: {
        sourceType: energySource,
        energyPartner,
        gridCarbonIntensityGco2PerKwh: energySource === 'WIND' ? 19 : energySource === 'SOLAR' ? 22 : 14,
        energySpotPriceMwhUsd: 19.50,
        isCurtailedSurplus: true,
        curtailedSurplusMwh: 95.0,
        batterySocPct: 90,
        greenRewardMultiplier: 3.0,
      },
      staking: {
        stakedGridTokens: stakedTokens,
        reputationScore: 100,
        totalJobsExecuted: 0,
        slashingEvents: 0,
        proofOfGreenComputeStreak: 1,
      },
    };

    onAddNode(newNode);
    setShowAddModal(false);
    setSelectedNode(newNode);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Controls Bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Closed Subnet Node Inventory</h2>
          <p className="text-xs text-slate-400">
            Hardware telemetry, green energy certificates, staking bonds, and SLA health
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 transition-all hover:bg-indigo-500 hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" />
          <span>Register New GPU Node</span>
        </button>
      </div>

      {/* Node Table & Inspector Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Interactive Node List (7 Cols) */}
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 lg:col-span-7">
          <div className="border-b border-slate-800 p-4">
            <h3 className="text-sm font-bold text-white">Subnet GPU Clusters ({nodes.length})</h3>
          </div>

          <div className="divide-y divide-slate-800/80">
            {nodes.map((node) => {
              const isSelected = selectedNode?.id === node.id;
              return (
                <div
                  key={node.id}
                  onClick={() => setSelectedNode(node)}
                  className={`cursor-pointer p-4 transition-colors ${
                    isSelected ? 'bg-indigo-950/40 border-l-4 border-indigo-500' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800">
                        {getSourceIcon(node.energy.sourceType)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-white">{node.name}</h4>
                          <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                            {node.hardware.count}x {node.hardware.model.split(' ')[1]}
                          </span>
                        </div>
                        <span className="font-mono text-xs text-indigo-400">{node.ensName}</span>
                      </div>
                    </div>

                    <div className="text-right font-mono">
                      <span className="text-xs font-bold text-emerald-400">{node.energy.greenRewardMultiplier}x Multiplier</span>
                      <div className="text-[10px] text-slate-400">{node.location.city}, {node.location.regionCode}</div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-slate-950/60 p-1.5">
                      <span className="text-[10px] text-slate-400">Util</span>
                      <div className="font-mono font-semibold text-slate-200">{node.telemetry.gpuUtilizationPct}%</div>
                    </div>
                    <div className="rounded-lg bg-slate-950/60 p-1.5">
                      <span className="text-[10px] text-slate-400">Temp</span>
                      <div className={`font-mono font-semibold ${node.telemetry.temperatureC > 75 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {node.telemetry.temperatureC}°C
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-950/60 p-1.5">
                      <span className="text-[10px] text-slate-400">VRAM</span>
                      <div className="font-mono font-semibold text-slate-200">{node.hardware.usedVramGb}/{node.hardware.totalVramGb}G</div>
                    </div>
                    <div className="rounded-lg bg-slate-950/60 p-1.5">
                      <span className="text-[10px] text-slate-400">Carbon</span>
                      <div className="font-mono font-semibold text-teal-400">{node.energy.gridCarbonIntensityGco2PerKwh}g</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Node Inspector & Operations (5 Cols) */}
        {selectedNode && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white">Node Inspector</h3>
                <span className="font-mono text-xs text-indigo-400">{selectedNode.ensName}</span>
              </div>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                {selectedNode.status}
              </span>
            </div>

            {/* Hardware & Interconnect */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2 text-xs">
              <h4 className="font-bold text-slate-200">Hardware & Bus Topologies</h4>
              <div className="grid grid-cols-2 gap-2 text-slate-300">
                <div>Model: <strong className="text-white">{selectedNode.hardware.model}</strong></div>
                <div>Count: <strong className="text-white">{selectedNode.hardware.count} GPUs</strong></div>
                <div>VRAM: <strong className="text-white">{selectedNode.hardware.totalVramGb} GB</strong></div>
                <div>Interconnect: <strong className="text-indigo-400">{selectedNode.hardware.interconnect}</strong></div>
                <div>Compute: <strong className="text-white">{selectedNode.hardware.fp16Tflops.toLocaleString()} TFLOPS</strong></div>
                <div>PCIe Bandwidth: <strong className="text-white">{selectedNode.hardware.pcieBandwidthGbps} GB/s</strong></div>
              </div>
            </div>

            {/* Climate & Thermal Metrics */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2 text-xs">
              <h4 className="font-bold text-slate-200">Climate & Cooling PUE</h4>
              <div className="grid grid-cols-2 gap-2 text-slate-300">
                <div>Ambient Temp: <strong className="text-white">{selectedNode.climate.ambientTempC}°C</strong></div>
                <div>Humidity: <strong className="text-white">{selectedNode.climate.ambientHumidityPct}%</strong></div>
                <div>Cooling Factor: <strong className="text-teal-400">{selectedNode.climate.coolingFactorPUE} PUE</strong></div>
                <div>Thermal Margin: <strong className="text-emerald-400">{selectedNode.telemetry.thermalMarginC}°C</strong></div>
              </div>
            </div>

            {/* Renewable Energy & Staking */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2 text-xs">
              <h4 className="font-bold text-slate-200">Green Power PPA & Staking Bond</h4>
              <div className="space-y-1 text-slate-300">
                <div>Partner: <strong className="text-emerald-400">{selectedNode.energy.energyPartner}</strong></div>
                <div>Grid Carbon Factor: <strong className="text-white">{selectedNode.energy.gridCarbonIntensityGco2PerKwh} gCO₂/kWh</strong></div>
                <div>Staked $GRID: <strong className="text-indigo-400">{selectedNode.staking.stakedGridTokens.toLocaleString()} $GRID</strong></div>
                <div>Reputation Score: <strong className="text-emerald-400">{selectedNode.staking.reputationScore}/100</strong></div>
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => onBenchmarkNode(selectedNode.id)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Run Stress Test</span>
              </button>

              <button
                onClick={() => onSlashNode(selectedNode.id, 'Simulated thermal throttling SLA violation')}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-red-950/20 py-2.5 text-xs font-semibold text-red-400 hover:bg-red-900/40"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Simulate Slashing</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Register Node Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">Register GPU Node on Subnet</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterNode} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-300">Cluster Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300">ENS Subdomain</label>
                <input
                  type="text"
                  value={ensName}
                  onChange={(e) => setEnsName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300">GPU Hardware Model</label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value as GpuModel)}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="NVIDIA H100 SXM5 (80GB)">NVIDIA H100 SXM5 (80GB)</option>
                    <option value="NVIDIA H200 SXM (141GB)">NVIDIA H200 SXM (141GB)</option>
                    <option value="NVIDIA A100 Tensor Core (80GB)">NVIDIA A100 (80GB)</option>
                    <option value="NVIDIA RTX 4090 (24GB)">NVIDIA RTX 4090 (24GB)</option>
                    <option value="NVIDIA L40S (48GB)">NVIDIA L40S (48GB)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300">GPU Count</label>
                  <input
                    type="number"
                    min="1"
                    max="64"
                    value={gpuCount}
                    onChange={(e) => setGpuCount(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300">Energy Source</label>
                  <select
                    value={energySource}
                    onChange={(e) => setEnergySource(e.target.value as EnergySourceType)}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="SOLAR">Solar PPA</option>
                    <option value="WIND">Wind PPA</option>
                    <option value="HYDRO">Hydroelectric Direct</option>
                    <option value="GEOTHERMAL">Geothermal</option>
                    <option value="MIXED_GRID">Mixed Grid</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300">Staked $GRID Deposit</label>
                  <input
                    type="number"
                    min="10000"
                    step="5000"
                    value={stakedTokens}
                    onChange={(e) => setStakedTokens(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Energy Partner / Contract</label>
                <input
                  type="text"
                  value={energyPartner}
                  onChange={(e) => setEnergyPartner(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition-all hover:bg-indigo-500"
                >
                  Generate zk-Hardware Attestation & Connect Node
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
