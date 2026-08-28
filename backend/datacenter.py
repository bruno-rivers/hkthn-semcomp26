"""
Data Center Subsystem & High-Speed Optical Interconnect Matrix
Manages physical Tier III/IV facility telemetry, liquid cooling, PUE metrics,
and low-latency mesh routing between distributed facilities.
"""

from typing import Dict, List, Optional
from .models import DataCenter, GeoLocation, EnergySourceType


class DataCenterManager:
    """
    Registry and telemetry orchestrator for interconnected green data centers.
    """
    def __init__(self):
        self.datacenters: Dict[str, DataCenter] = {}
        self._init_default_datacenters()

    def _init_default_datacenters(self) -> None:
        """Initializes canonical green data center nodes."""
        
        # 1. Scala HyperEdge Fortaleza (Brazil) - Direct Solar & Subsea Cable Landing
        self.datacenters["DC_SCALA_FOR"] = DataCenter(
            id="DC_SCALA_FOR",
            name="Scala Data Centers Fortaleza Hyperscale (FOR01)",
            tier="Tier IV Certified",
            operator="Scala Data Centers / ONS Subnet",
            location=GeoLocation(
                city="Fortaleza",
                state="Ceara",
                country="Brazil",
                lat=-3.7327,
                lng=-38.5270,
                region_code="BR-NE-CE"
            ),
            total_capacity_mw=45.0,
            active_load_mw=26.4,
            pue=1.14,
            cooling_type="Direct-to-Chip Liquid Cooling (DLC)",
            primary_energy_source=EnergySourceType.SOLAR,
            grid_connection_kv=230.0,
            ons_substation_id="ONS_SE_PECEM_230KV",
            interconnect_latency_ms={
                "DC_SCALA_FOR": 0.2,
                "DC_EQUINIX_SP": 28.5,
                "DC_VERNE_ICE": 89.0,
                "DC_SWITCH_NV": 98.4,
                "DC_ODATA_RS": 34.2
            },
            active_nodes_count=8
        )

        # 2. Equinix SP3 Tambore (Sao Paulo, Brazil) - Hydro & Cogeneration
        self.datacenters["DC_EQUINIX_SP"] = DataCenter(
            id="DC_EQUINIX_SP",
            name="Equinix SP3 International Business Exchange",
            tier="Tier III Gold",
            operator="Equinix Brazil / ONS Sudeste",
            location=GeoLocation(
                city="Santana de Parnaiba",
                state="Sao Paulo",
                country="Brazil",
                lat=-23.4439,
                lng=-46.8831,
                region_code="BR-SE-SP"
            ),
            total_capacity_mw=30.0,
            active_load_mw=21.8,
            pue=1.28,
            cooling_type="Hot Aisle Containment + Chilled Water",
            primary_energy_source=EnergySourceType.HYDRO,
            grid_connection_kv=138.0,
            ons_substation_id="ONS_SE_BARUERI_138KV",
            interconnect_latency_ms={
                "DC_SCALA_FOR": 28.5,
                "DC_EQUINIX_SP": 0.1,
                "DC_VERNE_ICE": 104.0,
                "DC_SWITCH_NV": 118.0,
                "DC_ODATA_RS": 12.4
            },
            active_nodes_count=6
        )

        # 3. ODATA RJ01 (Rio de Janeiro / Wind Corridor)
        self.datacenters["DC_ODATA_RS"] = DataCenter(
            id="DC_ODATA_RS",
            name="ODATA BG01 Southern Wind Hub",
            tier="Tier III",
            operator="ODATA / Aligned Data Centers",
            location=GeoLocation(
                city="Porto Alegre",
                state="Rio Grande do Sul",
                country="Brazil",
                lat=-30.0346,
                lng=-51.2177,
                region_code="BR-S-RS"
            ),
            total_capacity_mw=20.0,
            active_load_mw=11.2,
            pue=1.21,
            cooling_type="Indirect Evaporative Cooling",
            primary_energy_source=EnergySourceType.WIND,
            grid_connection_kv=69.0,
            ons_substation_id="ONS_SE_CANOAS_69KV",
            interconnect_latency_ms={
                "DC_SCALA_FOR": 34.2,
                "DC_EQUINIX_SP": 12.4,
                "DC_VERNE_ICE": 115.0,
                "DC_SWITCH_NV": 125.0,
                "DC_ODATA_RS": 0.2
            },
            active_nodes_count=4
        )

        # 4. Verne Global Iceland (Keflavik) - 100% Geothermal & Free Arctic Air Cooling
        self.datacenters["DC_VERNE_ICE"] = DataCenter(
            id="DC_VERNE_ICE",
            name="Verne Global Nordic Zero-Carbon Campus",
            tier="Tier III/IV Hybrid",
            operator="Verne Global / Landsvirkjun",
            location=GeoLocation(
                city="Keflavik",
                state="Reykjanes",
                country="Iceland",
                lat=63.9850,
                lng=-22.5583,
                region_code="IS-01"
            ),
            total_capacity_mw=50.0,
            active_load_mw=38.0,
            pue=1.05,  # Ultra efficient free cooling
            cooling_type="100% Free Arctic Ambient Air Cooling",
            primary_energy_source=EnergySourceType.GEOTHERMAL,
            grid_connection_kv=132.0,
            ons_substation_id="IS_GRID_REY_132KV",
            interconnect_latency_ms={
                "DC_SCALA_FOR": 89.0,
                "DC_EQUINIX_SP": 104.0,
                "DC_VERNE_ICE": 0.1,
                "DC_SWITCH_NV": 62.0,
                "DC_ODATA_RS": 115.0
            },
            active_nodes_count=8
        )

        # 5. Switch SUPERNAP Tahoe Reno (Nevada, USA) - 100% Solar & Desert BESS
        self.datacenters["DC_SWITCH_NV"] = DataCenter(
            id="DC_SWITCH_NV",
            name="Switch Citadel Hyperscale Tahoe Reno",
            tier="Tier IV Gold Standard",
            operator="Switch Inc / NV Energy",
            location=GeoLocation(
                city="Reno",
                state="Nevada",
                country="USA",
                lat=39.5296,
                lng=-119.8138,
                region_code="US-NV"
            ),
            total_capacity_mw=120.0,
            active_load_mw=84.0,
            pue=1.18,
            cooling_type="Switch TSC 100% Thermal Separate Cooling",
            primary_energy_source=EnergySourceType.SOLAR,
            grid_connection_kv=345.0,
            ons_substation_id="NV_SE_TAHOE_345KV",
            interconnect_latency_ms={
                "DC_SCALA_FOR": 98.4,
                "DC_EQUINIX_SP": 118.0,
                "DC_VERNE_ICE": 62.0,
                "DC_SWITCH_NV": 0.1,
                "DC_ODATA_RS": 125.0
            },
            active_nodes_count=12
        )

    def get_datacenter(self, dc_id: str) -> Optional[DataCenter]:
        return self.datacenters.get(dc_id)

    def list_datacenters(self) -> List[DataCenter]:
        return list(self.datacenters.values())

    def get_interconnect_latency(self, dc1_id: str, dc2_id: str) -> float:
        """Returns the optical round-trip time (RTT) between two data centers in ms."""
        dc1 = self.get_datacenter(dc1_id)
        if not dc1:
            return 999.0
        return dc1.interconnect_latency_ms.get(dc2_id, 100.0)

    def register_datacenter(self, datacenter: DataCenter) -> None:
        self.datacenters[datacenter.id] = datacenter
