"""
High-Performance Python HTTP & JSON-RPC 2.0 Server
Serves RESTful APIs, JSON-RPC 2.0 endpoints, and an Interactive API Explorer on port 3000.
"""

from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import urllib.parse
import threading
import time
import socketserver
from typing import Dict, Any, Optional

from .models import NodeType, WorkloadCategory, WorkloadParallelism
from .p2p import P2PGossipNetwork
from .gpu_manager import GpuClusterManager
from .datacenter import DataCenterManager
from .smart_grid import SmartGridOracle
from .consensus import GreenConsensusLedger
from .orchestrator import AiWorkloadOrchestrator
from .rpc_handler import JsonRpcHandler
from .docs import get_html_docs


class DataHiveBackend:
    """Core Singleton Instance of the Data.Hive Decentralized Backend."""
    def __init__(self):
        self.p2p = P2PGossipNetwork()
        self.gpu_mgr = GpuClusterManager()
        self.dc_mgr = DataCenterManager()
        self.grid_oracle = SmartGridOracle()
        self.consensus = GreenConsensusLedger()
        self.orchestrator = AiWorkloadOrchestrator(
            gpu_manager=self.gpu_mgr,
            datacenter_manager=self.dc_mgr,
            grid_oracle=self.grid_oracle
        )
        self.rpc_handler = JsonRpcHandler(
            p2p=self.p2p,
            gpu_mgr=self.gpu_mgr,
            dc_mgr=self.dc_mgr,
            grid_oracle=self.grid_oracle,
            consensus=self.consensus,
            orchestrator=self.orchestrator
        )

        # Background telemetry tick thread
        self._running = True
        self._telemetry_thread = threading.Thread(target=self._background_telemetry_loop, daemon=True)
        self._telemetry_thread.start()

    def _background_telemetry_loop(self):
        while self._running:
            try:
                self.gpu_mgr.update_telemetry_tick()
                self.grid_oracle.update_telemetry_tick()
            except Exception as e:
                print(f"[Telemetry Loop Error] {e}")
            time.sleep(3.0)


# Global backend instance
BACKEND = DataHiveBackend()


def get_html_dashboard() -> str:
    """Returns the Interactive Developer Dashboard & API Explorer HTML in Brazilian Portuguese."""
    return """<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Data.Hive — Sub-rede Descentralizada Python</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; background-color: #0b0f19; color: #e2e8f0; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  </style>
</head>
<body class="min-h-screen p-4 md:p-8">
  <div class="max-w-7xl mx-auto space-y-6">
    <!-- Header -->
    <header class="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 gap-4">
      <div>
        <div class="flex items-center gap-3">
          <div class="w-4 h-4 rounded-full bg-emerald-500 animate-pulse"></div>
          <h1 class="text-2xl font-bold tracking-tight text-white">Rede Descentralizada Data.Hive</h1>
        </div>
        <p class="text-sm text-slate-400 mt-1">Orquestrador de Telemetria de Sub-rede de GPUs &amp; Rede Elétrica Inteligente Multi-Datacenter</p>
      </div>
      <div class="flex items-center gap-3">
        <a href="/docs" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow transition">
          <span>📚</span> Documentação &amp; Especificações
        </a>
        <span class="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium bg-emerald-950 text-emerald-300 border border-emerald-800">
          ID da Cadeia: 20268
        </span>
        <span class="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-medium bg-cyan-950 text-cyan-300 border border-cyan-800">
          Daemon Python 3.10
        </span>
      </div>
    </header>

    <!-- Overview Stats Grid -->
    <div id="stats-grid" class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="bg-slate-900 border border-slate-800 rounded-lg p-4">
        <div class="text-xs text-slate-400 uppercase tracking-wider">VRAM Total de GPU</div>
        <div id="stat-vram" class="text-2xl font-bold text-white mt-1">Carregando...</div>
        <div class="text-xs text-emerald-400 mt-1">Em 5 Data Centers Tier III/IV</div>
      </div>
      <div class="bg-slate-900 border border-slate-800 rounded-lg p-4">
        <div class="text-xs text-slate-400 uppercase tracking-wider">Excedente Renovável</div>
        <div id="stat-curtailed" class="text-2xl font-bold text-emerald-400 mt-1">Carregando...</div>
        <div class="text-xs text-slate-400 mt-1">Solar e Eólica (ONS &amp; CAISO)</div>
      </div>
      <div class="bg-slate-900 border border-slate-800 rounded-lg p-4">
        <div class="text-xs text-slate-400 uppercase tracking-wider">Altura do Bloco</div>
        <div id="stat-block" class="text-2xl font-bold text-cyan-400 mt-1">Carregando...</div>
        <div class="text-xs text-slate-400 mt-1">Consenso PoGC Verde</div>
      </div>
      <div class="bg-slate-900 border border-slate-800 rounded-lg p-4">
        <div class="text-xs text-slate-400 uppercase tracking-wider">Carbono Evitado</div>
        <div id="stat-carbon" class="text-2xl font-bold text-teal-400 mt-1">Carregando...</div>
        <div class="text-xs text-slate-400 mt-1">Certificados I-REC Emitidos</div>
      </div>
    </div>

    <!-- Main Content Tabs / Interactive API Explorer -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Left Column: Live Nodes & Grid -->
      <div class="lg:col-span-2 space-y-6">
        <!-- GPU Nodes Card -->
        <div class="bg-slate-900 border border-slate-800 rounded-lg p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-base font-semibold text-white">Nós de GPU Distribuídos &amp; Instalações</h2>
            <button onclick="refreshNodes()" class="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1 rounded border border-slate-700 transition">
              Atualizar Telemetria
            </button>
          </div>
          <div id="nodes-list" class="space-y-3">
            <div class="text-sm text-slate-500">Carregando nós de GPU...</div>
          </div>
        </div>

        <!-- Smart Grid Oracles -->
        <div class="bg-slate-900 border border-slate-800 rounded-lg p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-base font-semibold text-white">Oráculos da Rede Elétrica &amp; Curtailment</h2>
            <button onclick="triggerCurtailment()" class="text-xs bg-emerald-700 hover:bg-emerald-600 text-white font-medium px-3 py-1 rounded transition">
              ⚡ Acionar Surto de Curtailment Solar (+2.5 GW)
            </button>
          </div>
          <div id="grid-list" class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div class="text-sm text-slate-500">Carregando oráculos de energia...</div>
          </div>
        </div>

        <!-- Distributed AI Workloads -->
        <div class="bg-slate-900 border border-slate-800 rounded-lg p-5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-base font-semibold text-white">Cargas de Trabalho de IA Fragmentadas</h2>
            <button onclick="dispatchQuickJob()" class="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-3 py-1 rounded transition">
              + Despachar Tarefa de IA (160GB)
            </button>
          </div>
          <div id="jobs-list" class="space-y-3">
            <div class="text-sm text-slate-500">Carregando tarefas ativas...</div>
          </div>
        </div>
      </div>

      <!-- Right Column: Interactive JSON-RPC 2.0 Console -->
      <div class="space-y-6">
        <div class="bg-slate-900 border border-slate-800 rounded-lg p-5">
          <h2 class="text-base font-semibold text-white mb-2">Console Interativo JSON-RPC 2.0</h2>
          <p class="text-xs text-slate-400 mb-4">Execute chamadas RPC de telemetria e Web3 em tempo real diretamente contra o daemon Python:</p>
          
          <div class="space-y-3">
            <div>
              <label class="block text-xs font-medium text-slate-300 mb-1">Predefinição de Chamada RPC</label>
              <select id="rpc-select" onchange="loadPreset()" class="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200">
                <option value="network_getOverview">network_getOverview (Visão Geral da Rede)</option>
                <option value="p2p_getPeers">p2p_getPeers (Pares P2P Conectados)</option>
                <option value="datacenter_list">datacenter_list (Instalações de Data Center)</option>
                <option value="gpu_listNodes">gpu_listNodes (Nós de GPU e Hardware)</option>
                <option value="grid_listZones">grid_listZones (Zonas da Rede Elétrica)</option>
                <option value="workload_listJobs">workload_listJobs (Tarefas de IA Ativas)</option>
                <option value="consensus_getLatestBlock">consensus_getLatestBlock (Último Bloco PoGC)</option>
                <option value="consensus_listCertificates">consensus_listCertificates (Certificados I-REC)</option>
                <option value="workload_planShard">workload_planShard (Planejar Fragmentos 160GB)</option>
              </select>
            </div>

            <div>
              <label class="block text-xs font-medium text-slate-300 mb-1">Payload da Requisição JSON-RPC</label>
              <textarea id="rpc-request" rows="7" class="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-emerald-400 mono focus:outline-none focus:border-emerald-600"></textarea>
            </div>

            <button onclick="executeRpc()" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 rounded text-xs transition">
              Executar Método RPC
            </button>

            <div>
              <label class="block text-xs font-medium text-slate-300 mb-1">Resposta do JSON-RPC</label>
              <pre id="rpc-response" class="w-full bg-slate-950 border border-slate-800 rounded p-3 text-xs text-cyan-300 mono overflow-x-auto max-h-80">Clique em 'Executar Método RPC' para enviar a requisição...</pre>
            </div>
          </div>
        </div>

        <!-- REST API Endpoints Quick Reference -->
        <div class="bg-slate-900 border border-slate-800 rounded-lg p-5">
          <h2 class="text-sm font-semibold text-white mb-2">Referência Rápida da API REST</h2>
          <div class="text-xs space-y-2 mono text-slate-400">
            <div><span class="text-emerald-400">GET</span> /api/status <span class="text-slate-500">— Estado global</span></div>
            <div><span class="text-emerald-400">GET</span> /api/nodes <span class="text-slate-500">— Clusters de GPU</span></div>
            <div><span class="text-emerald-400">GET</span> /api/datacenters <span class="text-slate-500">— Data Centers</span></div>
            <div><span class="text-emerald-400">GET</span> /api/grid <span class="text-slate-500">— Oráculos de energia</span></div>
            <div><span class="text-emerald-400">GET</span> /api/jobs <span class="text-slate-500">— Tarefas fragmentadas</span></div>
            <div><span class="text-cyan-400">POST</span> /api/jobs/plan <span class="text-slate-500">— Otimizar sharding</span></div>
            <div><span class="text-cyan-400">POST</span> /api/jobs/dispatch <span class="text-slate-500">— Despachar tarefa</span></div>
            <div><span class="text-cyan-400">POST</span> /api/rpc <span class="text-slate-500">— Gateway JSON-RPC 2.0</span></div>
          </div>
        </div>
      </div>

    </div>
  </div>

  <script>
    const PRESETS = {
      network_getOverview: { jsonrpc: "2.0", method: "network_getOverview", params: {}, id: 1 },
      p2p_getPeers: { jsonrpc: "2.0", method: "p2p_getPeers", params: {}, id: 2 },
      datacenter_list: { jsonrpc: "2.0", method: "datacenter_list", params: {}, id: 3 },
      gpu_listNodes: { jsonrpc: "2.0", method: "gpu_listNodes", params: {}, id: 4 },
      grid_listZones: { jsonrpc: "2.0", method: "grid_listZones", params: {}, id: 5 },
      workload_listJobs: { jsonrpc: "2.0", method: "workload_listJobs", params: {}, id: 6 },
      consensus_getLatestBlock: { jsonrpc: "2.0", method: "consensus_getLatestBlock", params: {}, id: 7 },
      consensus_listCertificates: { jsonrpc: "2.0", method: "consensus_listCertificates", params: {}, id: 8 },
      workload_planShard: {
        jsonrpc: "2.0",
        method: "workload_planShard",
        params: {
          title: "DeepSeek-R1 Inferência Fragmentada em 128 Camadas",
          category: "LLM_SHARDED_INFERENCE",
          required_vram_gb: 160,
          batch_size: 64,
          precision: "BF16"
        },
        id: 9
      }
    };

    function loadPreset() {
      const val = document.getElementById("rpc-select").value;
      document.getElementById("rpc-request").value = JSON.stringify(PRESETS[val], null, 2);
    }

    async function executeRpc() {
      const reqVal = document.getElementById("rpc-request").value;
      const respEl = document.getElementById("rpc-response");
      try {
        const payload = JSON.parse(reqVal);
        respEl.textContent = "Chamando endpoint JSON-RPC...";
        const res = await fetch("/api/rpc", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        respEl.textContent = JSON.stringify(data, null, 2);
      } catch (err) {
        respEl.textContent = "Erro: " + err.message;
      }
    }

    async function fetchOverview() {
      try {
        const res = await fetch("/api/status");
        const d = await res.json();
        document.getElementById("stat-vram").textContent = d.allocated_vram_gb + " / " + d.total_vram_gb + " GB";
        document.getElementById("stat-curtailed").textContent = d.curtailed_renewable_surplus_mw + " MW";
        document.getElementById("stat-block").textContent = "#" + d.block_height;
        document.getElementById("stat-carbon").textContent = (d.total_carbon_abated_kg / 1000).toFixed(1) + " t CO₂";
      } catch (e) { console.error(e); }
    }

    async function refreshNodes() {
      const listEl = document.getElementById("nodes-list");
      try {
        const res = await fetch("/api/nodes");
        const nodes = await res.json();
        listEl.innerHTML = nodes.map(n => `
          <div class="bg-slate-950 border border-slate-800 rounded p-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="font-semibold text-sm text-white">${n.name}</span>
                <span class="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">${n.hardware.model} (${n.hardware.count}x)</span>
                <span class="text-xs px-2 py-0.5 rounded ${n.energy.is_curtailed_surplus ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-slate-800 text-slate-400'}">
                  ${n.energy.source_type} ${n.energy.is_curtailed_surplus ? '⚡ EXCEDENTE' : ''}
                </span>
              </div>
              <div class="text-xs text-slate-400 mt-1">
                📍 ${n.location.city}, ${n.location.country} &bull; ${n.ens_name}
              </div>
            </div>
            <div class="flex items-center gap-4 text-xs">
              <div>
                <span class="text-slate-500">VRAM:</span>
                <span class="font-mono text-slate-200">${n.hardware.used_vram_gb}/${n.hardware.total_vram_gb} GB</span>
              </div>
              <div>
                <span class="text-slate-500">Temp:</span>
                <span class="font-mono ${n.telemetry.temperature_c > 75 ? 'text-rose-400' : 'text-slate-200'}">${n.telemetry.temperature_c.toFixed(1)}°C</span>
              </div>
              <div>
                <span class="text-slate-500">Potência:</span>
                <span class="font-mono text-slate-200">${n.telemetry.power_draw_watts.toFixed(0)} W</span>
              </div>
              <div>
                <span class="text-slate-500">PUE:</span>
                <span class="font-mono text-emerald-400">${n.climate.cooling_factor_pue}</span>
              </div>
            </div>
          </div>
        `).join("");
      } catch (e) { console.error(e); }
    }

    async function refreshGrid() {
      const listEl = document.getElementById("grid-list");
      try {
        const res = await fetch("/api/grid");
        const zones = await res.json();
        listEl.innerHTML = zones.map(z => `
          <div class="bg-slate-950 border border-slate-800 rounded p-3">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-xs text-white">${z.zone_id}</span>
              <span class="text-xs px-2 py-0.5 rounded ${z.is_curtailment_active ? 'bg-amber-950 text-amber-300 border border-amber-800' : 'bg-slate-800 text-slate-400'}">
                ${z.is_curtailment_active ? 'EXCEDENTE ' + z.curtailed_surplus_mw.toFixed(0) + ' MW' : 'NORMAL'}
              </span>
            </div>
            <div class="text-xs text-slate-400 mt-1">${z.region_name}</div>
            <div class="mt-2 pt-2 border-t border-slate-900 flex justify-between text-xs font-mono">
              <span class="text-slate-500">Carbono: <span class="text-emerald-400">${z.carbon_intensity_gco2_kwh.toFixed(1)} gCO₂</span></span>
              <span class="text-slate-500">Spot: <span class="text-cyan-400">$${z.marginal_clearing_price_usd_mwh.toFixed(2)}/MWh</span></span>
            </div>
          </div>
        `).join("");
      } catch (e) { console.error(e); }
    }

    async function refreshJobs() {
      const listEl = document.getElementById("jobs-list");
      try {
        const res = await fetch("/api/jobs");
        const jobs = await res.json();
        listEl.innerHTML = jobs.map(j => `
          <div class="bg-slate-950 border border-slate-800 rounded p-3">
            <div class="flex items-center justify-between">
              <span class="font-semibold text-xs text-white">${j.title}</span>
              <span class="text-xs px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800 font-mono">${j.status} (${j.progress_pct}%)</span>
            </div>
            <div class="text-xs text-slate-400 mt-1">${j.ai_optimization_reasoning}</div>
            <div class="mt-2 pt-2 border-t border-slate-900 flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 gap-2">
              <span>Prova: ${j.merkle_proof.substring(0, 16)}...</span>
              <span>Recompensa: <span class="text-emerald-400">+${j.grid_token_reward} $GRID</span></span>
              <span>Evitado: <span class="text-teal-400">${j.carbon_avoided_kg_co2} kg CO₂</span></span>
            </div>
          </div>
        `).join("");
      } catch (e) { console.error(e); }
    }

    async function triggerCurtailment() {
      await fetch("/api/grid/curtail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zone_id: "ONS_BAHIA_SOLAR", surplus_mw: 2450.0 })
      });
      fetchOverview();
      refreshGrid();
      refreshNodes();
    }

    async function dispatchQuickJob() {
      await fetch("/api/jobs/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: "Qwen-2.5-Coder 72B Decodificação Especulativa Distribuída",
          category: "LLM_SHARDED_INFERENCE",
          required_vram_gb: 160,
          batch_size: 32,
          precision: "BF16"
        })
      });
      fetchOverview();
      refreshJobs();
      refreshNodes();
    }

    // Initialize
    loadPreset();
    fetchOverview();
    refreshNodes();
    refreshGrid();
    refreshJobs();
    setInterval(fetchOverview, 4000);
    setInterval(refreshNodes, 4000);
  </script>
</body>
</html>
"""


class DataHiveHttpHandler(BaseHTTPRequestHandler):
    """HTTP Request Handler routing REST and JSON-RPC requests."""

    def _send_json(self, status_code: int, data: Any):
        response_bytes = json.dumps(data).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(response_bytes)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()
        self.wfile.write(response_bytes)

    def _send_html(self, status_code: int, html_content: str):
        response_bytes = html_content.encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(response_bytes)))
        self.end_headers()
        self.wfile.write(response_bytes)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/")
        if path == "":
            path = "/"

        if path in ["/", "/index.html"]:
            self._send_html(200, get_html_dashboard())
            return

        if path in ["/docs", "/docs.html", "/documentation"]:
            self._send_html(200, get_html_docs())
            return

        if path == "/health":
            self._send_json(200, {
                "status": "healthy",
                "service": "Data.Hive Decentralized Compute Subnet",
                "timestamp": time.time()
            })
            return

        if path in ["/api/status", "/api/network", "/api/overview"]:
            res = BACKEND.rpc_handler.execute({"method": "network_getOverview", "params": {}})
            self._send_json(200, res.get("result", {}))
            return

        if path == "/api/nodes":
            res = BACKEND.rpc_handler.execute({"method": "gpu_listNodes", "params": {}})
            self._send_json(200, res.get("result", []))
            return

        if path == "/api/datacenters":
            res = BACKEND.rpc_handler.execute({"method": "datacenter_list", "params": {}})
            self._send_json(200, res.get("result", []))
            return

        if path == "/api/grid":
            res = BACKEND.rpc_handler.execute({"method": "grid_listZones", "params": {}})
            self._send_json(200, res.get("result", []))
            return

        if path == "/api/jobs":
            res = BACKEND.rpc_handler.execute({"method": "workload_listJobs", "params": {}})
            self._send_json(200, res.get("result", []))
            return

        if path == "/api/chain":
            res = BACKEND.rpc_handler.execute({"method": "consensus_getChain", "params": {}})
            self._send_json(200, res.get("result", []))
            return

        if path == "/api/certificates":
            res = BACKEND.rpc_handler.execute({"method": "consensus_listCertificates", "params": {}})
            self._send_json(200, res.get("result", []))
            return

        if path == "/api/peers":
            res = BACKEND.rpc_handler.execute({"method": "p2p_getPeers", "params": {}})
            self._send_json(200, res.get("result", []))
            return

        self._send_json(404, {"error": "Endpoint not found", "path": path})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path.rstrip("/")

        content_len = int(self.headers.get("Content-Length", 0))
        post_body = self.rfile.read(content_len).decode("utf-8") if content_len > 0 else "{}"
        
        try:
            body_json = json.loads(post_body) if post_body else {}
        except json.JSONDecodeError:
            self._send_json(400, {"error": "Invalid JSON in request body"})
            return

        if path == "/api/rpc":
            res = BACKEND.rpc_handler.execute(body_json)
            self._send_json(200, res)
            return

        if path == "/api/jobs/plan":
            res = BACKEND.rpc_handler.execute({"method": "workload_planShard", "params": body_json})
            self._send_json(200, res.get("result", res))
            return

        if path == "/api/jobs/dispatch":
            res = BACKEND.rpc_handler.execute({"method": "workload_submitJob", "params": body_json})
            self._send_json(200, res.get("result", res))
            return

        if path == "/api/jobs/complete":
            res = BACKEND.rpc_handler.execute({"method": "workload_completeJob", "params": body_json})
            self._send_json(200, res.get("result", res))
            return

        if path == "/api/grid/curtail":
            res = BACKEND.rpc_handler.execute({"method": "grid_triggerCurtailment", "params": body_json})
            self._send_json(200, res.get("result", res))
            return

        if path == "/api/p2p/broadcast":
            res = BACKEND.rpc_handler.execute({"method": "p2p_broadcast", "params": body_json})
            self._send_json(200, res.get("result", res))
            return

        self._send_json(404, {"error": "POST endpoint not found", "path": path})

    def log_message(self, format, *args):
        """Custom log format suppressing noisy request logs."""
        pass


class ThreadedHTTPServer(socketserver.ThreadingMixIn, HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def run_server(port: int = 3000, host: str = "0.0.0.0"):
    server_address = (host, port)
    httpd = ThreadedHTTPServer(server_address, DataHiveHttpHandler)
    print(f"================================================================")
    print(f"🚀 Data.Hive Decentralized Python Subnet Daemon running on http://{host}:{port}")
    print(f"   - JSON-RPC 2.0 Gateway: POST http://{host}:{port}/api/rpc")
    print(f"   - Interactive Developer Console: http://{host}:{port}/")
    print(f"   - REST Endpoints: /api/status, /api/nodes, /api/grid, /api/jobs")
    print(f"================================================================")
    httpd.serve_forever()
