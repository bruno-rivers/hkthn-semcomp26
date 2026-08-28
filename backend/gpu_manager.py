"""
GPU Cluster & Hardware Telemetry Subsystem
Manages GPU node lifecycle, VRAM allocation, dynamic frequency scaling,
real-time thermal telemetry, and Proof-of-Green-Compute attestation.
"""

import time
import random
from typing import Dict, List, Optional, Tuple, Any
from .models import (
    GpuNode, HardwareSpec, TelemetryReading, ClimateCooling,
    EnergyContract, StakingBond, GeoLocation, EnergySourceType, GpuModel
)
from .crypto import generate_node_keypair, generate_pogc_attestation


class GpuClusterManager:
    """
    Decentralized GPU node manager and telemetry monitor across closed subnets.
    """
    def __init__(self):
        self.nodes: Dict[str, GpuNode] = {}
        self._init_default_nodes()

    def _init_default_nodes(self) -> None:
        """Initializes canonical GPU compute clusters situated in green data centers."""
        
        # Node 1: 8x H100 SXM5 in Scala Fortaleza (Solar Curtailed)
        priv1, pub1, addr1 = generate_node_keypair()
        self.nodes["node-h100-scala-01"] = GpuNode(
            id="node-h100-scala-01",
            name="AlphaCluster SXM5-8x",
            ens_name="fortaleza-solar-h100.aether.eth",
            datacenter_id="DC_SCALA_FOR",
            wallet_address=addr1,
            public_key=pub1,
            status="ONLINE",
            location=GeoLocation(
                city="Fortaleza",
                state="Ceara",
                country="Brazil",
                lat=-3.7327,
                lng=-38.5270,
                region_code="BR-NE-CE"
            ),
            hardware=HardwareSpec(
                model=GpuModel.NVIDIA_H100_SXM5.value,
                count=8,
                total_vram_gb=640,  # 8 x 80GB
                used_vram_gb=128,
                fp16_tflops=15832.0,
                pcie_bandwidth_gbps=900.0,
                interconnect="NVLink 4 (900 GB/s Bi-directional)",
                tdp_watts_per_gpu=700
            ),
            telemetry=TelemetryReading(
                gpu_utilization_pct=42.0,
                core_clock_mhz=1980,
                power_draw_watts=2840.0,
                max_power_watts=5600.0,
                temperature_c=54.2,
                fan_speed_pct=52.0,
                thermal_margin_c=30.8,
                is_throttling=False,
                latency_ms=12.4
            ),
            climate=ClimateCooling(
                ambient_temp_c=29.0,
                ambient_humidity_pct=68.0,
                wind_speed_ms=6.8,
                cooling_factor_pue=1.14,
                cooling_energy_cost_factor=1.02
            ),
            energy=EnergyContract(
                source_type=EnergySourceType.SOLAR,
                energy_partner="Enel Green Power / ONS Solar Corridor",
                grid_carbon_intensity_gco2_kwh=18.5,
                energy_spot_price_mwh_usd=14.20,
                is_curtailed_surplus=True,
                curtailed_surplus_mwh=1450.0,
                battery_soc_pct=94.0,
                green_reward_multiplier=2.6
            ),
            staking=StakingBond(
                staked_grid_tokens=50000.0,
                reputation_score=99,
                total_jobs_executed=1420,
                slashing_events=0,
                pogc_streak=84
            )
        )

        # Node 2: 8x H200 SXM in Verne Global Iceland (Geothermal Free Cooling)
        priv2, pub2, addr2 = generate_node_keypair()
        self.nodes["node-h200-nordic-01"] = GpuNode(
            id="node-h200-nordic-01",
            name="Valkyrie H200 High-VRAM Pod",
            ens_name="reykjavik-geothermal.aether.eth",
            datacenter_id="DC_VERNE_ICE",
            wallet_address=addr2,
            public_key=pub2,
            status="ONLINE",
            location=GeoLocation(
                city="Keflavik",
                state="Reykjanes",
                country="Iceland",
                lat=63.9850,
                lng=-22.5583,
                region_code="IS-01"
            ),
            hardware=HardwareSpec(
                model=GpuModel.NVIDIA_H200_SXM.value,
                count=8,
                total_vram_gb=1128,  # 8 x 141GB HBM3e
                used_vram_gb=282,
                fp16_tflops=16200.0,
                pcie_bandwidth_gbps=900.0,
                interconnect="NVLink 4 / Quantum-2 InfiniBand",
                tdp_watts_per_gpu=700
            ),
            telemetry=TelemetryReading(
                gpu_utilization_pct=65.0,
                core_clock_mhz=2040,
                power_draw_watts=3400.0,
                max_power_watts=5600.0,
                temperature_c=41.8,  # Arctic cooled
                fan_speed_pct=28.0,
                thermal_margin_c=43.2,
                is_throttling=False,
                latency_ms=18.6
            ),
            climate=ClimateCooling(
                ambient_temp_c=4.2,
                ambient_humidity_pct=72.0,
                wind_speed_ms=11.2,
                cooling_factor_pue=1.05,
                cooling_energy_cost_factor=0.92
            ),
            energy=EnergyContract(
                source_type=EnergySourceType.GEOTHERMAL,
                energy_partner="Landsvirkjun Basalt Zero-Carbon",
                grid_carbon_intensity_gco2_kwh=12.0,
                energy_spot_price_mwh_usd=28.00,
                is_curtailed_surplus=False,
                curtailed_surplus_mwh=340.0,
                battery_soc_pct=100.0,
                green_reward_multiplier=2.2
            ),
            staking=StakingBond(
                staked_grid_tokens=80000.0,
                reputation_score=100,
                total_jobs_executed=2180,
                slashing_events=0,
                pogc_streak=120
            )
        )

        # Node 3: 16x A100 80GB in Equinix Sao Paulo (Hydro Base)
        priv3, pub3, addr3 = generate_node_keypair()
        self.nodes["node-a100-equinix-01"] = GpuNode(
            id="node-a100-equinix-01",
            name="Paulista TensorGrid A100-16x",
            ens_name="sp-equinix-hydro.aether.eth",
            datacenter_id="DC_EQUINIX_SP",
            wallet_address=addr3,
            public_key=pub3,
            status="ONLINE",
            location=GeoLocation(
                city="Santana de Parnaiba",
                state="Sao Paulo",
                country="Brazil",
                lat=-23.4439,
                lng=-46.8831,
                region_code="BR-SE-SP"
            ),
            hardware=HardwareSpec(
                model=GpuModel.NVIDIA_A100_80GB.value,
                count=16,
                total_vram_gb=1280,  # 16 x 80GB
                used_vram_gb=640,
                fp16_tflops=9984.0,
                pcie_bandwidth_gbps=600.0,
                interconnect="NVLink 3 (600 GB/s)",
                tdp_watts_per_gpu=400
            ),
            telemetry=TelemetryReading(
                gpu_utilization_pct=78.0,
                core_clock_mhz=1410,
                power_draw_watts=4980.0,
                max_power_watts=6400.0,
                temperature_c=63.5,
                fan_speed_pct=68.0,
                thermal_margin_c=21.5,
                is_throttling=False,
                latency_ms=8.2
            ),
            climate=ClimateCooling(
                ambient_temp_c=24.5,
                ambient_humidity_pct=60.0,
                wind_speed_ms=3.4,
                cooling_factor_pue=1.28,
                cooling_energy_cost_factor=1.12
            ),
            energy=EnergyContract(
                source_type=EnergySourceType.HYDRO,
                energy_partner="Itaipu Binacional / Cesp Hydro",
                grid_carbon_intensity_gco2_kwh=24.0,
                energy_spot_price_mwh_usd=22.50,
                is_curtailed_surplus=False,
                curtailed_surplus_mwh=0.0,
                battery_soc_pct=88.0,
                green_reward_multiplier=1.8
            ),
            staking=StakingBond(
                staked_grid_tokens=40000.0,
                reputation_score=98,
                total_jobs_executed=950,
                slashing_events=0,
                pogc_streak=62
            )
        )

        # Node 4: 8x L40S in ODATA Rio Grande do Sul (Wind Powered)
        priv4, pub4, addr4 = generate_node_keypair()
        self.nodes["node-l40s-odata-01"] = GpuNode(
            id="node-l40s-odata-01",
            name="Pampa AI Inference Pod L40S-8x",
            ens_name="pampa-wind-l40s.aether.eth",
            datacenter_id="DC_ODATA_RS",
            wallet_address=addr4,
            public_key=pub4,
            status="ONLINE",
            location=GeoLocation(
                city="Porto Alegre",
                state="Rio Grande do Sul",
                country="Brazil",
                lat=-30.0346,
                lng=-51.2177,
                region_code="BR-S-RS"
            ),
            hardware=HardwareSpec(
                model=GpuModel.NVIDIA_L40S_48GB.value,
                count=8,
                total_vram_gb=384,  # 8 x 48GB
                used_vram_gb=96,
                fp16_tflops=5864.0,
                pcie_bandwidth_gbps=64.0,
                interconnect="PCIe Gen5 x16",
                tdp_watts_per_gpu=350
            ),
            telemetry=TelemetryReading(
                gpu_utilization_pct=34.0,
                core_clock_mhz=2520,
                power_draw_watts=1420.0,
                max_power_watts=2800.0,
                temperature_c=48.0,
                fan_speed_pct=42.0,
                thermal_margin_c=37.0,
                is_throttling=False,
                latency_ms=14.0
            ),
            climate=ClimateCooling(
                ambient_temp_c=18.0,
                ambient_humidity_pct=65.0,
                wind_speed_ms=8.5,
                cooling_factor_pue=1.21,
                cooling_energy_cost_factor=1.05
            ),
            energy=EnergyContract(
                source_type=EnergySourceType.WIND,
                energy_partner="CPFL Renovaveis / Parque Osório",
                grid_carbon_intensity_gco2_kwh=22.0,
                energy_spot_price_mwh_usd=18.50,
                is_curtailed_surplus=True,
                curtailed_surplus_mwh=620.0,
                battery_soc_pct=92.0,
                green_reward_multiplier=2.1
            ),
            staking=StakingBond(
                staked_grid_tokens=30000.0,
                reputation_score=97,
                total_jobs_executed=680,
                slashing_events=0,
                pogc_streak=45
            )
        )

        # Node 5: 8x RTX 4090 in Switch Nevada (Solar & BESS)
        priv5, pub5, addr5 = generate_node_keypair()
        self.nodes["node-rtx4090-switch-01"] = GpuNode(
            id="node-rtx4090-switch-01",
            name="Mojave Micro-Batch RTX4090-8x",
            ens_name="mojave-solar-4090.aether.eth",
            datacenter_id="DC_SWITCH_NV",
            wallet_address=addr5,
            public_key=pub5,
            status="ONLINE",
            location=GeoLocation(
                city="Reno",
                state="Nevada",
                country="USA",
                lat=39.5296,
                lng=-119.8138,
                region_code="US-NV"
            ),
            hardware=HardwareSpec(
                model=GpuModel.NVIDIA_RTX_4090.value,
                count=8,
                total_vram_gb=192,  # 8 x 24GB
                used_vram_gb=48,
                fp16_tflops=2640.0,
                pcie_bandwidth_gbps=32.0,
                interconnect="PCIe Gen4 x16",
                tdp_watts_per_gpu=450
            ),
            telemetry=TelemetryReading(
                gpu_utilization_pct=25.0,
                core_clock_mhz=2600,
                power_draw_watts=1100.0,
                max_power_watts=3600.0,
                temperature_c=58.0,
                fan_speed_pct=50.0,
                thermal_margin_c=27.0,
                is_throttling=False,
                latency_ms=22.0
            ),
            climate=ClimateCooling(
                ambient_temp_c=31.0,
                ambient_humidity_pct=22.0,
                wind_speed_ms=4.2,
                cooling_factor_pue=1.18,
                cooling_energy_cost_factor=1.08
            ),
            energy=EnergyContract(
                source_type=EnergySourceType.SOLAR,
                energy_partner="NV Energy Gigawatt Solar 1",
                grid_carbon_intensity_gco2_kwh=64.0,
                energy_spot_price_mwh_usd=24.50,
                is_curtailed_surplus=True,
                curtailed_surplus_mwh=890.0,
                battery_soc_pct=86.0,
                green_reward_multiplier=1.9
            ),
            staking=StakingBond(
                staked_grid_tokens=25000.0,
                reputation_score=95,
                total_jobs_executed=540,
                slashing_events=0,
                pogc_streak=38
            )
        )

    def get_node(self, node_id: str) -> Optional[GpuNode]:
        return self.nodes.get(node_id)

    def list_nodes(self) -> List[GpuNode]:
        return list(self.nodes.values())

    def update_telemetry_tick(self) -> None:
        """Simulates realistic telemetry drift across GPU nodes."""
        for node in self.nodes.values():
            # Random power & temperature oscillation
            power_jitter = (random.random() - 0.49) * 80.0
            node.telemetry.power_draw_watts = max(800.0, min(node.telemetry.max_power_watts, node.telemetry.power_draw_watts + power_jitter))
            
            temp_jitter = (random.random() - 0.49) * 1.5
            node.telemetry.temperature_c = max(38.0, min(84.0, node.telemetry.temperature_c + temp_jitter))
            node.telemetry.thermal_margin_c = max(5.0, 85.0 - node.telemetry.temperature_c)

            # Check if thermal throttling triggered
            if node.telemetry.temperature_c >= 82.0:
                node.telemetry.is_throttling = True
                node.status = "THROTTLED"
            else:
                node.telemetry.is_throttling = False
                if node.status == "THROTTLED":
                    node.status = "ONLINE"

            node.telemetry.updated_at = time.time()

    def slash_node(self, node_id: str, reason: str, slash_pct: float = 0.10) -> Dict[str, Any]:
        """
        Executes on-chain slashing condition against a GPU node's staking bond
        for SLA breaches, thermal non-compliance, or malicious attestations.
        """
        node = self.get_node(node_id)
        if not node:
            raise ValueError(f"Node {node_id} not found")

        amount_slashed = node.staking.staked_grid_tokens * slash_pct
        node.staking.staked_grid_tokens = max(0.0, node.staking.staked_grid_tokens - amount_slashed)
        node.staking.reputation_score = max(0, node.staking.reputation_score - 15)
        node.staking.slashing_events += 1
        node.staking.pogc_streak = 0
        node.status = "SLASHED"

        return {
            "node_id": node_id,
            "slashed_amount_grid": amount_slashed,
            "remaining_stake": node.staking.staked_grid_tokens,
            "new_reputation": node.staking.reputation_score,
            "reason": reason,
            "timestamp": time.time()
        }

    def allocate_vram(self, node_id: str, vram_gb: int) -> bool:
        """Allocates VRAM for an incoming workload shard."""
        node = self.get_node(node_id)
        if not node:
            return False
        available = node.hardware.total_vram_gb - node.hardware.used_vram_gb
        if vram_gb <= available:
            node.hardware.used_vram_gb += vram_gb
            return True
        return False

    def release_vram(self, node_id: str, vram_gb: int) -> None:
        """Frees VRAM upon job completion."""
        node = self.get_node(node_id)
        if node:
            node.hardware.used_vram_gb = max(0, node.hardware.used_vram_gb - vram_gb)
