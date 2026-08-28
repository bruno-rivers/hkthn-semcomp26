import React, { useState } from 'react';
import { Terminal, Play, Copy, Check, Sparkles, Send } from 'lucide-react';
import { RpcRequest, RpcResponse } from '../types';

const RPC_TEMPLATES = [
  {
    name: 'depin_getNodes',
    description: 'Fetch all GPU nodes with real-time telemetry, climate PUE, and energy contracts.',
    payload: {
      jsonrpc: '2.0',
      id: 1,
      method: 'depin_getNodes',
      params: [],
    },
  },
  {
    name: 'ai_optimizeWorkload',
    description: 'Trigger AI model to optimize process splitting based on live cluster telemetry.',
    payload: {
      jsonrpc: '2.0',
      id: 2,
      method: 'ai_optimizeWorkload',
      params: [
        {
          title: 'DeepSeek-V3 671B Sharded Pipeline',
          category: 'LLM_DISTRIBUTED_TRAINING',
          targetVramGb: 640,
          estimatedComputeTflops: 18400,
          batchSize: 128,
          precision: 'BF16',
          parallelismPreference: 'HYBRID_3D',
        },
      ],
    },
  },
  {
    name: 'ai_getClusterDiagnosis',
    description: 'Diagnose thermal bottlenecks, PUE cooling anomalies, and curtailment windows.',
    payload: {
      jsonrpc: '2.0',
      id: 3,
      method: 'ai_getClusterDiagnosis',
      params: [],
    },
  },
  {
    name: 'grid_getONSForecast',
    description: 'Query ONS (Operador Nacional do Sistema) renewable surplus and dispatch windows.',
    payload: {
      jsonrpc: '2.0',
      id: 4,
      method: 'grid_getONSForecast',
      params: [],
    },
  },
  {
    name: 'esg_getGHGReport',
    description: 'Audit Scope 2 market-based carbon emissions and I-REC certificate inventory.',
    payload: {
      jsonrpc: '2.0',
      id: 5,
      method: 'esg_getGHGReport',
      params: [],
    },
  },
  {
    name: 'eth_blockNumber',
    description: 'Standard Ethereum / Appchain RPC returning current block height.',
    payload: {
      jsonrpc: '2.0',
      id: 6,
      method: 'eth_blockNumber',
      params: [],
    },
  },
  {
    name: 'eth_getBalance',
    description: 'Query $GRID and $CARB token balances for a subnet wallet.',
    payload: {
      jsonrpc: '2.0',
      id: 7,
      method: 'eth_getBalance',
      params: ['0x8b327AfE60bB22Ce5E8c679a83B38A8f29C2891a'],
    },
  },
];

export const RpcConsole: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>(RPC_TEMPLATES[0].name);
  const [payloadText, setPayloadText] = useState<string>(
    JSON.stringify(RPC_TEMPLATES[0].payload, null, 2)
  );
  const [responseJson, setResponseJson] = useState<RpcResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const handleSelectTemplate = (tplName: string) => {
    setSelectedTemplate(tplName);
    const found = RPC_TEMPLATES.find((t) => t.name === tplName);
    if (found) {
      setPayloadText(JSON.stringify(found.payload, null, 2));
    }
  };

  const handleExecuteRpc = async () => {
    setIsLoading(true);
    setResponseJson(null);
    const start = performance.now();

    try {
      const parsedPayload = JSON.parse(payloadText);
      const res = await fetch('/api/rpc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsedPayload),
      });

      const data: RpcResponse = await res.json();
      setLatencyMs(Math.round(performance.now() - start));
      setResponseJson(data);
    } catch (err: any) {
      setLatencyMs(Math.round(performance.now() - start));
      setResponseJson({
        jsonrpc: '2.0',
        id: 0,
        error: { code: -32700, message: err.message || 'Parse Error / Invalid JSON' },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyCurl = () => {
    const curlCommand = `curl -X POST ${window.location.origin}/api/rpc \\\n  -H "Content-Type: application/json" \\\n  -d '${payloadText.replace(/'/g, "\\'")}'`;
    navigator.clipboard.writeText(curlCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-indigo-500/20 p-2 text-indigo-400">
              <Terminal className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-white">Interactive Web3 JSON-RPC Console</h2>
          </div>
          <p className="mt-1 text-xs text-slate-400 max-w-2xl">
            Test and integrate mocked DePIN Web3 RPC methods, Gemini AI telemetry optimizers, and smart contract state endpoints directly against the backend.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-slate-300">
            Endpoint: <strong className="text-indigo-400">/api/rpc</strong>
          </span>
          <button
            onClick={handleCopyCurl}
            className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-slate-200 hover:bg-slate-700 hover:text-white"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? 'cURL Copied' : 'Copy cURL'}</span>
          </button>
        </div>
      </div>

      {/* Preset Method Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-400">Presets:</span>
        {RPC_TEMPLATES.map((tpl) => (
          <button
            key={tpl.name}
            onClick={() => handleSelectTemplate(tpl.name)}
            className={`rounded-lg px-3 py-1.5 font-mono text-xs transition-all ${
              selectedTemplate === tpl.name
                ? 'bg-indigo-600 font-bold text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            {tpl.name}
          </button>
        ))}
      </div>

      {/* Two-Column Editor & Output */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Request Payload Editor */}
        <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">JSON-RPC Request Body</h3>
              <p className="text-xs text-slate-400">
                {RPC_TEMPLATES.find((t) => t.name === selectedTemplate)?.description}
              </p>
            </div>
            <button
              onClick={handleExecuteRpc}
              disabled={isLoading}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Sparkles className="h-3.5 w-3.5 animate-spin" />
                  <span>Executing...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Send RPC Request</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-4 flex-1">
            <textarea
              value={payloadText}
              onChange={(e) => setPayloadText(e.target.value)}
              rows={16}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-indigo-300 focus:border-indigo-500 focus:outline-none"
              spellCheck={false}
            />
          </div>
        </div>

        {/* Response Terminal */}
        <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Response Output</h3>
              {latencyMs !== null && (
                <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                  {latencyMs} ms
                </span>
              )}
            </div>
            <span className="font-mono text-xs text-slate-400">HTTP 200 OK</span>
          </div>

          <div className="mt-4 flex-1 overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-emerald-400 max-h-[420px]">
            {responseJson ? (
              <pre>{JSON.stringify(responseJson, null, 2)}</pre>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-600">
                Click "Send RPC Request" to execute method...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
