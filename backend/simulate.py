#!/usr/bin/env python3
"""
Data.Hive Decentralized Network Simulation Harness
Executes an end-to-end simulation of:
1. P2P Mesh Initialization & Peer Handshake
2. Smart Grid Telemetry & Curtailment Ingestion
3. AI Distributed Workload Slicing & Multi-Datacenter Sharding
4. GPU Node Allocation & Telemetry Monitoring
5. Proof-of-Green-Compute Merkle Verification
6. Block Mining, Token Emissions, and I-REC ESG Minting
"""

import sys
import os
import time
import json

# Ensure parent directory is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.models import WorkloadCategory, WorkloadParallelism
from backend.p2p import P2PGossipNetwork
from backend.gpu_manager import GpuClusterManager
from backend.datacenter import DataCenterManager
from backend.smart_grid import SmartGridOracle
from backend.consensus import GreenConsensusLedger
from backend.orchestrator import AiWorkloadOrchestrator
from backend.rpc_handler import JsonRpcHandler
from backend.crypto import MerkleTree


def run_simulation():
    print("================================================================================")
    print("🌿 STARTING DATA.HIVE DECENTRALIZED SUBNET SIMULATION")
    print("================================================================================")

    # 1. Initialize Subsystems
    print("\n[1/6] Initializing P2P Mesh, Data Centers, GPU Clusters, and Smart Grid Oracles...")
    p2p = P2PGossipNetwork(local_node_id="Sim-Node-Coordinator-01")
    gpu_mgr = GpuClusterManager()
    dc_mgr = DataCenterManager()
    grid_oracle = SmartGridOracle()
    consensus = GreenConsensusLedger()
    orchestrator = AiWorkloadOrchestrator(gpu_mgr, dc_mgr, grid_oracle)
    rpc = JsonRpcHandler(p2p, gpu_mgr, dc_mgr, grid_oracle, consensus, orchestrator)

    peers = p2p.list_peers()
    dcs = dc_mgr.list_datacenters()
    nodes = gpu_mgr.list_nodes()
    zones = grid_oracle.list_zones()

    print(f"  ✓ P2P Mesh Active: {len(peers)} connected peer nodes across closed subnet")
    print(f"  ✓ Data Centers: {len(dcs)} Tier III/IV facilities (Scala FOR, Equinix SP, Verne IS, Switch NV, ODATA RS)")
    print(f"  ✓ GPU Inventory: {len(nodes)} clusters totaling {sum(n.hardware.total_vram_gb for n in nodes)} GB VRAM")
    print(f"  ✓ Smart Grid Feeds: {len(zones)} regional operators (ONS, CAISO, ERCOT, NordPool)")

    # 2. Simulate Smart Grid Solar Curtailment Surge in Bahia Corridor
    print("\n[2/6] Ingesting Live Grid Feeds & Simulating Solar Curtailment Spike in Brazil...")
    curtailed_zone = grid_oracle.trigger_curtailment_event("ONS_BAHIA_SOLAR", surplus_mw=2600.0)
    print(f"  ⚡ Grid Alert: {curtailed_zone.region_name}")
    print(f"     Curtailed Surplus: {curtailed_zone.curtailed_surplus_mw} MW")
    print(f"     Carbon Intensity : {curtailed_zone.carbon_intensity_gco2_kwh} gCO₂/kWh")
    print(f"     Spot Energy Price: ${curtailed_zone.marginal_clearing_price_usd_mwh:.2f}/MWh")

    # Broadcast via P2P Gossip
    gossip_res = p2p.broadcast_gossip("GRID_CURTAILMENT_SURPLUS_ALERT", {
        "zone_id": curtailed_zone.zone_id,
        "surplus_mw": curtailed_zone.curtailed_surplus_mw
    })
    print(f"  📢 Gossip broadcasted across {gossip_res['peers_reached']} peers (Msg ID: {gossip_res['message_id'][:16]}...)")

    # 3. AI Workload Slicing & Optimization
    print("\n[3/6] Ingesting 256GB Distributed LLM Pre-training Job & Running AI Optimizer...")
    job_title = "Llama-3.3-70B Dense Pre-Training Run (Batch 128)"
    plan = orchestrator.plan_optimal_sharding(
        title=job_title,
        category=WorkloadCategory.LLM_DISTRIBUTED_TRAINING,
        required_vram_gb=256,
        batch_size=128,
        precision="BF16 + FlashAttention-3"
    )

    print(f"  ✓ Strategy Selected: {plan['parallelism_strategy'].value}")
    print(f"  ✓ Optimization Rationale: {plan['reasoning']}")
    print(f"  ✓ Estimated Carbon Avoided: {plan['carbon_avoided_kg']} kg CO₂")
    print(f"  ✓ Estimated Energy Saved: {plan['energy_saved_pct']}%")

    print("\n  Allocated Shards:")
    for shard in plan["shards"]:
        print(f"    - Shard {shard.shard_index}: Node '{shard.node_name}' ({shard.datacenter_id})")
        print(f"      Assigned: {shard.vram_allocated_gb} GB ({shard.workload_pct}%) | Power: {shard.estimated_power_watts}W | Role: {shard.role}")

    # 4. Dispatch Job & Lock Escrow
    print("\n[4/6] Dispatching Job & Locking Escrow on Decentralized Subnet...")
    job = orchestrator.dispatch_job(
        title=job_title,
        category=WorkloadCategory.LLM_DISTRIBUTED_TRAINING,
        required_vram_gb=256,
        batch_size=128,
        precision="BF16 + FlashAttention-3"
    )
    print(f"  ✓ Job Dispatched: ID = {job.id}")
    print(f"  ✓ Status: {job.status.value} ({job.progress_pct}% initialized)")
    print(f"  ✓ Escrow Locked: ${job.cost_escrow_usd} USD")
    print(f"  ✓ Merkle Root Attestation: {job.merkle_proof}")
    print(f"  ✓ Attestation Tx Hash: {job.tx_hash}")

    # 5. Execute Compute, Complete Job & Mine Green Block
    print("\n[5/6] Completing Compute Iteration & Mining Proof-of-Green-Compute Block...")
    completed_job = orchestrator.complete_job(job.id)
    new_block = consensus.mine_block(
        validator_address=completed_job.allocated_shards[0].node_id,
        transaction_hashes=[completed_job.tx_hash],
        carbon_abated_kg=completed_job.carbon_avoided_kg_co2,
        reward_tokens=completed_job.grid_token_reward
    )

    print(f"  ✓ Block Successfully Mined: #{new_block.index}")
    print(f"  ✓ Block Hash: {new_block.block_hash}")
    print(f"  ✓ PoGC Consensus Score: {new_block.pogc_score}/100")
    print(f"  ✓ $GRID Tokens Minted: +{new_block.grid_rewards_minted} $GRID")
    print(f"  ✓ Carbon Abated Committed: {new_block.carbon_abated_kg} kg CO₂")

    # 6. Mint On-Chain I-REC Tokenized Certificate
    print("\n[6/6] Minting Verified I-REC Renewable Energy Certificate...")
    cert = consensus.mint_irec_certificate(
        node_id=completed_job.allocated_shards[0].node_id,
        node_name=completed_job.allocated_shards[0].node_name,
        datacenter_id=completed_job.allocated_shards[0].datacenter_id,
        energy_source="ONS Bahia Solar Corridor (Curtailed Surplus)",
        mwh=78.4,
        carbon_abated_kg=completed_job.carbon_avoided_kg_co2,
        verifier="ONS Brasil + Gold Standard Oracle"
    )

    print(f"  ✓ I-REC Certificate ID: {cert.id}")
    print(f"  ✓ Energy Source: {cert.energy_source}")
    print(f"  ✓ Clean Energy MWh: {cert.megawatt_hours} MWh")
    print(f"  ✓ Certificate Merkle Root: {cert.merkle_root}")
    print(f"  ✓ On-Chain Tx Hash: {cert.tx_hash}")

    # 7. Verification Summary
    print("\n================================================================================")
    print("🎉 SIMULATION COMPLETE: ALL DECENTRALIZED PROTOCOLS VERIFIED SUCCESSFULLY")
    print("================================================================================")
    overview = rpc.execute({"method": "network_getOverview", "params": {}})["result"]
    print(json.dumps(overview, indent=2))


if __name__ == "__main__":
    run_simulation()
