#!/usr/bin/env python3
"""
Data.Hive Decentralized Backend Server Entrypoint
Starts the P2P Subnet, Smart Grid Oracles, GPU Cluster Manager, and JSON-RPC / REST Server.
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from backend.server import run_server


def main():
    port = 3000
    host = "0.0.0.0"
    
    if len(sys.argv) > 1:
        try:
            port = int(sys.argv[1])
        except ValueError:
            pass

    print(f"Starting Data.Hive Python Decentralized Backend on {host}:{port}...")
    run_server(port=port, host=host)


if __name__ == "__main__":
    main()
