from __future__ import annotations

from typing import Any

ROYALTY_FREE_PROFILES: dict[str, dict[str, Any]] = {
    "gaming": {
        "mood": "dark_cyber_bass_pulse",
        "bpm": 128,
        "sfx_pack": ["sub_impact_01", "mechanical_click", "whoosh_fast_cyan", "riser_tech"],
        "license": "CC0 / Royalty-Free Commercial",
    },
    "workstation": {
        "mood": "minimal_precision_synth",
        "bpm": 112,
        "sfx_pack": ["soft_snap", "glass_shimmer", "subtle_whoosh", "chime_clean"],
        "license": "CC0 / Royalty-Free Commercial",
    },
    "default": {
        "mood": "modern_tech_uplift",
        "bpm": 122,
        "sfx_pack": ["impact_clean", "ui_pop", "transition_sweep", "logo_sting"],
        "license": "CC0 / Royalty-Free Commercial",
    },
}


def select_sound_profile(category: str) -> dict[str, Any]:
    cat = category.lower()
    if any(k in cat for k in ("gamer", "gaming", "mouse", "teclado", "placa", "gpu", "monitor")):
        return ROYALTY_FREE_PROFILES["gaming"]
    if any(k in cat for k in ("notebook", "oficina", "workstation", "ssd", "ram")):
        return ROYALTY_FREE_PROFILES["workstation"]
    return ROYALTY_FREE_PROFILES["default"]
