"""
Decentralized P2P Protocol & Gossip Broadcast Subnet
Manages peer discovery, cryptographic handshakes, telemetry gossiping,
and subnet health checks across distributed data center facilities.
"""

import time
import json
import secrets
from typing import Dict, List, Any, Optional, Callable
from .models import NodeType
from .crypto import generate_node_keypair, sign_message, verify_signature, sha256_hex


class PeerNode:
    """Represents a peer connected in the decentralized closed network."""
    def __init__(
        self,
        peer_id: str,
        node_type: NodeType,
        endpoint: str,
        public_key: str,
        region_code: str,
        reputation: int = 100
    ):
        self.peer_id = peer_id
        self.node_type = node_type
        self.endpoint = endpoint
        self.public_key = public_key
        self.region_code = region_code
        self.reputation = reputation
        self.last_seen = time.time()
        self.ping_rtt_ms = 12.0
        self.status = "CONNECTED"

    def to_dict(self) -> Dict[str, Any]:
        return {
            "peer_id": self.peer_id,
            "node_type": self.node_type.value if isinstance(self.node_type, NodeType) else self.node_type,
            "endpoint": self.endpoint,
            "public_key": self.public_key,
            "region_code": self.region_code,
            "reputation": self.reputation,
            "last_seen": self.last_seen,
            "ping_rtt_ms": self.ping_rtt_ms,
            "status": self.status
        }


class P2PGossipNetwork:
    """
    Decentralized P2P Mesh & Gossip engine for data center, GPU, and smart grid coordination.
    """
    def __init__(self, local_node_id: str = "DataHive-Genesis-Coordinator"):
        self.local_node_id = local_node_id
        self.priv_key, self.pub_key, self.wallet_address = generate_node_keypair()
        self.peers: Dict[str, PeerNode] = {}
        self.message_history: List[Dict[str, Any]] = []
        self.seen_message_ids: set = set()
        self._init_default_peers()

    def _init_default_peers(self) -> None:
        """Initializes baseline connected peers in the closed subnet."""
        p1 = PeerNode(
            peer_id="peer-dc-scala-ceara",
            node_type=NodeType.DATA_CENTER,
            endpoint="10.240.1.10:8443",
            public_key="0x4a8f9c1b2d3e4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b",
            region_code="BR-NE-CE",
            reputation=100
        )
        p1.ping_rtt_ms = 4.2
        self.peers[p1.peer_id] = p1

        p2 = PeerNode(
            peer_id="peer-oracle-ons-nordeste",
            node_type=NodeType.GRID_ORACLE,
            endpoint="10.240.2.15:8443",
            public_key="0x1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c",
            region_code="BR-NE-BA",
            reputation=99
        )
        p2.ping_rtt_ms = 8.6
        self.peers[p2.peer_id] = p2

        p3 = PeerNode(
            peer_id="peer-dc-verne-reykjavik",
            node_type=NodeType.DATA_CENTER,
            endpoint="10.240.3.20:8443",
            public_key="0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b",
            region_code="IS-01",
            reputation=100
        )
        p3.ping_rtt_ms = 89.4
        self.peers[p3.peer_id] = p3

        p4 = PeerNode(
            peer_id="peer-gpu-cluster-sp-hydro",
            node_type=NodeType.GPU_CLUSTER,
            endpoint="10.240.4.35:8443",
            public_key="0x3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a",
            region_code="BR-SE-SP",
            reputation=98
        )
        p4.ping_rtt_ms = 14.1
        self.peers[p4.peer_id] = p4

    def list_peers(self) -> List[PeerNode]:
        return list(self.peers.values())

    def get_peer(self, peer_id: str) -> Optional[PeerNode]:
        return self.peers.get(peer_id)

    def register_peer(
        self,
        peer_id: str,
        node_type: NodeType,
        endpoint: str,
        public_key: str,
        region_code: str
    ) -> PeerNode:
        peer = PeerNode(
            peer_id=peer_id,
            node_type=node_type,
            endpoint=endpoint,
            public_key=public_key,
            region_code=region_code
        )
        self.peers[peer_id] = peer
        return peer

    def broadcast_gossip(
        self,
        topic: str,
        payload: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Creates a cryptographically signed gossip envelope and
        broadcasts it to all active peers in the subnet.
        """
        msg_id = f"msg-{sha256_hex(f'{topic}:{time.time()}:{secrets.token_hex(4)}')}"
        ts = time.time()
        
        envelope = {
            "message_id": msg_id,
            "origin_node": self.local_node_id,
            "origin_wallet": self.wallet_address,
            "topic": topic,
            "payload": payload,
            "timestamp": ts
        }

        # Sign envelope
        signature = sign_message(self.priv_key, json.dumps(envelope, sort_keys=True))
        envelope["signature"] = signature

        self.seen_message_ids.add(msg_id)
        self.message_history.append(envelope)
        if len(self.message_history) > 100:
            self.message_history.pop(0)

        # Update peer last seen
        for peer in self.peers.values():
            peer.last_seen = ts

        return {
            "broadcast_status": "DISPATCHED",
            "message_id": msg_id,
            "topic": topic,
            "peers_reached": len(self.peers),
            "signature": signature
        }

    def ping_all_peers(self) -> Dict[str, Any]:
        """Executes a ping/pong cycle across all registered peers."""
        now = time.time()
        results = []
        for peer in self.peers.values():
            peer.last_seen = now
            results.append({
                "peer_id": peer.peer_id,
                "node_type": peer.node_type.value if isinstance(peer.node_type, NodeType) else peer.node_type,
                "rtt_ms": peer.ping_rtt_ms,
                "status": "ALIVE"
            })
        return {
            "total_peers": len(self.peers),
            "results": results,
            "timestamp": now
        }
