"""
Core Data Models for Decentralized Data Center, GPU, and Smart Grid Network
"""

from dataclasses import dataclass, field, asdict
from enum import Enum
from typing import List, Dict, Optional, Any
import time
import json
import uuid


class NodeType(str, Enum):
    DATA_CENTER = "DATA_CENTER"
    GPU_CLUSTER = "GPU_CLUSTER"
    GRID_ORACLE = "GRID_ORACLE"
    VALIDATOR = "VALIDATOR"
    CLIENT = "CLIENT"


class EnergySourceType(str, Enum):
    SOLAR = "SOLAR"
    WIND = "WIND"
    HYDRO = "HYDRO"
    GEOTHERMAL = "GEOTHERMAL"
    BIOMASS = "BIOMASS"
    MIXED_GRID = "MIXED_GRID"


class GpuModel(str, Enum):
    NVIDIA_H100_SXM5 = "NVIDIA H100 SXM5 (80GB)"
    NVIDIA_H200_SXM = "NVIDIA H200 SXM (141GB)"
    NVIDIA_A100_80GB = "NVIDIA A100 Tensor Core (80GB)"
    NVIDIA_RTX_4090 = "NVIDIA RTX 4090 (24GB)"
    NVIDIA_L40S_48GB = "NVIDIA L40S (48GB)"


class WorkloadCategory(str, Enum):
    LLM_DISTRIBUTED_TRAINING = "LLM_DISTRIBUTED_TRAINING"
    LLM_SHARDED_INFERENCE = "LLM_SHARDED_INFERENCE"
    DIFFUSION_BATCH = "DIFFUSION_BATCH"
    BIOMOLECULAR_SIM = "BIOMOLECULAR_SIM"
    RAYTRACING_RENDER = "RAYTRACING_RENDER"


class WorkloadParallelism(str, Enum):
    TENSOR_PARALLEL = "TENSOR_PARALLEL"
    PIPELINE_PARALLEL = "PIPELINE_PARALLEL"
    DATA_PARALLEL = "DATA_PARALLEL"
    HYBRID_3D = "HYBRID_3D"


class JobStatus(str, Enum):
    QUEUED = "QUEUED"
    SCHEDULED = "SCHEDULED"
    PROCESSING = "PROCESSING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
    SLASHED = "SLASHED"


@dataclass
class GeoLocation:
    city: str
    state: str
    country: str
    lat: float
    lng: float
    region_code: str

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class HardwareSpec:
    model: str
    count: int
    total_vram_gb: int
    used_vram_gb: int = 0
    fp16_tflops: float = 0.0
    pcie_bandwidth_gbps: float = 900.0
    interconnect: str = "NVLink 4.0"
    tdp_watts_per_gpu: int = 700

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class TelemetryReading:
    gpu_utilization_pct: float
    core_clock_mhz: int
    power_draw_watts: float
    max_power_watts: float
    temperature_c: float
    fan_speed_pct: float
    thermal_margin_c: float
    is_throttling: bool
    latency_ms: float
    updated_at: float = field(default_factory=time.time)

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class ClimateCooling:
    ambient_temp_c: float
    ambient_humidity_pct: float
    wind_speed_ms: float
    cooling_factor_pue: float  # Power Usage Effectiveness (e.g. 1.10)
    cooling_energy_cost_factor: float

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class EnergyContract:
    source_type: EnergySourceType
    energy_partner: str
    grid_carbon_intensity_gco2_kwh: float
    energy_spot_price_mwh_usd: float
    is_curtailed_surplus: bool
    curtailed_surplus_mwh: float
    battery_soc_pct: float
    green_reward_multiplier: float

    def to_dict(self) -> Dict[str, Any]:
        return {
            "source_type": self.source_type.value if isinstance(self.source_type, EnergySourceType) else self.source_type,
            "energy_partner": self.energy_partner,
            "grid_carbon_intensity_gco2_kwh": self.grid_carbon_intensity_gco2_kwh,
            "energy_spot_price_mwh_usd": self.energy_spot_price_mwh_usd,
            "is_curtailed_surplus": self.is_curtailed_surplus,
            "curtailed_surplus_mwh": self.curtailed_surplus_mwh,
            "battery_soc_pct": self.battery_soc_pct,
            "green_reward_multiplier": self.green_reward_multiplier,
        }


@dataclass
class StakingBond:
    staked_grid_tokens: float
    reputation_score: int = 100
    total_jobs_executed: int = 0
    slashing_events: int = 0
    pogc_streak: int = 1

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class GpuNode:
    id: str
    name: str
    ens_name: str
    datacenter_id: str
    wallet_address: str
    public_key: str
    status: str  # ONLINE, ACTIVE_COMPUTE, THROTTLED, OFFLINE
    location: GeoLocation
    hardware: HardwareSpec
    telemetry: TelemetryReading
    climate: ClimateCooling
    energy: EnergyContract
    staking: StakingBond

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "ens_name": self.ens_name,
            "datacenter_id": self.datacenter_id,
            "wallet_address": self.wallet_address,
            "public_key": self.public_key,
            "status": self.status,
            "location": self.location.to_dict(),
            "hardware": self.hardware.to_dict(),
            "telemetry": self.telemetry.to_dict(),
            "climate": self.climate.to_dict(),
            "energy": self.energy.to_dict(),
            "staking": self.staking.to_dict(),
        }


@dataclass
class DataCenter:
    id: str
    name: str
    tier: str  # Tier III, Tier IV, Modular Edge
    operator: str
    location: GeoLocation
    total_capacity_mw: float
    active_load_mw: float
    pue: float
    cooling_type: str  # Direct Liquid, Evaporative, Free-Air
    primary_energy_source: EnergySourceType
    grid_connection_kv: float
    ons_substation_id: str
    interconnect_latency_ms: Dict[str, float] = field(default_factory=dict)
    active_nodes_count: int = 0

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "tier": self.tier,
            "operator": self.operator,
            "location": self.location.to_dict(),
            "total_capacity_mw": self.total_capacity_mw,
            "active_load_mw": self.active_load_mw,
            "pue": self.pue,
            "cooling_type": self.cooling_type,
            "primary_energy_source": self.primary_energy_source.value if isinstance(self.primary_energy_source, EnergySourceType) else self.primary_energy_source,
            "grid_connection_kv": self.grid_connection_kv,
            "ons_substation_id": self.ons_substation_id,
            "interconnect_latency_ms": self.interconnect_latency_ms,
            "active_nodes_count": self.active_nodes_count,
        }


@dataclass
class SmartGridZone:
    zone_id: str
    grid_operator: str  # ONS (Brazil), CAISO (California), ERCOT (Texas), NordPool (Nordics)
    region_name: str
    total_generation_mw: float
    renewable_generation_mw: float
    curtailed_surplus_mw: float
    is_curtailment_active: bool
    carbon_intensity_gco2_kwh: float
    marginal_clearing_price_usd_mwh: float
    solar_capacity_mw: float
    wind_capacity_mw: float
    hydro_capacity_mw: float
    updated_at: float = field(default_factory=time.time)

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class WorkloadShard:
    shard_index: int
    node_id: str
    node_name: str
    datacenter_id: str
    role: str  # Master Rank 0, Tensor Head 1, Pipeline Stage 2, etc.
    workload_pct: float
    vram_allocated_gb: int
    estimated_power_watts: float
    carbon_per_batch_gco2: float
    green_multiplier: float

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class WorkloadJob:
    id: str
    title: str
    category: WorkloadCategory
    target_vram_gb: int
    estimated_compute_tflops: float
    batch_size: int
    precision: str
    parallelism_strategy: WorkloadParallelism
    allocated_shards: List[WorkloadShard]
    status: JobStatus
    cost_escrow_usd: float
    grid_token_reward: float
    carbon_avoided_kg_co2: float
    energy_saved_pct: float
    merkle_proof: str
    tx_hash: str
    progress_pct: int = 0
    created_at: float = field(default_factory=time.time)
    completed_at: Optional[float] = None
    ai_optimization_reasoning: str = ""

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "title": self.title,
            "category": self.category.value if isinstance(self.category, WorkloadCategory) else self.category,
            "target_vram_gb": self.target_vram_gb,
            "estimated_compute_tflops": self.estimated_compute_tflops,
            "batch_size": self.batch_size,
            "precision": self.precision,
            "parallelism_strategy": self.parallelism_strategy.value if isinstance(self.parallelism_strategy, WorkloadParallelism) else self.parallelism_strategy,
            "allocated_shards": [s.to_dict() for s in self.allocated_shards],
            "status": self.status.value if isinstance(self.status, JobStatus) else self.status,
            "cost_escrow_usd": self.cost_escrow_usd,
            "grid_token_reward": self.grid_token_reward,
            "carbon_avoided_kg_co2": self.carbon_avoided_kg_co2,
            "energy_saved_pct": self.energy_saved_pct,
            "merkle_proof": self.merkle_proof,
            "tx_hash": self.tx_hash,
            "progress_pct": self.progress_pct,
            "created_at": self.created_at,
            "completed_at": self.completed_at,
            "ai_optimization_reasoning": self.ai_optimization_reasoning,
        }


@dataclass
class Block:
    index: int
    previous_hash: str
    timestamp: float
    merkle_root: str
    validator_address: str
    pogc_score: float
    transactions_count: int
    carbon_abated_kg: float
    grid_rewards_minted: float
    block_hash: str

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


@dataclass
class IrecCertificate:
    id: str
    node_id: str
    node_name: str
    datacenter_id: str
    energy_source: str
    megawatt_hours: float
    carbon_abated_kg: float
    verifier: str
    issue_date: str
    tx_hash: str
    merkle_root: str

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)
