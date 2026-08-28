"""
Documentação e Guia de Arquitetura da Rede Descentralizada Data.Hive
Fornece a interface visual completa de documentação e especificações do sistema em Português do Brasil.
"""

def get_html_docs() -> str:
    """Retorna a página completa de Documentação e Referência de API do Data.Hive em Português do Brasil."""
    return """<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Documentação &amp; Referência de API — Data.Hive</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; background-color: #0b0f19; color: #e2e8f0; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
    pre { background-color: #070a11; border: 1px solid #1e293b; border-radius: 0.5rem; padding: 1rem; overflow-x: auto; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #38bdf8; }
    .nav-active { border-left-color: #10b981; color: #ffffff; background-color: rgba(16, 185, 129, 0.05); }
  </style>
</head>
<body class="min-h-screen">
  <!-- Barra de Navegação Superior -->
  <nav class="sticky top-0 z-50 bg-[#0b0f19]/90 backdrop-blur border-b border-slate-800 px-4 md:px-8 py-3.5">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      <div class="flex items-center gap-3">
        <a href="/" class="flex items-center gap-2 hover:opacity-80 transition">
          <div class="w-3.5 h-3.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span class="font-bold text-white text-lg tracking-tight">Data.Hive</span>
        </a>
        <span class="text-xs text-slate-400 border-l border-slate-700 pl-3">Arquitetura &amp; Manual de API</span>
      </div>
      <div class="flex items-center gap-3">
        <a href="/" class="text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md border border-slate-700 transition">
          ← Console de Telemetria ao Vivo
        </a>
        <span class="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium bg-emerald-950 text-emerald-300 border border-emerald-800">
          v2.6.0-python (PT-BR)
        </span>
      </div>
    </div>
  </nav>

  <!-- Container Principal: Barra Lateral + Conteúdo -->
  <div class="max-w-7xl mx-auto px-4 md:px-8 py-8">
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
      
      <!-- Índice Lateral (Sidebar) -->
      <aside class="hidden lg:block lg:col-span-1 space-y-4 sticky top-20 self-start">
        <div class="text-xs font-semibold uppercase tracking-wider text-slate-400 px-3">Índice da Documentação</div>
        <nav class="space-y-1 text-sm">
          <a href="#overview" class="block px-3 py-1.5 border-l-2 border-transparent text-slate-400 hover:text-slate-200 transition">1. Visão Geral do Sistema</a>
          <a href="#parallelism" class="block px-3 py-1.5 border-l-2 border-transparent text-slate-400 hover:text-slate-200 transition">2. Motor de Processamento Paralelo</a>
          <a href="#p2p-subnet" class="block px-3 py-1.5 border-l-2 border-transparent text-slate-400 hover:text-slate-200 transition">3. Sub-rede P2P Fechada</a>
          <a href="#smart-grid" class="block px-3 py-1.5 border-l-2 border-transparent text-slate-400 hover:text-slate-200 transition">4. Oráculos de Energia &amp; Curtailment</a>
          <a href="#consensus" class="block px-3 py-1.5 border-l-2 border-transparent text-slate-400 hover:text-slate-200 transition">5. Consenso Proof-of-Green-Compute</a>
          <a href="#json-rpc" class="block px-3 py-1.5 border-l-2 border-transparent text-slate-400 hover:text-slate-200 transition">6. Especificação JSON-RPC 2.0</a>
          <a href="#rest-api" class="block px-3 py-1.5 border-l-2 border-transparent text-slate-400 hover:text-slate-200 transition">7. Endpoints REST</a>
          <a href="#cli-guide" class="block px-3 py-1.5 border-l-2 border-transparent text-slate-400 hover:text-slate-200 transition">8. Manual de Operação CLI</a>
          <a href="#python-sdk" class="block px-3 py-1.5 border-l-2 border-transparent text-slate-400 hover:text-slate-200 transition">9. Integração com SDK Python</a>
        </nav>

        <div class="p-4 bg-slate-900 border border-slate-800 rounded-lg text-xs space-y-2 mt-6">
          <div class="font-medium text-white">Especificações da Sub-rede</div>
          <div class="text-slate-400">ID da Cadeia: <span class="text-emerald-400 mono">20268</span></div>
          <div class="text-slate-400">Consenso: <span class="text-cyan-400">PoGC + Merkle</span></div>
          <div class="text-slate-400">Porta Padrão: <span class="text-yellow-400 mono">3000</span></div>
        </div>
      </aside>

      <!-- Área de Conteúdo -->
      <main class="lg:col-span-3 space-y-12 text-slate-300 leading-relaxed">

        <!-- 1. Visão Geral -->
        <section id="overview" class="space-y-4 pt-2">
          <div class="border-b border-slate-800 pb-3">
            <h1 class="text-3xl font-bold text-white tracking-tight">1. Visão Geral &amp; Arquitetura do Sistema</h1>
            <p class="text-slate-400 mt-1">Orquestrador de computação DePIN descentralizado construído em Python e guiado por telemetria de energia limpa.</p>
          </div>
          <p>
            O <strong class="text-white">Data.Hive</strong> é uma rede descentralizada de computação de alto desempenho que coordena data centers Tier III e Tier IV, clusters de GPU de alta densidade (NVIDIA H100 SXM5, H200 SXM, A100, L40S) e operadoras regionais de transmissão de energia inteligente (ONS no Brasil, CAISO na Califórnia, ERCOT no Texas e Nord Pool na Escandinávia).
          </p>
          
          <!-- Diagrama ASCII -->
          <pre class="text-xs text-emerald-400 mono leading-5">
                                 [ Cliente / DApp / Desenvolvedor de IA ]
                                                │
                                    (JSON-RPC 2.0 / REST API)
                                                ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        Sub-rede Descentralizada Python Data.Hive                       │
│                                                                                        │
│  ┌─────────────────────────┐  ┌──────────────────────────┐  ┌───────────────────────┐  │
│  │     Rede Gossip P2P     │  │  Proof-of-Green-Compute  │  │   Fatiador de IA      │  │
│  │ (Descoberta Pares & DHT)│  │ (Livro-Razão PoGC/Merkle)│  │  (Tensor / Pipeline)  │  │
│  └────────────┬────────────┘  └────────────┬─────────────┘  └───────────┬───────────┘  │
└───────────────┼────────────────────────────┼────────────────────────────┼──────────────┘
                │                            │                            │
                ▼                            ▼                            ▼
   ┌──────────────────────────┐ ┌──────────────────────────┐ ┌──────────────────────────┐
   │   Oráculos da Rede (Grid)│ │ Roteamento Multi-Data C. │ │   Telemetria de Hardware │
   │   • ONS (Solar Bahia)    │ │ • Scala Fortaleza (Tier4)│ │ • NVIDIA H100 / H200 SXM │
   │   • CAISO (Califórnia)   │ │ • Equinix SP3 (Hidro)    │ │ • VRAM, TDP, Jitter      │
   │   • ERCOT (Eólica Texas) │ │ • Verne Global (Islândia)│ │ • Margem Térmica e PUE   │
   │   • NordPool (Hidro Fjord│ │ • Switch Tahoe (Nevada)  │ │ • Slashing Dinâmico SLA  │
   └──────────────────────────┘ └──────────────────────────┘ └──────────────────────────┘</pre>
        </section>

        <!-- 2. Motor de Paralelismo -->
        <section id="parallelism" class="space-y-4">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-2xl font-bold text-white tracking-tight">2. Motor de Processamento Paralelo</h2>
            <p class="text-slate-400 mt-1">Modelo de execução paralela multidimensional para cargas de trabalho de IA em larga escala.</p>
          </div>
          <p>
            O sistema distribui e paraleliza a computação através de um modelo de <strong>Paralelismo Híbrido 4D</strong> desenhado para instalações geograficamente dispersas:
          </p>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-lg space-y-2">
              <div class="text-sm font-semibold text-emerald-400">A. Paralelismo de Tensor (TP — Intra-Nó)</div>
              <p class="text-xs text-slate-300">
                Fatia matrizes de pesos GEMM em colunas e linhas entre GPUs locais conectadas via NVLink 4.0 (900 GB/s bidirecional), eliminando restrições de VRAM em nós individuais.
              </p>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-lg space-y-2">
              <div class="text-sm font-semibold text-cyan-400">B. Paralelismo de Pipeline (PP — Inter-Instalações)</div>
              <p class="text-xs text-slate-300">
                Particiona os estágios sequenciais de camadas neurais entre diferentes data centers. O Estágio 0 calcula ativações diretas e repassa estados ocultos compactos via enlaces ópticos WAN usando cronogramas 1F1B.
              </p>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-lg space-y-2">
              <div class="text-sm font-semibold text-teal-400">C. Dados Totalmente Fragmentados (FSDP / ZeRO-3)</div>
              <p class="text-xs text-slate-300">
                Fragmenta estados de otimizador, gradientes e parâmetros do modelo entre todos os trabalhadores, reunindo pesos pontualmente com comunicação All-Reduce sobreposta.
              </p>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-lg space-y-2">
              <div class="text-sm font-semibold text-yellow-400">D. Paralelismo de Especialistas (EP / Roteamento MoE)</div>
              <p class="text-xs text-slate-300">
                Para arquiteturas Mixture-of-Experts (como DeepSeek-R1 e Mixtral), comportas neurais roteiam tokens simultaneamente para fragmentos de especialistas alocados em data centers com alta disponibilidade de energia solar/hidro.
              </p>
            </div>
          </div>

          <div class="p-4 bg-slate-900/60 border border-slate-800 rounded-lg space-y-2">
            <div class="text-xs font-semibold text-white uppercase tracking-wider">Função de Otimização Multiobjetivo de Fragmentação</div>
            <p class="text-xs text-slate-400">
              O orquestrador pontua a aptidão de cada nó considerando o excedente renovável regional, eficiência de refrigeração (PUE), VRAM livre disponível e latência de rede óptica (RTT):
            </p>
            <pre class="text-xs text-indigo-300 mono">Pontuação(Nó) = α * (Excedente_MW / Max_Excedente) + β * (1 / PUE) + γ * (VRAM_Livre / VRAM_Total) - δ * (RTT_ms / Max_RTT)</pre>
          </div>
        </section>

        <!-- 3. Sub-rede P2P Fechada -->
        <section id="p2p-subnet" class="space-y-4">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-2xl font-bold text-white tracking-tight">3. Protocolo de Sub-rede P2P Fechada</h2>
            <p class="text-slate-400 mt-1">Descoberta criptográfica de pares, roteamento DHT e difusão por fofoca (gossip).</p>
          </div>
          <p>
            Cada nó de data center participante executa o motor P2P descentralizado (<code class="text-emerald-400">backend.p2p.P2PGossipNetwork</code>) com pares de chaves criptográficas geradas via SHA-256 e endereços de carteira secp256k1.
          </p>
          <ul class="list-disc list-inside text-sm space-y-1 text-slate-300">
            <li><strong>Descoberta de Pares:</strong> Tabela de roteamento inspirada em Kademlia monitorando latência, disponibilidade (uptime) e capacidade computacional.</li>
            <li><strong>Batimento Cardíaco (Ping / Pong):</strong> Monitoramento contínuo em segundo plano com poda automática de nós inativos após expiração de tempo limite.</li>
            <li><strong>Transmissão Assinada (Gossip):</strong> Propaga telemetria, gatilhos de curtailment e atestações de blocos minerados com verificação de integridade HMAC-SHA256.</li>
          </ul>
        </section>

        <!-- 4. Oráculos de Energia -->
        <section id="smart-grid" class="space-y-4">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-2xl font-bold text-white tracking-tight">4. Oráculos de Energia Inteligente &amp; Curtailment</h2>
            <p class="text-slate-400 mt-1">Telemetria em tempo real das redes elétricas e multiplicadores de despacho verde.</p>
          </div>
          <p>
            O subsistema de oráculos (<code class="text-emerald-400">backend.smart_grid.SmartGridOracle</code>) conecta-se a operadoras do sistema elétrico nacional e internacional:
          </p>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left border border-slate-800 rounded-lg overflow-hidden">
              <thead class="bg-slate-950 text-slate-400 border-b border-slate-800">
                <tr>
                  <th class="p-3">ID da Zona</th>
                  <th class="p-3">Operadora / Região</th>
                  <th class="p-3">Fonte Primária</th>
                  <th class="p-3">Intensidade Média (gCO₂/kWh)</th>
                  <th class="p-3">Mecanismo de Curtailment</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800 bg-slate-900/50">
                <tr>
                  <td class="p-3 font-mono text-emerald-400">ONS_BAHIA_SOLAR</td>
                  <td class="p-3">ONS Brasil (Nordeste)</td>
                  <td class="p-3">Solar Fotovoltaica + Eólica</td>
                  <td class="p-3">18.5</td>
                  <td class="p-3">Pico solar ao meio-dia; reduz custos spot de computação em até 85%.</td>
                </tr>
                <tr>
                  <td class="p-3 font-mono text-emerald-400">CAISO_CAL_SOLAR</td>
                  <td class="p-3">CAISO Califórnia</td>
                  <td class="p-3">Solar + Geotérmica</td>
                  <td class="p-3">42.0</td>
                  <td class="p-3">Curva do Pato (Duck Curve); absorve horas de preços elétricos negativos.</td>
                </tr>
                <tr>
                  <td class="p-3 font-mono text-emerald-400">ERCOT_WEST_WIND</td>
                  <td class="p-3">ERCOT Texas</td>
                  <td class="p-3">Eólica do Oeste do Texas</td>
                  <td class="p-3">68.0</td>
                  <td class="p-3">Picos eólicos noturnos ativam lotes paralelos de treinamento.</td>
                </tr>
                <tr>
                  <td class="p-3 font-mono text-emerald-400">NORDPOOL_HYDRO_FJORD</td>
                  <td class="p-3">Nord Pool Escandinávia</td>
                  <td class="p-3">Hidrelétrica &amp; Geotérmica</td>
                  <td class="p-3">8.2</td>
                  <td class="p-3">Carga de base 100% livre de carbono para backward pass de pipelines.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- 5. Consenso PoGC -->
        <section id="consensus" class="space-y-4">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-2xl font-bold text-white tracking-tight">5. Consenso Proof-of-Green-Compute (PoGC) &amp; Tokenomics</h2>
            <p class="text-slate-400 mt-1">Computação verificável criptograficamente, penalidades de slashing e emissão de $GRID.</p>
          </div>
          <p>
            O motor de consenso (<code class="text-emerald-400">backend.consensus.GreenConsensusLedger</code>) audita e valida que os cálculos de IA foram executados em data centers verdes homologados durante janelas de excedente renovável.
          </p>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-lg">
              <div class="font-semibold text-emerald-400 mb-1">Árvores de Prova Merkle</div>
              <p class="text-slate-400">
                Cada fragmento concluído gera uma folha criptográfica contendo hashes de cálculo, PUE e certificados de medidor inteligente. Os fragmentos são selados na raiz Merkle do bloco.
              </p>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-lg">
              <div class="font-semibold text-cyan-400 mb-1">Cunhagem de Tokens $GRID</div>
              <p class="text-slate-400">
                Validadores e provedores de nós recebem tokens $GRID proporcionais às horas de computação multiplicadas pelo Multiplicador de Curtailment Verde (até 2,8x).
              </p>
            </div>
            <div class="bg-slate-900 border border-slate-800 p-4 rounded-lg">
              <div class="font-semibold text-rose-400 mb-1">Slashing Térmico e de SLA</div>
              <p class="text-slate-400">
                Nós que violarem limites de PUE (>1.25) ou sofrerem estrangulamento térmico (thermal throttling) têm 10% do seu colateral $GRID em stake confiscado e entram em quarentena.
              </p>
            </div>
          </div>
        </section>

        <!-- 6. Especificação JSON-RPC 2.0 -->
        <section id="json-rpc" class="space-y-4">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-2xl font-bold text-white tracking-tight">6. Especificação JSON-RPC 2.0</h2>
            <p class="text-slate-400 mt-1">Gateway padronizado em <code class="text-emerald-400">POST /api/rpc</code>.</p>
          </div>
          <p>
            Envie requisições HTTP POST formatadas segundo a especificação JSON-RPC 2.0:
          </p>
          <pre class="text-xs mono">
curl -X POST http://localhost:3000/api/rpc \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "method": "workload_planShard",
    "params": {
      "title": "Treinamento Distribuído Llama-3.3-70B QLoRA",
      "category": "LLM_DISTRIBUTED_TRAINING",
      "required_vram_gb": 160,
      "batch_size": 32,
      "precision": "BF16"
    },
    "id": 1
  }'</pre>

          <div class="space-y-3 mt-4">
            <div class="text-sm font-semibold text-white">Métodos RPC Disponíveis:</div>
            <div class="space-y-2 text-xs">
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div class="font-mono text-emerald-400">network_getOverview</div>
                <div class="text-slate-400 mt-0.5">Retorna o resumo global da rede: capacidade de VRAM, potência ativa em kW, excedente renovável em MW, altura do bloco e pares.</div>
              </div>
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div class="font-mono text-emerald-400">gpu_listNodes</div>
                <div class="text-slate-400 mt-0.5">Retorna a telemetria em tempo real do hardware, modelo de GPU, utilização de VRAM, consumo elétrico, temperatura e colateral em stake.</div>
              </div>
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div class="font-mono text-emerald-400">grid_listZones</div>
                <div class="text-slate-400 mt-0.5">Lista os oráculos elétricos regionais, excedente renovável em tempo real, tarifas marginais de energia e intensidade de carbono.</div>
              </div>
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div class="font-mono text-emerald-400">grid_triggerCurtailment</div>
                <div class="text-slate-400 mt-0.5">Simula um evento de pico de excedente renovável em uma zona elétrica (<code class="text-slate-300">zone_id</code>, <code class="text-slate-300">surplus_mw</code>).</div>
              </div>
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div class="font-mono text-emerald-400">workload_planShard</div>
                <div class="text-slate-400 mt-0.5">Calcula a distribuição ideal de fragmentos paralelos entre os nós usando otimização multiobjetivo por IA.</div>
              </div>
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div class="font-mono text-emerald-400">workload_submitJob</div>
                <div class="text-slate-400 mt-0.5">Despacha e bloqueia a tarefa em custódia descentralizada com atestação Merkle.</div>
              </div>
              <div class="p-3 bg-slate-900 border border-slate-800 rounded-lg">
                <div class="font-mono text-emerald-400">workload_completeJob</div>
                <div class="text-slate-400 mt-0.5">Finaliza a execução da tarefa, libera a VRAM alocada e minera um novo bloco Proof-of-Green-Compute.</div>
              </div>
            </div>
          </div>
        </section>

        <!-- 7. Endpoints REST -->
        <section id="rest-api" class="space-y-4">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-2xl font-bold text-white tracking-tight">7. Endpoints da API REST</h2>
            <p class="text-slate-400 mt-1">Endpoints HTTP GET leves para monitoramento e integração rápida.</p>
          </div>
          <div class="space-y-2 text-xs">
            <div class="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg">
              <span class="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-mono text-[11px]">GET</span>
              <span class="font-mono text-slate-200">/api/status</span>
              <span class="text-slate-400 ml-auto">Estatísticas globais e resumo de telemetria</span>
            </div>
            <div class="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg">
              <span class="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-mono text-[11px]">GET</span>
              <span class="font-mono text-slate-200">/api/nodes</span>
              <span class="text-slate-400 ml-auto">Todos os nós de GPU e status do hardware</span>
            </div>
            <div class="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg">
              <span class="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-mono text-[11px]">GET</span>
              <span class="font-mono text-slate-200">/api/grid</span>
              <span class="text-slate-400 ml-auto">Oráculos da rede elétrica e excedente</span>
            </div>
            <div class="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg">
              <span class="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-mono text-[11px]">GET</span>
              <span class="font-mono text-slate-200">/api/jobs</span>
              <span class="text-slate-400 ml-auto">Tarefas ativas e concluídas de IA</span>
            </div>
            <div class="flex items-center gap-3 p-3 bg-slate-900 border border-slate-800 rounded-lg">
              <span class="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-mono text-[11px]">GET</span>
              <span class="font-mono text-slate-200">/api/chain</span>
              <span class="text-slate-400 ml-auto">Blocos minerados da blockchain PoGC e raízes Merkle</span>
            </div>
          </div>
        </section>

        <!-- 8. Manual CLI -->
        <section id="cli-guide" class="space-y-4">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-2xl font-bold text-white tracking-tight">8. Manual de Operação CLI</h2>
            <p class="text-slate-400 mt-1">Interface de linha de comando para operadores de infraestrutura e engenheiros de MLOps.</p>
          </div>
          <pre class="text-xs mono">
# 1. Visualizar o Estado Global da Rede
python3 backend/cli.py status

# 2. Inspecionar Clusters de GPU e Telemetria em Tempo Real
python3 backend/cli.py nodes

# 3. Consultar Oráculos da Rede Elétrica
python3 backend/cli.py grid

# 4. Acionar Evento de Excedente Solar (Curtailment Surge)
python3 backend/cli.py curtail --zone "ONS_BAHIA_SOLAR" --surplus 2500

# 5. Planejar Fragmentos de Carga de Trabalho de IA
python3 backend/cli.py plan --title "Llama-3.3-70B QLoRA" --vram 160 --batch-size 32

# 6. Despachar Tarefa Computacional Fragmentada
python3 backend/cli.py dispatch --title "DeepSeek-R1 Distill" --vram 160</pre>
        </section>

        <!-- 9. SDK Python -->
        <section id="python-sdk" class="space-y-4">
          <div class="border-b border-slate-800 pb-3">
            <h2 class="text-2xl font-bold text-white tracking-tight">9. Integração com SDK Python</h2>
            <p class="text-slate-400 mt-1">Interaja com a sub-rede Data.Hive diretamente a partir de scripts Python ou loops de treinamento PyTorch.</p>
          </div>
          <pre class="text-xs text-slate-200 mono">
import urllib.request
import json

class DataHiveClient:
    def __init__(self, endpoint="http://localhost:3000/api/rpc"):
        self.endpoint = endpoint

    def call_rpc(self, method: str, params: dict = None):
        payload = json.dumps({
            "jsonrpc": "2.0",
            "method": method,
            "params": params or {},
            "id": 1
        }).encode("utf-8")
        req = urllib.request.Request(self.endpoint, data=payload, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode("utf-8"))["result"]

# Exemplo de Uso:
cliente = DataHiveClient()
visao_geral = cliente.call_rpc("network_getOverview")
print(f"Conectado a {visao_geral['network_name']} (Bloco #{visao_geral['block_height']})")

# Planejar fragmentos ideais para Treinamento Distribuído de 320GB
plano = cliente.call_rpc("workload_planShard", {
    "title": "Ajuste Fino DeepSeek-R1-671B",
    "category": "LLM_DISTRIBUTED_TRAINING",
    "required_vram_gb": 320,
    "batch_size": 64
})
print("Fragmentos Alocados:", plano["shards"])</pre>
        </section>

        <!-- Rodapé -->
        <footer class="border-t border-slate-800 pt-6 pb-12 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>Sub-rede de Computação Descentralizada Data.Hive • Protocolo PoGC v2.6.0</div>
          <div class="flex gap-4">
            <a href="/" class="text-slate-400 hover:text-white transition">Console de Telemetria</a>
            <a href="/api/status" target="_blank" class="text-slate-400 hover:text-white transition">API de Status</a>
            <a href="/health" target="_blank" class="text-slate-400 hover:text-white transition">Sonda de Saúde</a>
          </div>
        </footer>

      </main>
    </div>
  </div>

  <script>
    // Rolagem suave para âncoras
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  </script>
</body>
</html>
"""
