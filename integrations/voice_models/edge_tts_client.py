from __future__ import annotations

from pathlib import Path
from typing import Any

from orchestrator.config import settings


def _fmt_srt_time(seconds: float) -> str:
    ms = int(round((seconds - int(seconds)) * 1000))
    total = int(seconds)
    h = total // 3600
    m = (total % 3600) // 60
    s = total % 60
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


async def synthesize_voice_edge_tts(
    text: str,
    out_mp3: Path,
    out_srt: Path,
    voice: str | None = None,
    rate: str = "+4%",
    dry_run: bool = False,
) -> dict[str, Any]:
    """
    Synthesizes natural Argentine Spanish voiceover using Microsoft Edge-TTS
    (100% free, cloud-hosted, 0% local GPU) and extracts word-level captions.
    """
    selected_voice = voice or settings.tts_default_voice
    words = [w for w in text.split() if w.strip()]

    if dry_run or not text.strip():
        captions = _estimate_captions(words)
        out_srt.write_text(_captions_to_srt(captions), encoding="utf-8")
        return {
            "provider": "edge-tts",
            "voice": selected_voice,
            "status": "dry_run_estimated",
            "audio_file": str(out_mp3),
            "srt_file": str(out_srt),
            "captions": captions,
            "cost_usd": 0.0,
        }

    try:
        import edge_tts  # type: ignore

        communicate = edge_tts.Communicate(text, selected_voice, rate=rate)
        word_timings: list[dict[str, Any]] = []
        audio_chunks: list[bytes] = []

        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_chunks.append(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start_sec = chunk["offset"] / 10_000_000
                dur_sec = chunk["duration"] / 10_000_000
                word_timings.append(
                    {
                        "text": chunk["text"],
                        "startSec": round(start_sec, 2),
                        "endSec": round(start_sec + dur_sec, 2),
                    }
                )

        out_mp3.parent.mkdir(parents=True, exist_ok=True)
        out_mp3.write_bytes(b"".join(audio_chunks))

        captions = _group_words_into_captions(word_timings) if word_timings else _estimate_captions(words)
        out_srt.write_text(_captions_to_srt(captions), encoding="utf-8")
        return {
            "provider": "edge-tts",
            "voice": selected_voice,
            "status": "synthesized_cloud_ok",
            "audio_file": str(out_mp3),
            "srt_file": str(out_srt),
            "captions": captions,
            "cost_usd": 0.0,
        }
    except Exception as exc:
        captions = _estimate_captions(words)
        out_srt.write_text(_captions_to_srt(captions), encoding="utf-8")
        return {
            "provider": "edge-tts",
            "voice": selected_voice,
            "status": f"fallback_estimated ({exc})",
            "audio_file": str(out_mp3),
            "srt_file": str(out_srt),
            "captions": captions,
            "cost_usd": 0.0,
        }


def _group_words_into_captions(word_timings: list[dict[str, Any]], max_words: int = 4) -> list[dict[str, Any]]:
    grouped: list[dict[str, Any]] = []
    for i in range(0, len(word_timings), max_words):
        chunk = word_timings[i : i + max_words]
        grouped.append(
            {
                "text": " ".join(w["text"] for w in chunk),
                "startSec": chunk[0]["startSec"],
                "endSec": chunk[-1]["endSec"],
            }
        )
    return grouped


def _estimate_captions(words: list[str], words_per_sec: float = 2.6) -> list[dict[str, Any]]:
    captions: list[dict[str, Any]] = []
    cursor = 0.2
    for i in range(0, len(words), 4):
        chunk = words[i : i + 4]
        dur = max(0.8, len(chunk) / words_per_sec)
        captions.append(
            {
                "text": " ".join(chunk),
                "startSec": round(cursor, 2),
                "endSec": round(cursor + dur, 2),
            }
        )
        cursor += dur
    return captions


def _captions_to_srt(captions: list[dict[str, Any]]) -> str:
    lines: list[str] = []
    for idx, cap in enumerate(captions, start=1):
        lines.append(str(idx))
        lines.append(f"{_fmt_srt_time(cap['startSec'])} --> {_fmt_srt_time(cap['endSec'])}")
        lines.append(cap["text"])
        lines.append("")
    return "\n".join(lines)
