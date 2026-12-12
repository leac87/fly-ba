"""Rebuild the Metrobús plan from OSM, city stops and the game archives.

Keep the historical Python entry point. Node runs the same coordinate
functions and platform definitions used by the game and its tests.
"""
from pathlib import Path
import subprocess
import sys

if __name__ == '__main__':
    scripts = Path(__file__).resolve().parent
    subprocess.run([sys.executable, scripts/'metrobus-osm.py'], check=True, cwd=scripts.parent)
    subprocess.run(['node', scripts/'metrobus-plan.mjs', *sys.argv[1:]], check=True, cwd=scripts.parent)
