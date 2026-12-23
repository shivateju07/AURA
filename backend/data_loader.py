"""Load the curated AURA scheme dataset."""
import json, pathlib
DATA = pathlib.Path(__file__).resolve().parent.parent / "data" / "schemes.json"
def load_schemes(path=None):
    with open(path or DATA, encoding="utf-8") as f:
        return json.load(f)
