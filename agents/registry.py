from __future__ import annotations

from typing import Type

from agents.base import StudioAgent
from agents.direction import (
    ExecutiveDirectorAgent,
    ProductIntelligenceAgent,
    SourceVerificationAgent,
)
from agents.production import (
    CinematographyAgent,
    MotionGraphicsAgent,
    ProductFidelityAgent,
    SoundDesignAgent,
    StoryboardAgent,
    VideoEditorAgent,
    VisualGenerationAgent,
    VoiceDirectorAgent,
)
from agents.quality import (
    AdvertisingQAAgent,
    AudioVisualQAAgent,
    BrandSafetyQAAgent,
)
from agents.strategy import (
    CopywriterScriptAgent,
    CreativeDirectorAgent,
    HookSpecialistAgent,
    MarketingStrategistAgent,
)

ALL_AGENT_CLASSES: list[Type[StudioAgent]] = [
    ExecutiveDirectorAgent,
    ProductIntelligenceAgent,
    SourceVerificationAgent,
    MarketingStrategistAgent,
    HookSpecialistAgent,
    CreativeDirectorAgent,
    CopywriterScriptAgent,
    StoryboardAgent,
    ProductFidelityAgent,
    CinematographyAgent,
    VisualGenerationAgent,
    MotionGraphicsAgent,
    VoiceDirectorAgent,
    SoundDesignAgent,
    VideoEditorAgent,
    AdvertisingQAAgent,
    AudioVisualQAAgent,
    BrandSafetyQAAgent,
]

AGENT_REGISTRY: dict[str, Type[StudioAgent]] = {cls.agent_id: cls for cls in ALL_AGENT_CLASSES}

AGENT_CATALOG: list[dict[str, str]] = [
    {
        "id": cls.agent_id,
        "name": cls.name,
        "group": cls.group,
        "skill": cls.skill_name,
        "description": cls.description,
    }
    for cls in ALL_AGENT_CLASSES
]
