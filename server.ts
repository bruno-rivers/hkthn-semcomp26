import express from 'express';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { globalNodeStore } from './server/nodeStore';
import { smartContractEngine } from './server/smartContracts';
import { geminiOrchestrator } from './server/geminiOrchestrator';
import { handleRpcRequest } from './server/rpcHandler';
import { RpcRequest } from './src/types';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // JSON-RPC Endpoint (Ethereum & DePIN protocol compatible)
  app.post('/api/rpc', async (req, res) => {
    const rpcReq: RpcRequest = req.body;
    if (!rpcReq || !rpcReq.method) {
      return res.status(400).json({
        jsonrpc: '2.0',
        error: { code: -32600, message: 'Invalid Request: method is required.' },
        id: rpcReq?.id || null,
      });
    }

    const response = await handleRpcRequest(rpcReq);
    res.json(response);
  });

  // REST API Routes
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ONLINE',
      protocol: 'AetherGrid DePIN v1.0.4',
      network: 'Closed Green Subnet (Layer 2 PoGC)',
      nodesOnline: globalNodeStore.getAllNodes().length,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/nodes', (req, res) => {
    res.json({
      nodes: globalNodeStore.getAllNodes(),
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/nodes', (req, res) => {
    try {
      const node = globalNodeStore.addNode(req.body);
      res.status(201).json({ success: true, node });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.post('/api/nodes/:id/benchmark', (req, res) => {
    const { id } = req.params;
    const node = globalNodeStore.getNodeById(id);
    if (!node) {
      return res.status(404).json({ error: 'Node not found' });
    }

    // Simulate stress test
    node.telemetry.gpuUtilizationPct = 98;
    node.telemetry.powerDrawWatts = Math.round(node.telemetry.maxPowerWatts * 0.95);
    node.telemetry.temperatureC = Math.min(82, node.telemetry.temperatureC + 6);
    node.telemetry.fanSpeedPct = 95;
    node.staking.totalJobsExecuted += 1;

    res.json({
      success: true,
      message: `Stress benchmark completed on ${node.name}. Sustained ${node.hardware.fp16Tflops} TFLOPS with PUE ${node.climate.coolingFactorPUE}.`,
      telemetry: node.telemetry,
    });
  });

  app.post('/api/nodes/:id/slash', (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;
    const result = smartContractEngine.slashNodeForSLA(id, reason || 'SLA thermal breach');
    res.json(result);
  });

  app.get('/api/contracts', (req, res) => {
    res.json(smartContractEngine.getContractState());
  });

  app.get('/api/jobs', (req, res) => {
    res.json({
      jobs: globalNodeStore.getAllJobs(),
    });
  });

  app.post('/api/jobs/ai-split', async (req, res) => {
    try {
      const nodes = globalNodeStore.getAllNodes();
      const plan = await geminiOrchestrator.optimizeWorkload(req.body, nodes);
      res.json(plan);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.post('/api/jobs/create', (req, res) => {
    try {
      const job = globalNodeStore.addJob(req.body);
      res.status(201).json({ success: true, job });
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  });

  app.get('/api/ai/diagnose', async (req, res) => {
    try {
      const nodes = globalNodeStore.getAllNodes();
      const diag = await geminiOrchestrator.diagnoseClusterAnomalies(nodes);
      res.json(diag);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/esg/report', (req, res) => {
    res.json(globalNodeStore.getEsgReport());
  });

  app.post('/api/esg/mint-irec', (req, res) => {
    const { nodeId, megawattHours, carbonKg } = req.body;
    const cert = globalNodeStore.mintIrecCertificate(nodeId, Number(megawattHours) || 10, Number(carbonKg) || 350);
    res.json({ success: true, certificate: cert });
  });

  app.get('/api/grid/ons', (req, res) => {
    res.json({
      gridOperator: 'ONS - Operador Nacional do Sistema Elétrico',
      timestamp: new Date().toISOString(),
      nationalRenewableGenerationMw: 39120,
      regionalCurtailedWindMw: 4230,
      regionalCurtailedSolarMw: 6410,
      carbonGridBaselineGco2Kwh: 128,
      activePpaPartners: ['Neoenergia', 'Enel Green Power', 'Engie Brasil', 'Itaipu Binacional'],
      curtailmentStatus: 'ACTIVE_SURPLUS_AVAILABLE',
    });
  });

  // Server-Sent Events (SSE) for Real-Time Telemetry Stream
  app.get('/api/telemetry/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const sendTelemetryUpdate = () => {
      const payload = {
        timestamp: new Date().toISOString(),
        nodes: globalNodeStore.getAllNodes(),
        contractState: smartContractEngine.getContractState(),
        jobs: globalNodeStore.getAllJobs(),
      };
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    sendTelemetryUpdate();
    const interval = setInterval(sendTelemetryUpdate, 3000);

    req.on('close', () => {
      clearInterval(interval);
      res.end();
    });
  });

  // Vite middleware for development vs Static file serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[AetherGrid] Web3 DePIN Orchestrator running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
