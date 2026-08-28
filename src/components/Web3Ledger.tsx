import React, { useState } from 'react';
import { Web3ContractState, WorkloadJob } from '../types';
import { 
  ShieldCheck, 
  Coins, 
  Layers, 
  ExternalLink, 
  Copy, 
  Check, 
  Lock, 
  CheckCircle2, 
  FileCode, 
  Calculator,
  Flame,
  Leaf
} from 'lucide-react';

interface Web3LedgerProps {
  contractState: Web3ContractState | null;
  jobs: WorkloadJob[];
}

export const Web3Ledger: React.FC<Web3LedgerProps> = ({
  contractState,
  jobs,
}) => {
  const [calcStake, setCalcStake] = useState<number>(100000);
  const [calcTier, setCalcTier] = useState<string>('H100');
  const [calcGreenMultiplier, setCalcGreenMultiplier] = useState<number>(3.2);

  // Contracts
  const contractsList = [
    {
      name: 'GPURegistry.sol',
      address: contractState?.contracts.registry || '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D',
      purpose: 'Node registration, zk-hardware attestation, stake bonding & slashing rules.',
      status: 'AUDITED & ACTIVE',
    },
    {
      name: 'WorkloadEscrow.sol',
      address: contractState?.contracts.escrow || '0x9c41793282b487A246CeDea64860D4e27fA3e70E',
      purpose: 'Client pay-as-you-go escrow, milestone micro-releases, SLA timeout refunding.',
      status: 'AUDITED & ACTIVE',
    },
    {
      name: 'ProofOfGreenCompute.sol',
      address: contractState?.contracts.proofOfGreenCompute || '0x3f18C7486e9f2910B96a6039572B285149Fa0581',
      purpose: 'Merkle root verification of telemetry & climate data; mints green yield multipliers.',
      status: 'AUDITED & ACTIVE',
    },
    {
      name: 'ONSGridOracle.sol',
      address: contractState?.contracts.onsGridOracle || '0x5d928A64972E9D8436B093b16A9d980F2A9b8214',
      purpose: 'Cryptographic feed bridge for ONS & renewable energy dispatch surplus signals.',
      status: 'ORACLE SYNCED',
    },
    {
      name: 'CarbonCreditMinter.sol',
      address: contractState?.contracts.carbonCreditMinter || '0x8144Eb3c6B321f8323a76FeA5A2B5E28564D7029',
      purpose: 'Issues ERC-1155 / I-REC digital certificates for verified avoided emissions.',
      status: 'AUDITED & ACTIVE',
    },
  ];

  // APY Staking Calculation
  const baseApy = 14.5;
  const effectiveApy = parseFloat((baseApy * (calcGreenMultiplier / 2)).toFixed(1));
  const estimatedMonthlyGrid = Math.round((calcStake * (effectiveApy / 100)) / 12);
  const estimatedMonthlyUsd = Math.round(estimatedMonthlyGrid * (contractState?.gridTokenPriceUsd || 4.38));

  return (
    <div className="space-y-6 pb-12">
      {/* Overview & Token Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total $GRID Staked</span>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {contractState ? contractState.totalGridStaked.toLocaleString() : '660,000'} $GRID
          </div>
          <p className="mt-1 text-xs text-indigo-400 font-mono">
            ~${Math.round((contractState?.totalGridStaked || 660000) * (contractState?.gridTokenPriceUsd || 4.38)).toLocaleString()} USD TVL
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">$GRID Spot Price</span>
          <div className="mt-2 text-2xl font-extrabold text-emerald-400">
            ${contractState?.gridTokenPriceUsd || 4.38}
          </div>
          <p className="mt-1 text-xs text-slate-400">Subnet Gas & Compute Utility</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Layer 2 Block Height</span>
          <div className="mt-2 font-mono text-2xl font-extrabold text-white">
            #{contractState ? contractState.blockHeight.toLocaleString() : '4,819,204'}
          </div>
          <p className="mt-1 text-xs text-slate-400">3.0s Block Time • PoGC Verified</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">$CARB Offset Token</span>
          <div className="mt-2 text-2xl font-extrabold text-teal-400">
            ${contractState?.carbTokenPriceUsd || 19.50} / ton
          </div>
          <p className="mt-1 text-xs text-slate-400">Backed by I-REC Energy Credits</p>
        </div>
      </div>

      {/* Smart Contracts Registry & Staking Calculator Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Deployed Smart Contracts (7 Cols) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-7">
          <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
            On-Chain Smart Contract Deployments (AetherGrid L2)
          </h3>

          <div className="mt-4 space-y-3">
            {contractsList.map((c, idx) => (
              <div key={idx} className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCode className="h-4 w-4 text-indigo-400" />
                    <strong className="text-white text-sm">{c.name}</strong>
                  </div>
                  <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
                    {c.status}
                  </span>
                </div>

                <div className="mt-1.5 font-mono text-slate-400 truncate">
                  Address: <span className="text-indigo-300">{c.address}</span>
                </div>
                <p className="mt-1 text-slate-400">{c.purpose}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: PoGC Staking & Green APY Calculator (5 Cols) */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Calculator className="h-4 w-4 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">PoGC Green Staking Yield Calculator</h3>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-300">Staked $GRID Deposit</label>
                <input
                  type="number"
                  min="5000"
                  step="5000"
                  value={calcStake}
                  onChange={(e) => setCalcStake(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300">GPU Hardware Cluster</label>
                <select
                  value={calcTier}
                  onChange={(e) => setCalcTier(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="H100">8x NVIDIA H100 SXM5 (Tier 1 AI)</option>
                  <option value="H200">8x NVIDIA H200 SXM (Tier 1+ Large LLM)</option>
                  <option value="A100">8x NVIDIA A100 (Tier 2 Inference)</option>
                  <option value="4090">16x RTX 4090 (Tier 3 Rendering)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Renewable Energy Multiplier (PoGC)</label>
                <select
                  value={calcGreenMultiplier}
                  onChange={(e) => setCalcGreenMultiplier(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                >
                  <option value={3.5}>3.5x Multiplier - Geothermal / 100% Curtailed</option>
                  <option value={3.2}>3.2x Multiplier - Solar PPA with ONS Surplus</option>
                  <option value={2.9}>2.9x Multiplier - Offshore Wind PPA</option>
                  <option value={2.5}>2.5x Multiplier - Hydro Direct Link</option>
                  <option value={1.0}>1.0x Multiplier - Mixed Grid (Standard)</option>
                </select>
              </div>
            </div>

            {/* Results Box */}
            <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Effective Staking APY:</span>
                <strong className="font-mono text-emerald-400 text-sm">{effectiveApy}% APY</strong>
              </div>
              <div className="mt-2 flex justify-between text-xs text-slate-300">
                <span>Est. Monthly Reward:</span>
                <strong className="font-mono text-white">+{estimatedMonthlyGrid} $GRID (~${estimatedMonthlyUsd})</strong>
              </div>
              <p className="mt-2 text-[11px] text-emerald-300/80">
                Reward emitted block-by-block based on verifiable Proof-of-Green-Compute Merkle submissions.
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3 text-[11px] font-mono text-slate-400 flex items-center gap-2">
            <Lock className="h-4 w-4 text-amber-400 shrink-0" />
            <span>SLA Slashing Protection: Staked bonds automatically slashed if node suffers sustained thermal throttle &gt;85°C.</span>
          </div>
        </div>
      </div>

      {/* Live Blockchain Transactions & Proofs Explorer */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
          Verifiable Execution & Merkle Root Ledger
        </h3>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="pb-2">Tx Hash</th>
                <th className="pb-2">Workload Job</th>
                <th className="pb-2">Merkle Proof Root</th>
                <th className="pb-2">Escrow Value</th>
                <th className="pb-2">Avoided CO₂</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-slate-800/30">
                  <td className="py-2.5 text-indigo-400 font-bold truncate max-w-[120px]">{job.txHash}</td>
                  <td className="py-2.5 font-sans font-medium text-white max-w-[200px] truncate">{job.title}</td>
                  <td className="py-2.5 text-slate-400 truncate max-w-[160px]">{job.merkleProof}</td>
                  <td className="py-2.5 text-slate-200">${job.costEscrowUsd}</td>
                  <td className="py-2.5 text-emerald-400">{job.carbonAvoidedKgCo2} kg</td>
                  <td className="py-2.5">
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                      CONFIRMED
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
