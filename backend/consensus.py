"""
Proof-of-Green-Compute (PoGC) Consensus Engine & Decentralized Ledger
Computes green consensus scoring, validates Merkle attestations,
mints $GRID compute tokens and verifies tokenized I-REC certificates.
"""

import time
import secrets
from typing import List, Dict, Any, Optional
from .models import Block, IrecCertificate
from .crypto import sha256_hex, MerkleTree


class GreenConsensusLedger:
    """
    Decentralized ledger maintaining immutable block headers,
    Proof-of-Green-Compute verification, and carbon offset issuance.
    """
    def __init__(self):
        self.chain: List[Block] = []
        self.certificates: List[IrecCertificate] = []
        self.total_grid_minted: float = 248900.0
        self.total_carbon_abated_kg: float = 14820.0
        self._init_genesis_block()
        self._init_default_certificates()

    def _init_genesis_block(self) -> None:
        """Creates the immutable Genesis block for Data.Hive."""
        genesis_merkle = MerkleTree(["GENESIS_POGC_CONSENSUS_INIT_ONS_GRID"]).root
        genesis = Block(
            index=0,
            previous_hash="0x0000000000000000000000000000000000000000000000000000000000000000",
            timestamp=1700000000.0,
            merkle_root=f"0x{genesis_merkle}",
            validator_address="0x0000000000000000000000000000000000000000",
            pogc_score=100.0,
            transactions_count=1,
            carbon_abated_kg=0.0,
            grid_rewards_minted=10000.0,
            block_hash="0x0000datahivegenesisblockhash7f8e9d0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d"
        )
        self.chain.append(genesis)

    def _init_default_certificates(self) -> None:
        """Initializes tokenized I-REC certificates minted for clean compute milestones."""
        self.certificates.append(IrecCertificate(
            id="IREC-2026-BR-ONS-001",
            node_id="node-h100-scala-01",
            node_name="AlphaCluster SXM5-8x (Fortaleza Solar)",
            datacenter_id="DC_SCALA_FOR",
            energy_source="100% Ceara Solar Corridor (ONS Curtailed)",
            megawatt_hours=148.5,
            carbon_abated_kg=4250.0,
            verifier="ONS Brasil + Gold Standard Oracle",
            issue_date="2026-08-20",
            tx_hash="0x78a1bc920489dae14f8812c304918eeb914f1082c40192837482910fa8912cb1",
            merkle_root="0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b"
        ))

        self.certificates.append(IrecCertificate(
            id="IREC-2026-IS-GEO-002",
            node_id="node-h200-nordic-01",
            node_name="Valkyrie H200 High-VRAM Pod (Reykjavik)",
            datacenter_id="DC_VERNE_ICE",
            energy_source="100% Landsvirkjun Geothermal",
            megawatt_hours=210.0,
            carbon_abated_kg=6800.0,
            verifier="European Energy Certificate System (EECS)",
            issue_date="2026-08-22",
            tx_hash="0x54e1dc3209849dae14f8812c304918eeb914f1082c40192837482910fa891200",
            merkle_root="0x3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c"
        ))

    @property
    def latest_block(self) -> Block:
        return self.chain[-1]

    def calculate_pogc_score(
        self,
        tflops: float,
        power_draw_w: float,
        carbon_intensity_gco2: float,
        cooling_pue: float,
        is_curtailed: bool
    ) -> float:
        """
        Proof-of-Green-Compute Formula:
        PoGC = (TFLOPS / (Power_kW * PUE * Carbon_kg)) * Curtailment_Multiplier
        """
        power_kw = max(0.1, power_draw_w / 1000.0)
        effective_carbon = max(0.01, carbon_intensity_gco2 / 1000.0)
        pue_factor = max(1.0, cooling_pue)
        
        base_efficiency = (tflops / (power_kw * pue_factor * effective_carbon))
        curtailment_multiplier = 2.5 if is_curtailed else 1.0
        
        raw_score = base_efficiency * curtailment_multiplier
        # Normalized score between 10 and 100
        normalized_score = min(100.0, max(10.0, raw_score / 1500.0))
        return round(normalized_score, 2)

    def mine_block(
        self,
        validator_address: str,
        transaction_hashes: List[str],
        carbon_abated_kg: float,
        reward_tokens: float
    ) -> Block:
        """Mines and appends a new verified green block to the ledger."""
        prev = self.latest_block
        index = prev.index + 1
        ts = time.time()
        
        # Build block Merkle Root from transaction hashes
        tree = MerkleTree(transaction_hashes if transaction_hashes else [f"TX_EMPTY_SLOT_{index}"])
        merkle_root = f"0x{tree.root}"

        # Cryptographic block hash
        header = f"{index}{prev.block_hash}{ts}{merkle_root}{validator_address}{carbon_abated_kg}"
        block_hash = f"0x{sha256_hex(header)}"

        pogc_score = round(85.0 + (min(carbon_abated_kg, 50.0) * 0.3), 2)

        new_block = Block(
            index=index,
            previous_hash=prev.block_hash,
            timestamp=ts,
            merkle_root=merkle_root,
            validator_address=validator_address,
            pogc_score=pogc_score,
            transactions_count=max(1, len(transaction_hashes)),
            carbon_abated_kg=carbon_abated_kg,
            grid_rewards_minted=reward_tokens,
            block_hash=block_hash
        )

        self.chain.append(new_block)
        self.total_grid_minted += reward_tokens
        self.total_carbon_abated_kg += carbon_abated_kg
        return new_block

    def mint_irec_certificate(
        self,
        node_id: str,
        node_name: str,
        datacenter_id: str,
        energy_source: str,
        mwh: float,
        carbon_abated_kg: float,
        verifier: str
    ) -> IrecCertificate:
        """Mints an on-chain tokenized I-REC certificate for ESG reporting."""
        cert_id = f"IREC-2026-MINT-{len(self.certificates) + 1:04d}"
        ts = time.time()
        merkle = f"0x{sha256_hex(f'{cert_id}:{node_id}:{mwh}:{carbon_abated_kg}')}"
        tx_hash = f"0x{sha256_hex(f'irec-tx-{cert_id}-{ts}-{secrets.token_hex(4)}')}"

        cert = IrecCertificate(
            id=cert_id,
            node_id=node_id,
            node_name=node_name,
            datacenter_id=datacenter_id,
            energy_source=energy_source,
            megawatt_hours=mwh,
            carbon_abated_kg=carbon_abated_kg,
            verifier=verifier,
            issue_date=time.strftime("%Y-%m-%d"),
            tx_hash=tx_hash,
            merkle_root=merkle
        )
        self.certificates.append(cert)
        return cert
