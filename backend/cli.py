#!/usr/bin/env python3
"""
Interface de Linha de Comando (CLI) — Data.Hive
Permite interagir com a sub-rede descentralizada de GPUs e Rede Elétrica Inteligente via terminal.
"""

import sys
import json
import urllib.request
import urllib.error
import argparse


BASE_URL = "http://localhost:3000"


def send_rpc(method: str, params: dict = None) -> dict:
    url = f"{BASE_URL}/api/rpc"
    payload = {
        "jsonrpc": "2.0",
        "method": method,
        "params": params or {},
        "id": 1
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data.get("result", data)
    except urllib.error.URLError as e:
        print(f"Erro ao conectar ao daemon Data.Hive em {BASE_URL}: {e}")
        sys.exit(1)


def cmd_status(args):
    res = send_rpc("network_getOverview")
    print("\n=== VISÃO GERAL DA SUB-REDE DESCENTRALIZADA DATA.HIVE ===")
    print(f"Versão do Protocolo : {res.get('protocol_version')}")
    print(f"ID da Cadeia        : {res.get('chain_id')}")
    print(f"Altura do Bloco     : #{res.get('block_height')}")
    print(f"Pares Conectados    : {res.get('peers_count')}")
    print(f"Data Centers        : {res.get('datacenters_count')}")
    print(f"VRAM Total de GPU   : {res.get('allocated_vram_gb')}/{res.get('total_vram_gb')} GB")
    print(f"Total de GPUs       : {res.get('total_gpus')} unidades")
    print(f"Excedente Renovável : {res.get('curtailed_renewable_surplus_mw')} MW (Curtailment)")
    print(f"Tokens $GRID Emitidos: {res.get('total_grid_tokens_minted')} $GRID")
    print(f"Carbono Evitado     : {res.get('total_carbon_abated_kg')} kg CO₂\n")


def cmd_nodes(args):
    nodes = send_rpc("gpu_listNodes")
    print(f"\n=== CLUSTERS DE GPU NA REDE FECHADA ({len(nodes)} NÓS) ===")
    for n in nodes:
        hw = n['hardware']
        tel = n['telemetry']
        eng = n['energy']
        loc = n['location']
        curtailed_str = " [⚡ EXCEDENTE SOLAR/EOL]" if eng['is_curtailed_surplus'] else ""
        print(f"\n• [{n['id']}] {n['name']} ({n['ens_name']})")
        print(f"  Localização : {loc['city']}, {loc['country']} ({n['datacenter_id']})")
        print(f"  Hardware    : {hw['count']}x {hw['model']} | {hw['used_vram_gb']}/{hw['total_vram_gb']} GB VRAM")
        print(f"  Telemetria  : {tel['temperature_c']:.1f}°C | {tel['power_draw_watts']:.0f}W | Margem Térmica: {tel['thermal_margin_c']:.1f}°C")
        print(f"  Energia     : {eng['source_type']} | {eng['grid_carbon_intensity_gco2_kwh']} gCO₂/kWh{curtailed_str}")
        print(f"  Staking     : {n['staking']['staked_grid_tokens']} $GRID | Reputação: {n['staking']['reputation_score']}/100")
    print()


def cmd_grid(args):
    zones = send_rpc("grid_listZones")
    print(f"\n=== ORÁCULOS REGIONAIS DA REDE ELÉTRICA ===")
    for z in zones:
        status = f"CURTAILMENT ATIVO ({z['curtailed_surplus_mw']:.0f} MW EXCEDENTE)" if z['is_curtailment_active'] else "EQUILIBRADO"
        print(f"\n• [{z['zone_id']}] {z['grid_operator']}")
        print(f"  Região      : {z['region_name']}")
        print(f"  Status      : {status}")
        print(f"  Renováveis  : {z['renewable_generation_mw']:.0f} MW / {z['total_generation_mw']:.0f} MW Total")
        print(f"  Carbono     : {z['carbon_intensity_gco2_kwh']} gCO₂/kWh | Preço Spot: ${z['marginal_clearing_price_usd_mwh']:.2f}/MWh")
    print()


def cmd_plan(args):
    res = send_rpc("workload_planShard", {
        "title": args.title,
        "category": args.category,
        "required_vram_gb": args.vram,
        "batch_size": args.batch_size,
        "precision": args.precision
    })
    print("\n=== PLANO IDEAL DE FRAGMENTAÇÃO DE CARGA DE IA ===")
    print(f"Título           : {res.get('title')}")
    print(f"Categoria        : {res.get('category')}")
    print(f"VRAM Necessária  : {res.get('required_vram_gb')} GB")
    print(f"Estratégia       : {res.get('parallelism_strategy')}")
    print(f"Justificativa IA : {res.get('reasoning')}")
    print(f"Custo Estimado   : ${res.get('estimated_cost_usd')}")
    print(f"Carbono Evitado  : {res.get('carbon_avoided_kg')} kg CO₂")
    print(f"\nFragmentos Alocados ({len(res.get('shards', []))} partições):")
    for s in res.get('shards', []):
        print(f"  - Fragmento {s['shard_index']}: Nó '{s['node_name']}' ({s['datacenter_id']}) -> {s['vram_allocated_gb']} GB ({s['workload_pct']}%) | {s['role']}")
    print()


def cmd_dispatch(args):
    res = send_rpc("workload_submitJob", {
        "title": args.title,
        "category": args.category,
        "required_vram_gb": args.vram,
        "batch_size": args.batch_size,
        "precision": args.precision
    })
    print(f"\n🚀 Tarefa de IA despachada com sucesso para a sub-rede descentralizada!")
    print(f"ID da Tarefa : {res.get('id')}")
    print(f"Status       : {res.get('status')}")
    print(f"Prova Merkle : {res.get('merkle_proof')}")
    print(f"Hash da Tx   : {res.get('tx_hash')}\n")


def cmd_curtail(args):
    res = send_rpc("grid_triggerCurtailment", {
        "zone_id": args.zone,
        "surplus_mw": args.surplus
    })
    print(f"\n⚡ Evento de surto de curtailment solar/eólico acionado para {args.zone}!")
    print(f"Excedente MW     : {res.get('curtailed_surplus_mw')} MW")
    print(f"Novo Preço Spot  : ${res.get('marginal_clearing_price_usd_mwh'):.2f}/MWh\n")


def main():
    parser = argparse.ArgumentParser(description="CLI da Sub-rede Descentralizada Data.Hive (Português do Brasil)")
    subparsers = parser.add_subparsers(dest="command", help="Comandos disponíveis")

    subparsers.add_parser("status", help="Exibir visão geral do estado da rede")
    subparsers.add_parser("nodes", help="Listar nós de GPU e telemetria de hardware")
    subparsers.add_parser("grid", help="Listar oráculos regionais da rede elétrica")
    
    plan_parser = subparsers.add_parser("plan", help="Calcular fragmentação ideal de carga de IA")
    plan_parser.add_argument("--title", default="Ajuste Fino Llama-3.3-70B", help="Título da tarefa")
    plan_parser.add_argument("--category", default="LLM_DISTRIBUTED_TRAINING", help="Categoria da tarefa")
    plan_parser.add_argument("--vram", type=int, default=160, help="VRAM necessária (GB)")
    plan_parser.add_argument("--batch-size", type=int, default=32, help="Tamanho do lote (Batch Size)")
    plan_parser.add_argument("--precision", default="BF16", help="Precisão numérica")

    dispatch_parser = subparsers.add_parser("dispatch", help="Despachar tarefa de IA para a sub-rede")
    dispatch_parser.add_argument("--title", default="Destilação DeepSeek-R1", help="Título da tarefa")
    dispatch_parser.add_argument("--category", default="LLM_DISTRIBUTED_TRAINING", help="Categoria da tarefa")
    dispatch_parser.add_argument("--vram", type=int, default=160, help="VRAM necessária (GB)")
    dispatch_parser.add_argument("--batch-size", type=int, default=32, help="Tamanho do lote (Batch Size)")
    dispatch_parser.add_argument("--precision", default="BF16", help="Precisão numérica")

    curtail_parser = subparsers.add_parser("curtail", help="Acionar evento de curtailment na rede elétrica")
    curtail_parser.add_argument("--zone", default="ONS_BAHIA_SOLAR", help="ID da zona elétrica")
    curtail_parser.add_argument("--surplus", type=float, default=2400.0, help="Excedente em MW")

    args = parser.parse_args()

    if args.command == "status":
        cmd_status(args)
    elif args.command == "nodes":
        cmd_nodes(args)
    elif args.command == "grid":
        cmd_grid(args)
    elif args.command == "plan":
        cmd_plan(args)
    elif args.command == "dispatch":
        cmd_dispatch(args)
    elif args.command == "curtail":
        cmd_curtail(args)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
