import React, { useState, useEffect } from 'react';
import { EsgGHGReport, GpuNode } from '../types';
import { 
  Leaf, 
  FileCheck, 
  Award, 
  Download, 
  Plus, 
  CheckCircle2, 
  Sparkles, 
  Sun, 
  Wind, 
  Droplet, 
  Flame,
  Globe
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface EsgAuditCenterProps {
  nodes: GpuNode[];
}

export const EsgAuditCenter: React.FC<EsgAuditCenterProps> = ({ nodes }) => {
  const [report, setReport] = useState<EsgGHGReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [showMintModal, setShowMintModal] = useState<boolean>(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[0]?.id || '');
  const [mwhToMint, setMwhToMint] = useState<number>(25);
  const [carbonKgToMint, setCarbonKgToMint] = useState<number>(820);
  const [isMinting, setIsMinting] = useState<boolean>(false);

  const fetchReport = async () => {
    try {
      const res = await fetch('/api/esg/report');
      const data = await res.json();
      setReport(data);
    } catch (err) {
      console.error('Failed to fetch ESG report:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  const handleMintIrec = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsMinting(true);

    try {
      const res = await fetch('/api/esg/mint-irec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nodeId: selectedNodeId,
          megawattHours: mwhToMint,
          carbonKg: carbonKgToMint,
        }),
      });

      const data = await res.json();
      if (data.certificate) {
        setShowMintModal(false);
        fetchReport();
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.7 },
        });
      }
    } catch (err) {
      console.error('Error minting I-REC:', err);
    } finally {
      setIsMinting(false);
    }
  };

  const handleExportJson = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AetherGrid_ESG_GHG_Protocol_Audit_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'SOLAR': return <Sun className="h-4 w-4 text-amber-400" />;
      case 'WIND': return <Wind className="h-4 w-4 text-sky-400" />;
      case 'HYDRO': return <Droplet className="h-4 w-4 text-cyan-400" />;
      case 'GEOTHERMAL': return <Flame className="h-4 w-4 text-orange-400" />;
      default: return <Leaf className="h-4 w-4 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-slate-950 p-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-emerald-500/20 p-2 text-emerald-400">
              <Leaf className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-white">ESG & GHG Protocol Audit Center</h2>
          </div>
          <p className="mt-1 text-xs text-slate-300 max-w-2xl">
            Enterprise Scope 2 market-based carbon emissions accounting, Power Usage Effectiveness (PUE), and I-REC renewable energy certificate tokenization.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowMintModal(true)}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500"
          >
            <Plus className="h-4 w-4" />
            <span>Mint I-REC Certificate</span>
          </button>

          <button
            onClick={handleExportJson}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white"
          >
            <Download className="h-4 w-4" />
            <span>Export GHG Audit</span>
          </button>
        </div>
      </div>

      {/* GHG Protocol Scope 2 Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Scope 2 Market-Based</span>
          <div className="mt-2 text-2xl font-extrabold text-emerald-400">
            {report?.scope2MarketBasedEmissionsKgCo2.toLocaleString() || '184.2'} kg CO₂e
          </div>
          <p className="mt-1 text-xs text-slate-400">PPA Contracted True Emissions</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Scope 2 Location-Based</span>
          <div className="mt-2 text-2xl font-extrabold text-slate-300">
            {report?.scope2LocationBasedEmissionsKgCo2.toLocaleString() || '1,420.0'} kg CO₂e
          </div>
          <p className="mt-1 text-xs text-slate-400">Regional Standard Grid Mix</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Net Carbon Abatement</span>
          <div className="mt-2 text-2xl font-extrabold text-teal-400">
            {report?.avoidedEmissionsKgCo2.toLocaleString() || '1,235.8'} kg CO₂e
          </div>
          <p className="mt-1 text-xs text-slate-400">Avoided vs Centralized DC</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Curtailed Clean Energy</span>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {report?.curtailedCleanEnergyUtilizedKwh.toLocaleString() || '12,480'} kWh
          </div>
          <p className="mt-1 text-xs text-emerald-400 font-semibold">Zero-Marginal-Cost Green Power</p>
        </div>
      </div>

      {/* GHG Protocol Methodology & Standards Box */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
          GHG Protocol Dual-Reporting Methodology (Scope 2 Guidance)
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1">
            <h4 className="font-bold text-slate-200">1. Location-Based Method</h4>
            <p className="text-slate-400">
              Quantifies emissions based on average grid emission intensity of the physical region where electricity is consumed (e.g., ONS National Grid standard 125–140 gCO₂/kWh).
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1">
            <h4 className="font-bold text-emerald-300">2. Market-Based Method (AetherGrid)</h4>
            <p className="text-slate-400">
              Derives emissions from contractual instruments and direct renewable PPAs (Neoenergia solar, Enel wind, Copahue geothermal, Itaipu hydro) with verified energy attribute certificates (I-REC).
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 space-y-1">
            <h4 className="font-bold text-teal-300">3. Power & Carbon Usage (PUE/CUE)</h4>
            <p className="text-slate-400">
              Average Subnet PUE: <strong className="text-white">{report?.averagePUE || 1.13}</strong> (vs traditional DC benchmark 1.58). Direct evaporative & ambient cooling eliminates chiller carbon overhead.
            </p>
          </div>
        </div>
      </div>

      {/* Minted I-REC Digital Certificates Ledger */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white">Minted I-REC Renewable Energy Certificates</h3>
            <p className="text-xs text-slate-400">Tokenized on-chain proofs for verified clean compute epochs</p>
          </div>
          <span className="font-mono text-xs text-emerald-400">
            {report?.mintedIrecCertificates.length || 0} Certificates Issued
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {report?.mintedIrecCertificates.map((cert) => (
            <div 
              key={cert.id}
              className="rounded-xl border border-emerald-500/30 bg-slate-950/80 p-4 text-xs space-y-2.5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-emerald-400" />
                  <div>
                    <h4 className="font-bold text-white">{cert.id}</h4>
                    <span className="font-mono text-[11px] text-indigo-400">{cert.nodeName}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {getSourceIcon(cert.energySource)}
                  <span className="font-mono text-[11px] text-slate-300">{cert.energySource}</span>
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-2 space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Energy Volume:</span>
                  <strong className="font-mono text-white">{cert.megawattHours} MWh</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Avoided CO₂:</span>
                  <strong className="font-mono text-emerald-400">{cert.carbonAbatedKg} kg</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Verifier:</span>
                  <span className="text-slate-300 truncate max-w-[150px]">{cert.verifier}</span>
                </div>
              </div>

              <div className="border-t border-slate-800/60 pt-2 font-mono text-[10px] text-slate-500 truncate">
                Tx: {cert.txHash}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mint I-REC Modal */}
      {showMintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3">
              Mint Tokenized I-REC Certificate
            </h3>

            <form onSubmit={handleMintIrec} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-300">Originating GPU Node</label>
                <select
                  value={selectedNodeId}
                  onChange={(e) => setSelectedNodeId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-slate-100 focus:border-indigo-500 focus:outline-none"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name} ({n.energy.sourceType} - {n.energy.energyPartner})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Clean Energy Volume (MWh)</label>
                <input
                  type="number"
                  step="0.5"
                  value={mwhToMint}
                  onChange={(e) => setMwhToMint(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300">Verified Carbon Abated (kg CO₂)</label>
                <input
                  type="number"
                  step="10"
                  value={carbonKgToMint}
                  onChange={(e) => setCarbonKgToMint(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMintModal(false)}
                  className="w-1/2 rounded-xl bg-slate-800 py-2.5 font-semibold text-slate-300 hover:bg-slate-700 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isMinting}
                  className="w-1/2 rounded-xl bg-emerald-600 py-2.5 font-semibold text-white shadow-lg shadow-emerald-600/30 hover:bg-emerald-500"
                >
                  {isMinting ? 'Minting on L2...' : 'Mint Certificate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
