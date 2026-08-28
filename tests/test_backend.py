"""
Unit and Integration Tests for Data.Hive Decentralized Python Subnet
"""

import unittest
import sys
import os

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.models import WorkloadCategory, WorkloadParallelism, NodeType
from backend.crypto import MerkleTree, generate_node_keypair, sign_message, verify_signature, sha256_hex
from backend.p2p import P2PGossipNetwork
from backend.gpu_manager import GpuClusterManager
from backend.datacenter import DataCenterManager
from backend.smart_grid import SmartGridOracle
from backend.consensus import GreenConsensusLedger
from backend.orchestrator import AiWorkloadOrchestrator
from backend.rpc_handler import JsonRpcHandler


class TestCryptoAndMerkle(unittest.TestCase):
    def test_keypair_generation(self):
        priv, pub, addr = generate_node_keypair()
        self.assertEqual(len(priv), 64)
        self.assertTrue(addr.startswith("0x"))
        self.assertEqual(len(addr), 42)

    def test_signature(self):
        priv, pub, addr = generate_node_keypair()
        msg = "DataHive-Proof-of-Green-Compute-Attestation"
        sig = sign_message(priv, msg)
        self.assertTrue(sig.startswith("0x"))
        self.assertTrue(verify_signature(pub, msg, sig))

    def test_merkle_tree(self):
        leaves = ["leaf1_telemetry", "leaf2_energy", "leaf3_sla", "leaf4_pue"]
        tree = MerkleTree(leaves)
        self.assertIsNotNone(tree.root)
        self.assertEqual(len(tree.root), 64)

        # Proof check
        leaf0_hash = sha256_hex("leaf1_telemetry")
        proof0 = tree.get_proof(0)
        self.assertTrue(MerkleTree.verify_proof(leaf0_hash, proof0, tree.root))


class TestSmartGridAndGpu(unittest.TestCase):
    def setUp(self):
        self.grid = SmartGridOracle()
        self.gpu_mgr = GpuClusterManager()
        self.dc_mgr = DataCenterManager()

    def test_curtailment_trigger(self):
        zone = self.grid.trigger_curtailment_event("ONS_BAHIA_SOLAR", surplus_mw=2500.0)
        self.assertTrue(zone.is_curtailment_active)
        self.assertEqual(zone.curtailed_surplus_mw, 2500.0)
        self.assertLess(zone.marginal_clearing_price_usd_mwh, 10.0)

    def test_gpu_nodes(self):
        nodes = self.gpu_mgr.list_nodes()
        self.assertGreaterEqual(len(nodes), 5)
        node = self.gpu_mgr.get_node("node-h100-scala-01")
        self.assertIsNotNone(node)
        self.assertEqual(node.hardware.count, 8)

    def test_vram_allocation(self):
        node_id = "node-h100-scala-01"
        node = self.gpu_mgr.get_node(node_id)
        prev_used = node.hardware.used_vram_gb
        success = self.gpu_mgr.allocate_vram(node_id, 32)
        self.assertTrue(success)
        self.assertEqual(node.hardware.used_vram_gb, prev_used + 32)
        self.gpu_mgr.release_vram(node_id, 32)
        self.assertEqual(node.hardware.used_vram_gb, prev_used)


class TestOrchestratorAndConsensus(unittest.TestCase):
    def setUp(self):
        self.p2p = P2PGossipNetwork()
        self.gpu_mgr = GpuClusterManager()
        self.dc_mgr = DataCenterManager()
        self.grid = SmartGridOracle()
        self.consensus = GreenConsensusLedger()
        self.orch = AiWorkloadOrchestrator(self.gpu_mgr, self.dc_mgr, self.grid)
        self.rpc = JsonRpcHandler(self.p2p, self.gpu_mgr, self.dc_mgr, self.grid, self.consensus, self.orch)

    def test_workload_plan_and_dispatch(self):
        plan = self.orch.plan_optimal_sharding(
            title="Test QLoRA Job",
            category=WorkloadCategory.LLM_DISTRIBUTED_TRAINING,
            required_vram_gb=128
        )
        self.assertGreater(len(plan["shards"]), 0)
        self.assertIn("reasoning", plan)

        job = self.orch.dispatch_job(
            title="Test QLoRA Job",
            category=WorkloadCategory.LLM_DISTRIBUTED_TRAINING,
            required_vram_gb=128
        )
        self.assertEqual(job.status.value, "PROCESSING")
        self.assertTrue(job.merkle_proof.startswith("0x"))

        # Complete and verify block mining
        completed = self.orch.complete_job(job.id)
        self.assertEqual(completed.status.value, "COMPLETED")

    def test_json_rpc(self):
        req = {
            "jsonrpc": "2.0",
            "method": "network_getOverview",
            "params": {},
            "id": 42
        }
        res = self.rpc.execute(req)
        self.assertEqual(res["id"], 42)
        self.assertIn("result", res)
        self.assertEqual(res["result"]["chain_id"], 20268)


if __name__ == "__main__":
    unittest.main()
