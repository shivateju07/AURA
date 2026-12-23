"""Deterministic eligibility rules engine for AURA.

The LLM (when configured) only explains results; these rules decide.
Profile fields: state (AP/TG/KA/KL/TN), education_level, category,
family_income_inr, gender, minority (bool), disability (bool),
marks_percent (optional).
Status: "eligible" | "possibly_eligible" | "not_eligible".
"""
from __future__ import annotations

ELIGIBLE = "eligible"
POSSIBLY = "possibly_eligible"
NOT_ELIGIBLE = "not_eligible"


def check_scheme(scheme: dict, profile: dict) -> dict:
    reasons, unknowns, failures = [], [], []

    def fail(msg): failures.append(msg)
    def unknown(msg): unknowns.append(msg)
    def ok(msg): reasons.append(msg)

    # State
    scheme_state = scheme.get("state")
    if scheme_state:
        if not profile.get("state"):
            unknown(f"State not provided; scheme is for {scheme_state} students")
        elif profile["state"] != scheme_state:
            fail(f"Scheme is for {scheme_state}; profile state is {profile['state']}")
        else:
            ok(f"State matches ({scheme_state})")

    # Education level
    levels = scheme.get("education_levels") or []
    if levels:
        if not profile.get("education_level"):
            unknown("Education level not provided")
        elif profile["education_level"] not in levels:
            fail(f"Education level {profile['education_level']} not covered ({', '.join(levels)})")
        else:
            ok(f"Education level covered ({profile['education_level']})")

    elig = scheme.get("eligibility") or {}

    # Category
    categories = elig.get("categories")
    if categories:
        if not profile.get("category"):
            unknown(f"Category not provided; scheme is for {', '.join(categories)}")
        elif profile["category"] not in categories:
            fail(f"Category {profile['category']} not in eligible categories ({', '.join(categories)})")
        else:
            ok(f"Category matches ({profile['category']})")

    # Income cap
    cap = elig.get("max_family_income_inr")
    if cap is not None:
        income = profile.get("family_income_inr")
        if income is None:
            unknown(f"Family income not provided; cap is Rs {cap:,}/year")
        elif income > cap:
            fail(f"Family income Rs {income:,} exceeds cap Rs {cap:,}")
        else:
            ok(f"Family income within cap Rs {cap:,}")

    # Gender restriction
    gender = elig.get("gender")
    if gender:
        if not profile.get("gender"):
            unknown(f"Gender not provided; scheme is for {gender} students")
        elif profile["gender"] != gender:
            fail(f"Scheme is for {gender} students")
        else:
            ok("Gender criterion matches")

    # Minority / disability requirements
    for field, label in (("minority_required", "minority community"),
                         ("disability_required", "students with disabilities")):
        if elig.get(field):
            profile_key = field.replace("_required", "")
            value = profile.get(profile_key)
            if value is None:
                unknown(f"Not stated whether profile belongs to {label}; scheme requires it")
            elif not value:
                fail(f"Scheme is for {label}")
            else:
                ok(f"Profile belongs to {label}")

    # Minimum marks (only when scheme states it and profile provides it)
    min_marks = elig.get("min_marks_percent")
    if min_marks is not None:
        marks = profile.get("marks_percent")
        if marks is None:
            unknown(f"Marks not provided; scheme expects at least {min_marks}%")
        elif marks < min_marks:
            fail(f"Marks {marks}% below required {min_marks}%")
        else:
            ok(f"Marks meet {min_marks}% requirement")

    # Special criteria the profile cannot confirm -> possibly eligible
    if elig.get("special_criteria"):
        unknown(elig["special_criteria"])

    if failures:
        status = NOT_ELIGIBLE
    elif unknowns:
        status = POSSIBLY
    else:
        status = ELIGIBLE
    return {"scheme_id": scheme["id"], "status": status,
            "reasons": reasons, "unknowns": unknowns, "failures": failures}


def evaluate_all(schemes: list, profile: dict) -> list:
    """Return [{scheme, result}] sorted eligible > possibly > not eligible."""
    order = {ELIGIBLE: 0, POSSIBLY: 1, NOT_ELIGIBLE: 2}
    out = [{"scheme": s, "result": check_scheme(s, profile)} for s in schemes]
    out.sort(key=lambda x: (order[x["result"]["status"]], x["scheme"]["name"]))
    return out
