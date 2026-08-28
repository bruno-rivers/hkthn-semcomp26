"""
Smart Grid Oracles & Renewable Energy Dispatch Subsystem
Integrates with grid operator telemetry (ONS, CAISO, ERCOT, NordPool),
detecting solar/wind curtailment surplus and carbon intensity in real time.
"""

import time
import math
import random
from typing import Dict, List, Optional
from .models import SmartGridZone, EnergySourceType


class SmartGridOracle:
    """
    Decentralized Grid Oracle adapter that ingests grid frequency,
    renewable generation, spot pricing, and curtailment events.
    """
    def __init__(self):
        self.zones: Dict[str, SmartGridZone] = {}
        self._init_default_zones()

    def _init_default_zones(self) -> None:
        """Initializes canonical smart grid telemetry zones."""
        self.zones["ONS_BAHIA_SOLAR"] = SmartGridZone(
            zone_id="ONS_BAHIA_SOLAR",
            grid_operator="ONS (Operador Nacional do Sistema)",
            region_name="Northeast Subsystem - Bahia Solar Corridor, Brazil",
            total_generation_mw=14200.0,
            renewable_generation_mw=12950.0,
            curtailed_surplus_mw=1450.0,
            is_curtailment_active=True,
            carbon_intensity_gco2_kwh=18.5,  # Very low carbon
            marginal_clearing_price_usd_mwh=14.20,
            solar_capacity_mw=6800.0,
            wind_capacity_mw=5800.0,
            hydro_capacity_mw=1600.0,
        )

        self.zones["ONS_SUL_WIND"] = SmartGridZone(
            zone_id="ONS_SUL_WIND",
            grid_operator="ONS (Operador Nacional do Sistema)",
            region_name="South Subsystem - Rio Grande do Sul Wind Belt, Brazil",
            total_generation_mw=9800.0,
            renewable_generation_mw=8900.0,
            curtailed_surplus_mw=620.0,
            is_curtailment_active=True,
            carbon_intensity_gco2_kwh=22.0,
            marginal_clearing_price_usd_mwh=18.50,
            solar_capacity_mw=1200.0,
            wind_capacity_mw=7200.0,
            hydro_capacity_mw=1400.0,
        )

        self.zones["CAISO_CENTRAL_VALLEY"] = SmartGridZone(
            zone_id="CAISO_CENTRAL_VALLEY",
            grid_operator="CAISO (California ISO)",
            region_name="Central Valley Solar Hub, USA",
            total_generation_mw=21500.0,
            renewable_generation_mw=16400.0,
            curtailed_surplus_mw=890.0,
            is_curtailment_active=True,
            carbon_intensity_gco2_kwh=64.0,
            marginal_clearing_price_usd_mwh=24.50,
            solar_capacity_mw=14500.0,
            wind_capacity_mw=2800.0,
            hydro_capacity_mw=1200.0,
        )

        self.zones["ERCOT_WEST_TEXAS"] = SmartGridZone(
            zone_id="ERCOT_WEST_TEXAS",
            grid_operator="ERCOT (Electric Reliability Council of Texas)",
            region_name="Permian Wind & Solar Basin, USA",
            total_generation_mw=28000.0,
            renewable_generation_mw=18200.0,
            curtailed_surplus_mw=2100.0,
            is_curtailment_active=True,
            carbon_intensity_gco2_kwh=112.0,
            marginal_clearing_price_usd_mwh=11.80,
            solar_capacity_mw=9000.0,
            wind_capacity_mw=12000.0,
            hydro_capacity_mw=0.0,
        )

        self.zones["NORDPOOL_NO2_HYDRO"] = SmartGridZone(
            zone_id="NORDPOOL_NO2_HYDRO",
            grid_operator="Nord Pool AS",
            region_name="Southern Norway Hydro & Free-Cooling Fjord Zone",
            total_generation_mw=7400.0,
            renewable_generation_mw=7250.0,
            curtailed_surplus_mw=340.0,
            is_curtailment_active=False,
            carbon_intensity_gco2_kwh=12.0,  # Pure hydro / free cooling
            marginal_clearing_price_usd_mwh=28.00,
            solar_capacity_mw=100.0,
            wind_capacity_mw=1400.0,
            hydro_capacity_mw=5900.0,
        )

    def get_zone(self, zone_id: str) -> Optional[SmartGridZone]:
        return self.zones.get(zone_id)

    def list_zones(self) -> List[SmartGridZone]:
        return list(self.zones.values())

    def update_telemetry_tick(self) -> None:
        """
        Simulates dynamic diurnal solar curves, wind gust variations,
        and real-time curtailment fluctuations across all grid zones.
        """
        current_time = time.time()
        for zone in self.zones.values():
            # Add small realistic Brownian variations
            delta_renew = (random.random() - 0.48) * 40.0
            zone.renewable_generation_mw = max(100.0, zone.renewable_generation_mw + delta_renew)
            
            # Curtailment threshold
            if zone.renewable_generation_mw > zone.total_generation_mw * 0.75:
                zone.is_curtailment_active = True
                zone.curtailed_surplus_mw = max(50.0, zone.renewable_generation_mw - (zone.total_generation_mw * 0.75) + (random.random() * 30.0))
            else:
                zone.is_curtailment_active = False
                zone.curtailed_surplus_mw = 0.0

            # Dynamic spot price inversely proportional to curtailment
            if zone.is_curtailment_active:
                zone.marginal_clearing_price_usd_mwh = max(8.0, 15.0 - (zone.curtailed_surplus_mw / 250.0))
            else:
                zone.marginal_clearing_price_usd_mwh = min(60.0, 25.0 + random.random() * 5.0)

            zone.updated_at = current_time

    def trigger_curtailment_event(self, zone_id: str, surplus_mw: float = 2500.0) -> SmartGridZone:
        """Manually forces a major solar/wind surge curtailment event on a grid zone."""
        if zone_id not in self.zones:
            raise ValueError(f"Unknown grid zone {zone_id}")
        zone = self.zones[zone_id]
        zone.is_curtailment_active = True
        zone.curtailed_surplus_mw = surplus_mw
        zone.marginal_clearing_price_usd_mwh = 5.50  # Ultra-low spot price
        zone.carbon_intensity_gco2_kwh = max(5.0, zone.carbon_intensity_gco2_kwh * 0.7)
        zone.updated_at = time.time()
        return zone

    def calculate_green_index(self, carbon_gco2: float, is_curtailed: bool, pue: float) -> float:
        """
        Calculates the Green Dispatch Index (higher is better):
        Combines low carbon intensity, surplus green energy, and efficient PUE cooling.
        """
        base_score = 1000.0 / (max(5.0, carbon_gco2) * max(1.0, pue))
        if is_curtailed:
            base_score *= 2.4  # Bonus for consuming energy that would otherwise be wasted
        return round(base_score, 2)
