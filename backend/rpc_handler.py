"""
JSON-RPC 2.0 Specification Engine for Decentralized Web3 Operations
Routes remote procedure calls for P2P, GPU clusters, Smart Grid, and Proof-of-Green-Compute.
"""

from typing import Dict, Any, List, Optional
import json
import time
from .p2p import P2PGossipNetwork
from .gpu_manager import GpuClusterManager
from .datacenter import DataCenterManager
from .smart_grid import SmartGridOracle
from .consensus import GreenConsensusLedger
from .orchestrator import AiWorkloadOrchestrator
from .models import WorkloadCategory, WorkloadParallelism, NodeType


class JsonRpcHandler:
    """
    Handles JSON-RPC 2.0 standard protocol requests for the decentralized subnet.
    """
    def __init__(
        self,
        p2p: P2PGossipNetwork,
        gpu_mgr: GpuClusterManager,
        dc_mgr: DataCenterManager,
        grid_oracle: SmartGridOracle,
        consensus: GreenConsensusLedger,
        orchestrator: AiWorkloadOrchestrator
    ):
        self.p2p = p2p
        self.gpu_mgr = gpu_mgr
        self.dc_mgr = dc_mgr
        self.grid_oracle = grid_oracle
        self.consensus = consensus
        self.orchestrator = orchestrator
        self.methods = self._register_methods()

    def _register_methods(self) -> Dict[str, Any]:
        return {
            # Web3 / EVM compatibility
            "net_version": self._net_version,
            "eth_chainId": self._eth_chainId,
            "eth_blockNumber": self._eth_blockNumber,
            
            # P2P Network
            "p2p_getPeers": self._p2p_getPeers,
            "p2p_ping": self._p2p_ping,
            "p2p_broadcast": self._p2p_broadcast,
            "p2p_getMessageHistory": self._p2p_getMessageHistory,
            
            # Data Centers
            "datacenter_list": self._datacenter_list,
            "datacenter_get": self._datacenter_get,
            
            # GPU Clusters & Telemetry
            "gpu_listNodes": self._gpu_listNodes,
            "gpu_getNode": self._gpu_getNode,
            "gpu_slashNode": self._gpu_slashNode,
            "gpu_updateTelemetry": self._gpu_updateTelemetry,
            
            # Smart Grid & Renewables
            "grid_listZones": self._grid_listZones,
            "grid_getZone": self._grid_getZone,
            "grid_triggerCurtailment": self._grid_triggerCurtailment,
            
            # Workload & Sharding
            "workload_planShard": self._workload_planShard,
            "workload_submitJob": self._workload_submitJob,
            "workload_listJobs": self._workload_listJobs,
            "workload_getJob": self._workload_getJob,
            "workload_completeJob": self._workload_completeJob,
            
            # Consensus & Proof-of-Green-Compute
            "consensus_getLatestBlock": self._consensus_getLatestBlock,
            "consensus_getChain": self._consensus_getChain,
            "consensus_mineBlock": self._consensus_mineBlock,
            "consensus_listCertificates": self._consensus_listCertificates,
            "consensus_mintIrec": self._consensus_mintIrec,
            
            # Network Overview
            "network_getOverview": self._network_getOverview
        }

    def execute(self, request_data: Dict[str, Any]) -> Dict[str, Any]:
        """Executes a single JSON-RPC 2.0 payload."""
        req_id = request_data.get("id", 1)
        jsonrpc_ver = request_data.get("jsonrpc", "2.0")
        method_name = request_data.get("method")
        params = request_data.get("params", {})

        if not method_name or method_name not in self.methods:
            return {
                "jsonrpc": jsonrpc_ver,
                "id": req_id,
                "error": {
                    "code": -32601,
                    "message": f"Method '{method_name}' not found on Data.Hive node"
                }
            }

        try:
            handler = self.methods[method_name]
            result = handler(params) if isinstance(params, (dict, list)) else handler({})
            return {
                "jsonrpc": jsonrpc_ver,
                "id": req_id,
                "result": result
            }
        except Exception as e:
            return {
                "jsonrpc": jsonrpc_ver,
                "id": req_id,
                "error": {
                    "code": -32000,
                    "message": str(e)
                }
            }

    # Handler implementations
    def _net_version(self, params: Any) -> str:
        return "20268"  # Data.Hive Mainnet Subnet ID

    def _eth_chainId(self, params: Any) -> str:
        return hex(20268)

    def _eth_blockNumber(self, params: Any) -> str:
        return hex(self.consensus.latest_block.index)

    def _p2p_getPeers(self, params: Any) -> List[Dict[str, Any]]:
        return [p.to_dict() for p in self.p2p.list_peers()]

    def _p2p_ping(self, params: Any) -> Dict[str, Any]:
        return self.p2p.ping_all_peers()

    def _p2p_broadcast(self, params: Any) -> Dict[str, Any]:
        topic = params.get("topic", "GENERAL_TELEMETRY")
        payload = params.get("payload", {})
        return self.p2p.broadcast_gossip(topic, payload)

    def _p2p_getMessageHistory(self, params: Any) -> List[Dict[str, Any]]:
        return self.p2p.message_history

    def _datacenter_list(self, params: Any) -> List[Dict[str, Any]]:
        return [dc.to_dict() for dc in self.dc_mgr.list_datacenters()]

    def _datacenter_get(self, params: Any) -> Optional[Dict[str, Any]]:
        dc_id = params.get("datacenter_id")
        dc = self.dc_mgr.get_datacenter(dc_id)
        return dc.to_dict() if dc else None

    def _gpu_listNodes(self, params: Any) -> List[Dict[str, Any]]:
        return [n.to_dict() for n in self.gpu_mgr.list_nodes()]

    def _gpu_getNode(self, params: Any) -> Optional[Dict[str, Any]]:
        node_id = params.get("node_id")
        node = self.gpu_mgr.get_node(node_id)
        return node.to_dict() if node else None

    def _gpu_slashNode(self, params: Any) -> Dict[str, Any]:
        node_id = params.get("node_id")
        reason = params.get("reason", "Thermal SLA non-compliance")
        slash_pct = float(params.get("slash_pct", 0.10))
        return self.gpu_mgr.slash_node(node_id, reason, slash_pct)

    def _gpu_updateTelemetry(self, params: Any) -> Dict[str, Any]:
        self.gpu_mgr.update_telemetry_tick()
        self.grid_oracle.update_telemetry_tick()
        return {"status": "UPDATED", "timestamp": time.time()}

    def _grid_listZones(self, params: Any) -> List[Dict[str, Any]]:
        return [z.to_dict() for z in self.grid_oracle.list_zones()]

    def _grid_getZone(self, params: Any) -> Optional[Dict[str, Any]]:
        zone_id = params.get("zone_id")
        zone = self.grid_oracle.get_zone(zone_id)
        return zone.to_dict() if zone else None

    def _grid_triggerCurtailment(self, params: Any) -> Dict[str, Any]:
        zone_id = params.get("zone_id", "ONS_BAHIA_SOLAR")
        surplus_mw = float(params.get("surplus_mw", 2200.0))
        zone = self.grid_oracle.trigger_curtailment_event(zone_id, surplus_mw)
        # Broadcast to P2P network
        self.p2p.broadcast_gossip("GRID_CURTAILMENT_SURPLUS_ALERT", {
            "zone_id": zone_id,
            "surplus_mw": surplus_mw,
            "carbon_gco2": zone.carbon_intensity_gco2_kwh
        })
        return zone.to_dict()

    def _workload_planShard(self, params: Any) -> Dict[str, Any]:
        title = params.get("title", "Distributed AI Compute Job")
        cat_str = params.get("category", WorkloadCategory.LLM_DISTRIBUTED_TRAINING.value)
        vram_gb = int(params.get("required_vram_gb", 160))
        batch_size = int(params.get("batch_size", 32))
        precision = params.get("precision", "BF16")
        
        category = WorkloadCategory(cat_str) if cat_str in [e.value for e in WorkloadCategory] else WorkloadCategory.LLM_DISTRIBUTED_TRAINING
        plan = self.orchestrator.plan_optimal_sharding(title, category, vram_gb, batch_size, precision)
        
        # Serialize shards
        plan["shards"] = [s.to_dict() for s in plan["shards"]]
        return plan

    def _workload_submitJob(self, params: Any) -> Dict[str, Any]:
        title = params.get("title", "AI LLM Fine-Tuning Job")
        cat_str = params.get("category", WorkloadCategory.LLM_DISTRIBUTED_TRAINING.value)
        vram_gb = int(params.get("required_vram_gb", 160))
        batch_size = int(params.get("batch_size", 32))
        precision = params.get("precision", "BF16")

        category = WorkloadCategory(cat_str) if cat_str in [e.value for e in WorkloadCategory] else WorkloadCategory.LLM_DISTRIBUTED_TRAINING
        job = self.orchestrator.dispatch_job(title, category, vram_gb, batch_size, precision)
        
        # Gossip announce job
        self.p2p.broadcast_gossip("WORKLOAD_JOB_DISPATCHED", {
            "job_id": job.id,
            "title": job.title,
            "target_vram_gb": job.target_vram_gb,
            "shards_count": len(job.allocated_shards)
        })
        return job.to_dict()

    def _workload_listJobs(self, params: Any) -> List[Dict[str, Any]]:
        return [j.to_dict() for j in self.orchestrator.list_jobs()]

    def _workload_getJob(self, params: Any) -> Optional[Dict[str, Any]]:
        job_id = params.get("job_id")
        job = self.orchestrator.get_job(job_id)
        return job.to_dict() if job else None

    def _workload_completeJob(self, params: Any) -> Dict[str, Any]:
        job_id = params.get("job_id")
        job = self.orchestrator.complete_job(job_id)
        
        # Mine block reward for completed job
        self.consensus.mine_block(
            validator_address=job.allocated_shards[0].node_id,
            transaction_hashes=[job.tx_hash],
            carbon_abated_kg=job.carbon_avoided_kg_co2,
            reward_tokens=job.grid_token_reward
        )
        return job.to_dict()

    def _consensus_getLatestBlock(self, params: Any) -> Dict[str, Any]:
        return self.consensus.latest_block.to_dict()

    def _consensus_getChain(self, params: Any) -> List[Dict[str, Any]]:
        return [b.to_dict() for b in self.consensus.chain]

    def _consensus_mineBlock(self, params: Any) -> Dict[str, Any]:
        validator = params.get("validator_address", "0x4a8f9c1b2d3e4a5b6c7d8e9f0a1b2c3d4e5f6a7b")
        tx_hashes = params.get("tx_hashes", [])
        carbon_abated = float(params.get("carbon_abated_kg", 25.0))
        reward = float(params.get("reward_tokens", 100.0))
        
        block = self.consensus.mine_block(validator, tx_hashes, carbon_abated, reward)
        return block.to_dict()

    def _consensus_listCertificates(self, params: Any) -> List[Dict[str, Any]]:
        return [c.to_dict() for c in self.consensus.certificates]

    def _consensus_mintIrec(self, params: Any) -> Dict[str, Any]:
        node_id = params.get("node_id", "node-h100-scala-01")
        node_name = params.get("node_name", "AlphaCluster SXM5-8x")
        dc_id = params.get("datacenter_id", "DC_SCALA_FOR")
        energy_source = params.get("energy_source", "ONS Solar Corridor")
        mwh = float(params.get("megawatt_hours", 50.0))
        carbon = float(params.get("carbon_abated_kg", 1200.0))
        verifier = params.get("verifier", "ONS Brasil ESG Protocol")

        cert = self.consensus.mint_irec_certificate(node_id, node_name, dc_id, energy_source, mwh, carbon, verifier)
        return cert.to_dict()

    def _network_getOverview(self, params: Any) -> Dict[str, Any]:
        nodes = self.gpu_mgr.list_nodes()
        total_vram = sum(n.hardware.total_vram_gb for n in nodes)
        used_vram = sum(n.hardware.used_vram_gb for n in nodes)
        total_gpus = sum(n.hardware.count for n in nodes)
        total_power_kw = sum(n.telemetry.power_draw_watts for n in nodes) / 1000.0
        
        curtailed_zones = [z for z in self.grid_oracle.list_zones() if z.is_curtailment_active]
        total_curtailed_mw = sum(z.curtailed_surplus_mw for z in curtailed_zones)

        return {
            "network_name": "Data.Hive Decentralized Compute Subnet",
            "protocol_version": "v2.6.0-python",
            "chain_id": 20268,
            "block_height": self.consensus.latest_block.index,
            "latest_block_hash": self.consensus.latest_block.block_hash,
            "peers_count": len(self.p2p.list_peers()),
            "datacenters_count": len(self.dc_mgr.list_datacenters()),
            "gpu_nodes_count": len(nodes),
            "total_gpus": total_gpus,
            "total_vram_gb": total_vram,
            "allocated_vram_gb": used_vram,
            "free_vram_gb": total_vram - used_vram,
            "active_power_kw": round(total_power_kw, 2),
            "curtailed_renewable_surplus_mw": round(total_curtailed_mw, 1),
            "total_grid_tokens_minted": round(self.consensus.total_grid_minted, 2),
            "total_carbon_abated_kg": round(self.consensus.total_carbon_abated_kg, 2),
            "irec_certificates_count": len(self.consensus.certificates),
            "timestamp": time.time()
        }
