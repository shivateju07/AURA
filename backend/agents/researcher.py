"""Researcher agent: search curated dataset via eligibility engine."""
from ..data_loader import load_schemes
from ..eligibility import evaluate_all
def research(profile: dict, schemes=None) -> list:
    return evaluate_all(schemes if schemes is not None else load_schemes(), profile)
