"""
AI Workload Splitter & Multi-Datacenter Distributed Process Orchestrator
Optimizes AI/ML job sharding across closed GPU subnets using real-time
telemetry, grid carbon intensity, and renewable curtailment surplus.
"""

import time
import math
import uuid
import secrets
from typing import List, Dict, Any, Optional
from .models import (
    WorkloadJob, WorkloadShard, WorkloadCategory, WorkloadParallelism,
    JobStatus, GpuNode
)
from .gpu_manager import GpuClusterManager
from .datacenter import DataCenterManager
from .smart_grid import SmartGridOracle
from .crypto import sha256_hex, generate_pogc_attestation


class AiWorkloadOrchestrator:
    """
    AI-driven process splitter that shards high-performance compute jobs
    across decentralized data centers and GPUs based on green telemetry.
    """
    def __init__(
        self,
        gpu_manager: GpuClusterManager,
        datacenter_manager: DataCenterManager,
        grid_oracle: SmartGridOracle
    ):
        self.gpu_manager = gpu_manager
        self.datacenter_manager = datacenter_manager
        self.grid_oracle = grid_oracle
        self.jobs: Dict[str, WorkloadJob] = {}
        self._init_default_jobs()

    def _init_default_jobs(self) -> None:
        """Initializes canonical distributed AI workload jobs."""
        
        # Job 1: Llama 3.1 70B Distributed QLoRA Fine-tuning
        job1_id = "JOB-LLM-70B-GREEN-001"
        shards1 = [
            WorkloadShard(
                shard_index=0,
                node_id="node-h100-scala-01",
                node_name="AlphaCluster SXM5-8x (Fortaleza Solar)",
                datacenter_id="DC_SCALA_FOR",
                role="Rank 0 (Master & Tensor Slices 0..3)",
                workload_pct=50.0,
                vram_allocated_gb=160,
                estimated_power_watts=2800.0,
                carbon_per_batch_gco2=14.8,
                green_multiplier=2.6
            ),
            WorkloadShard(
                shard_index=1,
                node_id="node-h200-nordic-01",
                node_name="Valkyrie H200 High-VRAM Pod (Reykjavik)",
                datacenter_id="DC_VERNE_ICE",
                role="Rank 1 (Pipeline Stage 1 & Slices 4..7)",
                workload_pct=50.0,
                vram_allocated_gb=160,
                estimated_power_watts=2600.0,
                carbon_per_batch_gco2=9.6,
                green_multiplier=2.2
            )
        ]

        attestation1 = generate_pogc_attestation(
            node_id="node-h100-scala-01",
            datacenter_id="DC_SCALA_FOR",
            vram_gb=320,
            tflops=32000.0,
            energy_source="SOLAR_CURTAILED",
            grid_carbon_gco2=18.5,
            cooling_pue=1.14
        )

        self.jobs[job1_id] = WorkloadJob(
            id=job1_id,
            title="Llama-3.3-70B Distributed QLoRA Financial Fine-Tuning",
            category=WorkloadCategory.LLM_DISTRIBUTED_TRAINING,
            target_vram_gb=320,
            estimated_compute_tflops=32032.0,
            batch_size=64,
            precision="BF16 + FlashAttention-3",
            parallelism_strategy=WorkloadParallelism.HYBRID_3D,
            allocated_shards=shards1,
            status=JobStatus.PROCESSING,
            cost_escrow_usd=420.0,
            grid_token_reward=680.0,
            carbon_avoided_kg_co2=84.2,
            energy_saved_pct=41.5,
            merkle_proof=attestation1["merkle_root"],
            tx_hash=attestation1["tx_hash"],
            progress_pct=68,
            ai_optimization_reasoning="Sharded across Fortaleza Solar (50% - capturing 1,450 MW solar curtailment) and Iceland Geothermal (50% - PUE 1.05 arctic cooling). RTT latency 89ms accommodated via asynchronous gradient all-reduce."
        )

        # Job 2: SDXL Batch Image Generation & Diffusion Upscaling
        job2_id = "JOB-SDXL-BATCH-002"
        shards2 = [
            WorkloadShard(
                shard_index=0,
                node_id="node-l40s-odata-01",
                node_name="Pampa AI Inference Pod L40S-8x",
                datacenter_id="DC_ODATA_RS",
                role="Data Parallel Worker A (Prompts 1..500)",
                workload_pct=60.0,
                vram_allocated_gb=96,
                estimated_power_watts=1400.0,
                carbon_per_batch_gco2=22.0,
                green_multiplier=2.1
            ),
            WorkloadShard(
                shard_index=1,
                node_id="node-rtx4090-switch-01",
                node_name="Mojave Micro-Batch RTX4090-8x",
                datacenter_id="DC_SWITCH_NV",
                role="Data Parallel Worker B (Prompts 501..1000)",
                workload_pct=40.0,
                vram_allocated_gb=48,
                estimated_power_watts=1100.0,
                carbon_per_batch_gco2=64.0,
                green_multiplier=1.9
            )
        ]

        attestation2 = generate_pogc_attestation(
            node_id="node-l40s-odata-01",
            datacenter_id="DC_ODATA_RS",
            vram_gb=144,
            tflops=8504.0,
            energy_source="WIND_CURTAILED",
            grid_carbon_gco2=22.0,
            cooling_pue=1.21
        )

        self.jobs[job2_id] = WorkloadJob(
            id=job2_id,
            title="Stable Diffusion XL 10,000-Prompt Batch Rendering",
            category=WorkloadCategory.DIFFUSION_BATCH,
            target_vram_gb=144,
            estimated_compute_tflops=8504.0,
            batch_size=128,
            precision="FP16 / TensorRT",
            parallelism_strategy=WorkloadParallelism.DATA_PARALLEL,
            allocated_shards=shards2,
            status=JobStatus.COMPLETED,
            cost_escrow_usd=165.0,
            grid_token_reward=280.0,
            carbon_avoided_kg_co2=36.4,
            energy_saved_pct=34.0,
            merkle_proof=attestation2["merkle_root"],
            tx_hash=attestation2["tx_hash"],
            progress_pct=100,
            completed_at=time.time() - 3600.0,
            ai_optimization_reasoning="Dispatched to Rio Grande do Sul Wind Belt capturing night wind surplus + Nevada Solar BESS array. Zero transmission congestion."
        )

    def get_job(self, job_id: str) -> Optional[WorkloadJob]:
        return self.jobs.get(job_id)

    def list_jobs(self) -> List[WorkloadJob]:
        return list(self.jobs.values())

    def plan_optimal_sharding(
        self,
        title: str,
        category: WorkloadCategory,
        required_vram_gb: int,
        batch_size: int = 32,
        precision: str = "BF16",
        parallelism_strategy: Optional[WorkloadParallelism] = None
    ) -> Dict[str, Any]:
        """
        AI Telemetry-Aware Sharding Optimization:
        Evaluates candidate GPU nodes across data centers by combining:
        1. Green score (curtailment bonus + low carbon intensity)
        2. Thermal margin and cooling PUE
        3. Available VRAM capacity
        4. Interconnect latency for synchronization
        """
        nodes = self.gpu_manager.list_nodes()
        online_nodes = [n for n in nodes if n.status == "ONLINE"]

        if not online_nodes:
            raise ValueError("No online GPU nodes available in closed network")

        # Score nodes based on multi-objective optimization function
        scored_nodes = []
        for node in online_nodes:
            available_vram = node.hardware.total_vram_gb - node.hardware.used_vram_gb
            if available_vram <= 0:
                continue

            dc = self.datacenter_manager.get_datacenter(node.datacenter_id)
            pue = dc.pue if dc else 1.2
            
            # Green factor
            carbon = max(5.0, node.energy.grid_carbon_intensity_gco2_kwh)
            curtailment_bonus = 2.5 if node.energy.is_curtailed_surplus else 1.0
            
            # Thermal factor
            thermal_score = max(0.1, node.telemetry.thermal_margin_c / 40.0)
            
            # Composite optimization fitness
            green_index = (100.0 / (carbon * pue)) * curtailment_bonus
            composite_score = (green_index * 0.45) + (thermal_score * 0.25) + (node.staking.reputation_score * 0.30)
            
            scored_nodes.append({
                "node": node,
                "score": composite_score,
                "green_index": green_index,
                "available_vram": available_vram,
                "pue": pue,
                "is_curtailed": node.energy.is_curtailed_surplus
            })

        # Sort highest fitness first
        scored_nodes.sort(key=lambda x: x["score"], reverse=True)

        if not scored_nodes:
            raise ValueError(f"Insufficient VRAM available for {required_vram_gb} GB requirement")

        # Select nodes to satisfy required VRAM
        selected_shards: List[WorkloadShard] = []
        allocated_vram_total = 0
        remaining_vram = required_vram_gb
        
        # Decide parallelism strategy if not specified
        if not parallelism_strategy:
            if required_vram_gb > 256:
                parallelism_strategy = WorkloadParallelism.HYBRID_3D
            elif category == WorkloadCategory.DIFFUSION_BATCH:
                parallelism_strategy = WorkloadParallelism.DATA_PARALLEL
            else:
                parallelism_strategy = WorkloadParallelism.TENSOR_PARALLEL

        for idx, entry in enumerate(scored_nodes):
            if remaining_vram <= 0:
                break
            
            node: GpuNode = entry["node"]
            vram_to_take = min(remaining_vram, entry["available_vram"])
            pct = round((vram_to_take / required_vram_gb) * 100.0, 1)
            
            role_label = f"Master Tensor Rank 0" if idx == 0 else f"Worker Shard {idx} (Pipeline Stage {idx})"
            
            shard = WorkloadShard(
                shard_index=idx,
                node_id=node.id,
                node_name=node.name,
                datacenter_id=node.datacenter_id,
                role=role_label,
                workload_pct=pct,
                vram_allocated_gb=vram_to_take,
                estimated_power_watts=round(node.telemetry.power_draw_watts * (pct / 100.0), 1),
                carbon_per_batch_gco2=node.energy.grid_carbon_intensity_gco2_kwh,
                green_multiplier=node.energy.green_reward_multiplier
            )
            selected_shards.append(shard)
            allocated_vram_total += vram_to_take
            remaining_vram -= vram_to_take

        if allocated_vram_total < required_vram_gb:
            raise ValueError(f"Could only allocate {allocated_vram_total} GB out of required {required_vram_gb} GB")

        # Reasoning explanation
        participating_dc_names = [s.datacenter_id for s in selected_shards]
        reasoning = (
            f"AI Telemetry Optimizer allocated {len(selected_shards)} shards across "
            f"green subnets [{', '.join(participating_dc_names)}]. "
            f"Prioritized curtailed solar/wind capacity with high thermal margins and lowest PUE."
        )

        return {
            "title": title,
            "category": category,
            "required_vram_gb": required_vram_gb,
            "batch_size": batch_size,
            "precision": precision,
            "parallelism_strategy": parallelism_strategy,
            "shards": selected_shards,
            "reasoning": reasoning,
            "estimated_cost_usd": round(required_vram_gb * 1.15, 2),
            "estimated_grid_reward": round(required_vram_gb * 2.2, 2),
            "carbon_avoided_kg": round((required_vram_gb * 0.28), 1),
            "energy_saved_pct": 38.5
        }

    def dispatch_job(
        self,
        title: str,
        category: WorkloadCategory,
        required_vram_gb: int,
        batch_size: int = 32,
        precision: str = "BF16",
        parallelism_strategy: Optional[WorkloadParallelism] = None
    ) -> WorkloadJob:
        """
        Executes job creation, locks compute budget in escrow,
        allocates hardware VRAM, and commits Merkle state root.
        """
        plan = self.plan_optimal_sharding(
            title=title,
            category=category,
            required_vram_gb=required_vram_gb,
            batch_size=batch_size,
            precision=precision,
            parallelism_strategy=parallelism_strategy
        )

        # Allocate hardware VRAM on physical nodes
        for shard in plan["shards"]:
            self.gpu_manager.allocate_vram(shard.node_id, shard.vram_allocated_gb)

        job_id = f"JOB-{secrets.token_hex(4).upper()}"
        primary_shard = plan["shards"][0]
        
        attestation = generate_pogc_attestation(
            node_id=primary_shard.node_id,
            datacenter_id=primary_shard.datacenter_id,
            vram_gb=required_vram_gb,
            tflops=12000.0,
            energy_source="SMART_GRID_OPTIMIZED",
            grid_carbon_gco2=primary_shard.carbon_per_batch_gco2,
            cooling_pue=1.12
        )

        job = WorkloadJob(
            id=job_id,
            title=title,
            category=category,
            target_vram_gb=required_vram_gb,
            estimated_compute_tflops=12400.0,
            batch_size=batch_size,
            precision=precision,
            parallelism_strategy=plan["parallelism_strategy"],
            allocated_shards=plan["shards"],
            status=JobStatus.PROCESSING,
            cost_escrow_usd=plan["estimated_cost_usd"],
            grid_token_reward=plan["estimated_grid_reward"],
            carbon_avoided_kg_co2=plan["carbon_avoided_kg"],
            energy_saved_pct=plan["energy_saved_pct"],
            merkle_proof=attestation["merkle_root"],
            tx_hash=attestation["tx_hash"],
            progress_pct=15,
            ai_optimization_reasoning=plan["reasoning"]
        )

        self.jobs[job_id] = job
        return job

    def complete_job(self, job_id: str) -> WorkloadJob:
        """Completes a job and frees allocated VRAM."""
        job = self.get_job(job_id)
        if not job:
            raise ValueError(f"Job {job_id} not found")

        for shard in job.allocated_shards:
            self.gpu_manager.release_vram(shard.node_id, shard.vram_allocated_gb)

        job.status = JobStatus.COMPLETED
        job.progress_pct = 100
        job.completed_at = time.time()
        return job
