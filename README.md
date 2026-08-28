# Data.Hive — Rede Descentralizada em Python para Data Centers, GPUs & Redes Elétricas Inteligentes

O **Data.Hive** é um orquestrador de computação descentralizado e rede DePIN construído em Python que conecta data centers distribuídos Tier III e Tier IV, clusters de GPU de alto desempenho (NVIDIA H100 SXM5, H200 SXM, A100, L40S) e oráculos regionais da rede elétrica inteligente (ONS no Brasil, CAISO na Califórnia, ERCOT no Texas e Nord Pool na Escandinávia).

O sistema captura continuamente telemetria de hardware em tempo real, dados climáticos de refrigeração e excedentes de energia renovável (curtailment) para fragmentar e paralelizar dinamicamente cargas de trabalho de IA/ML entre nós sustentáveis.

---

## 🏛️ Arquitetura do Sistema

```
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
   └──────────────────────────┘ └──────────────────────────┘ └──────────────────────────┘
```

---

## 📦 Módulos Principais em Python (`/backend`)

| Módulo | Descrição |
| :--- | :--- |
| `backend.models` | Definições de estruturas de dados para DataCenters, Nós de GPU, Oráculos de Energia, Cargas de Trabalho, Blocos e Certificados I-REC. |
| `backend.crypto` | Geração de Árvores Merkle / SHA-256, verificação de assinaturas HMAC-SHA256 e atestações PoGC. |
| `backend.p2p` | Rede em malha P2P descentralizada, monitor de batimento cardíaco (heartbeat) e difusão por gossip assinada. |
| `backend.datacenter` | Registro de infraestrutura de data centers, telemetria de instalações Tier III/IV e matriz de latência óptica. |
| `backend.gpu_manager` | Estado dos clusters de GPU, alocador de VRAM, monitor de estrangulamento térmico e motor de staking/slashing. |
| `backend.smart_grid` | Oráculos de redes elétricas regionais, rastreamento de geração renovável e detecção de surtos de curtailment em tempo real. |
| `backend.consensus` | Consenso Proof-of-Green-Compute (PoGC), mineração de blocos, emissão de $GRID e certificados I-REC tokenizados. |
| `backend.orchestrator`| Fatiador de processos distribuídos de IA/ML que otimiza a alocação de fragmentos com telemetria sustentável. |
| `backend.rpc_handler` | Roteador com especificação completa JSON-RPC 2.0 atendendo métodos Web3, GPU, Grid e Cargas de Trabalho. |
| `backend.server` | Daemon HTTP & JSON-RPC multithread com console interativo de desenvolvedor na porta 3000. |
| `backend.docs` | Interface visual de documentação técnica, especificações de protocolo e manuais de API em Português do Brasil. |
| `backend.cli` | Ferramenta CLI de terminal para gerenciar nós, despachar tarefas e consultar o estado do livro-razão descentralizado. |
| `backend.simulate` | Executor de simulação de ponta a ponta demonstrando picos de curtailment, divisão de tarefas e mineração de blocos. |

---

## 🚀 Início Rápido & Comandos

### 1. Iniciar o Daemon Descentralizado em Python
```bash
python3 main.py 3000
```
* Console Interativo de Telemetria: `http://localhost:3000/`
* Página de Documentação & Especificações: `http://localhost:3000/docs`
* Gateway JSON-RPC 2.0: `POST http://localhost:3000/api/rpc`
* Endpoints REST: `/api/status`, `/api/nodes`, `/api/grid`, `/api/jobs`, `/api/chain`

### 2. Executar Simulação Automatizada
```bash
python3 backend/simulate.py
```

### 3. Executar Testes Unitários
```bash
python3 -m unittest tests/test_backend.py
```

### 4. Utilizar a Ferramenta CLI
```bash
# Visão geral da rede
python3 backend/cli.py status

# Listar clusters de GPU e telemetria em tempo real
python3 backend/cli.py nodes

# Consultar oráculos regionais da rede elétrica
python3 backend/cli.py grid

# Calcular fragmentação ideal de carga de IA
python3 backend/cli.py plan --title "Ajuste Fino Llama-3.3-70B" --vram 160

# Acionar um evento de surto de curtailment solar
python3 backend/cli.py curtail --zone "ONS_BAHIA_SOLAR" --surplus 2500

# Despachar tarefa fragmentada para a rede
python3 backend/cli.py dispatch --title "Destilação DeepSeek-R1" --vram 160
```

---

## 📡 Referência da API JSON-RPC 2.0

Envie requisições `POST` para `/api/rpc` com o corpo `{"jsonrpc": "2.0", "method": "<método>", "params": {...}, "id": 1}`:

* `network_getOverview`: Estado global da rede descentralizada, uso de VRAM, excedente renovável e altura do bloco.
* `p2p_getPeers`: Listar nós pares conectados na sub-rede fechada com latências de ida e volta (RTT).
* `p2p_broadcast`: Transmitir pacotes de fofoca (gossip) assinados para todos os pares.
* `gpu_listNodes`: Telemetria em tempo real, margens térmicas, consumo em Watts e VRAM para todos os clusters.
* `gpu_slashNode`: Aplicar penalidade de slashing no stake de $GRID por descumprimento de SLA térmico.
* `grid_listZones`: Operadoras elétricas regionais, capacidade solar/eólica e status de curtailment.
* `grid_triggerCurtailment`: Disparar evento de excedente renovável em uma zona elétrica específica.
* `workload_planShard`: Otimização multiobjetivo por IA para fragmentação de computação entre data centers verdes.
* `workload_submitJob`: Despachar e custodiar tarefa computacional com atestação criptográfica Merkle.
* `workload_completeJob`: Finalizar a execução da tarefa, liberar VRAM alocada e minerar recompensa em bloco verde.
* `consensus_getLatestBlock`: Obter cabeçalho do bloco PoGC mais recente e raiz Merkle.
* `consensus_listCertificates`: Consultar certificados de energia renovável I-REC tokenizados.
