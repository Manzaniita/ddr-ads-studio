from __future__ import annotations

from typing import Any

from agents.base import StudioAgent
from integrations.image_models.cloud_image import generate_studio_keyframe
from integrations.music_models.sound_library import select_sound_profile
from integrations.publishing.social_pack import build_social_delivery_pack
from integrations.video_models.cloud_video import find_rendered_clip, plan_cloud_video_clip
from integrations.voice_models.edge_tts_client import synthesize_voice_edge_tts


class StoryboardAgent(StudioAgent):
    agent_id = "08_storyboard"
    name = "Storyboard Agent"
    group = "Producción Audiovisual"
    skill_name = "cinematography"
    description = "Descompone el guion en tomas numeradas, duración, cámara y transiciones."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        script = context["artifacts"]["07_copywriter_script"]
        direction = context["artifacts"]["06_creative_director"]
        refs = research.get("reference_images", [])
        hero_img = refs[0]["url"] if refs else ""

        scenes: list[dict[str, Any]] = []
        camera_map = {
            "intro": "zoom_in",
            "hook": "zoom_in",
            "hero_feature": "macro_zoom",
            "product_reveal": "tilt_3d",
            "design_install": "orbital_tilt",
            "smart_pip": "pip_zoom",
            "versatility": "pan_right",
            "specs": "pan_right",
            "demo": "zoom_out",
            "contrast_night": "night_flare",
            "outro_white": "static_pulse",
            "cta": "static_pulse",
        }
        for idx, beat in enumerate(script.get("beats", []), start=1):
            btype = beat.get("type", "product_reveal")
            img_for_scene = refs[(idx - 1) % len(refs)]["url"] if refs else hero_img
            is_night = btype == "contrast_night"
            is_white = btype in ("outro_white", "cta")
            scenes.append(
                {
                    "scene_id": f"S{idx:02d}",
                    "start_sec": float(beat["start_sec"]),
                    "end_sec": float(beat["end_sec"]),
                    "duration_sec": round(float(beat["end_sec"]) - float(beat["start_sec"]), 2),
                    "scene_type": btype,
                    "narrative_goal": beat.get("delivery_note", ""),
                    "shot_type": "macro" if btype in ("hero_feature", "hook") else ("wide" if btype == "versatility" else "close_up"),
                    "camera_movement": camera_map.get(btype, "zoom_in"),
                    "visual_description": f"Escena {btype} minimalista comercial de {research.get('model')}",
                    "product_fidelity_mode": "real_photo_animated" if img_for_scene else "ai_lifestyle_bg",
                    "reference_image_url": img_for_scene,
                    "pip_enabled": btype == "smart_pip",
                    "lens_flare_enabled": is_night,
                    "theme_mode": "night" if is_night else ("white_outro" if is_white else "clean_light"),
                    "visual_prompt": (
                        f"Clean minimalist 3D studio commercial shot of {research.get('model')}, "
                        f"{'dark night scene with warm golden lens flare' if is_night else 'pure white and sky blue studio backdrop, soft architectural shadows'}"
                    ),
                    "lighting": "Nocturno con destello cálido (lens flare)" if is_night else "Estudio minimalista blanco y celeste DDR",
                    "on_screen_text": beat.get("on_screen_text", ""),
                    "voiceover_line": beat.get("voiceover", ""),
                    "transition_out": "whoosh_cut" if idx < len(script.get("beats", [])) else "none",
                }
            )

        sb = {
            "project_slug": context["project_slug"],
            "concept": direction["concept"],
            "visual_style": direction["visual_style"],
            "total_duration_seconds": script.get("duration_seconds", 30),
            "scenes": scenes,
            "_deliverable": "storyboard/storyboard.json",
            "_note": f"{len(scenes)} escenas planificadas",
        }
        self.save_json(context["project_dir"], "storyboard/storyboard.json", sb)
        return sb


class ProductFidelityAgent(StudioAgent):
    agent_id = "09_product_fidelity"
    name = "Product Visual Fidelity Agent"
    group = "Producción Audiovisual"
    skill_name = "product_visual_fidelity"
    description = "Protege la geometría, logos y puertos reales del producto evitando deformaciones IA."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        sb = context["artifacts"]["08_storyboard"]
        refs = research.get("reference_images", [])
        report = {
            "project_slug": context["project_slug"],
            "official_references_count": len(refs),
            "strategy": "real_photo_remotion_first" if refs else "cloud_studio_bg_with_spec_cards",
            "protected_elements": ["Logo del fabricante", "Distribución de puertos/botones", "Proporciones exactas"],
            "scene_directives": [
                {
                    "scene_id": s["scene_id"],
                    "mode": s["product_fidelity_mode"],
                    "approved_reference": s.get("reference_image_url", ""),
                }
                for s in sb["scenes"]
            ],
            "_deliverable": "storyboard/product_fidelity.json",
            "_note": f"Fidelidad protegida ({len(refs)} refs oficiales)",
        }
        self.save_json(context["project_dir"], "storyboard/product_fidelity.json", report)
        return report


class CinematographyAgent(StudioAgent):
    agent_id = "10_cinematography"
    name = "Cinematography Agent"
    group = "Producción Audiovisual"
    skill_name = "cinematography"
    description = "Define óptica simulada, profundidad de campo, iluminación y trayectoria de cámara."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        sb = context["artifacts"]["08_storyboard"]
        shots = [
            {
                "shot_id": f"SH{idx:02d}",
                "scene_id": s["scene_id"],
                "focal_length_mm": 85 if s["scene_type"] in ("hook", "product_reveal") else 50,
                "aperture": "f/1.8",
                "camera_trajectory": s["camera_movement"],
                "lighting_setup": s["lighting"],
                "render_strategy": "remotion_real_photo" if s.get("reference_image_url") else "cloud_ai_image",
                "estimated_cost_usd": 0.0,
            }
            for idx, s in enumerate(sb["scenes"], start=1)
        ]
        shotlist = {
            "project_slug": context["project_slug"],
            "fps": 30,
            "shots": shots,
            "_deliverable": "storyboard/shotlist.json",
            "_note": f"{len(shots)} tomas técnicas definidas ($0)",
        }
        self.save_json(context["project_dir"], "storyboard/shotlist.json", shotlist)
        return shotlist


class VisualGenerationAgent(StudioAgent):
    agent_id = "11_visual_generation"
    name = "Visual Generation Agent"
    group = "Producción Audiovisual"
    skill_name = "image_generation"
    description = "Genera Keyframes fotorrealistas 3D/estudio en la nube (estilo Buzzy First-Frame) + prompts I2V para clips de video ($0)."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        sb = context["artifacts"]["08_storyboard"]
        pdir = context["project_dir"]
        model_name = " ".join(str(research.get("model", "tech hardware")).split()[:6])
        brand = research.get("brand", "")
        dry_run = bool(context.get("dry_run", False))

        # Ask Groq (free) for cinema-grade First-Frame + I2V motion prompts per scene (Buzzy tvc-ads pattern)
        scene_ids = [{"scene_id": s["scene_id"], "scene_type": s["scene_type"], "goal": s["on_screen_text"]} for s in sb["scenes"]]
        default_prompts = {
            s["scene_id"]: {
                "first_frame_prompt": (
                    f"Photorealistic 3D commercial product photography of {brand} {model_name}, "
                    f"{'installed on a modern dark house exterior at night with a dramatic warm golden security light beam and subtle lens flare, crisp 8k cinema look' if s['scene_type'] == 'contrast_night' else 'in a minimalist ultra-clean bright white and sky-blue Apple-style commercial studio, soft architectural shadows, 85mm lens, octane 3D render aesthetic, no text, no watermark'}"
                ),
                "video_motion_prompt": (
                    "Slow cinematic orbital camera movement, subtle lighting shift, ultra smooth 24fps TVC commercial motion"
                ),
            }
            for s in sb["scenes"]
        }

        llm_prompts = await self.router.generate_json(
            agent_id=self.agent_id,
            system_prompt=self.load_skill_prompt(),
            user_prompt=(
                f"Crea prompts cinematográficos en INGLÉS estilo Buzzy TVC-Ads (First Frame fotorrealista + Video Motion Prompt I2V) "
                f"para el producto '{brand} {model_name}' en estas escenas: {scene_ids}.\n"
                f"Reglas: estética comercial minimalista limpia en blancos y celeste, escena 'contrast_night' en exterior nocturno "
                f"con destello de luz cálido, sin texto ni marcas de agua en la imagen.\n"
                f"Devuelve un JSON con clave 'prompts' mapeando cada scene_id a {{'first_frame_prompt': str, 'video_motion_prompt': str}}."
            ),
            fallback={"prompts": default_prompts},
        )
        prompt_map = llm_prompts.get("prompts", default_prompts) if isinstance(llm_prompts, dict) else default_prompts

        assets: list[dict[str, Any]] = []
        for idx, s in enumerate(sb["scenes"], start=1):
            sid = s["scene_id"]
            stype = s["scene_type"]
            pinfo = prompt_map.get(sid) if isinstance(prompt_map, dict) else None
            ff_prompt = (pinfo or {}).get("first_frame_prompt") or default_prompts[sid]["first_frame_prompt"]
            vm_prompt = (pinfo or {}).get("video_motion_prompt") or default_prompts[sid]["video_motion_prompt"]

            # Preserve real official DDR photo on macro hero_feature for 100% hardware fidelity;
            # generate photorealistic Buzzy-style studio/environment Keyframes for lifestyle/night/intro scenes!
            use_real_photo_only = stype == "hero_feature" and bool(s.get("reference_image_url"))
            is_outro = stype in ("outro_white", "cta")

            if is_outro:
                asset = {
                    "scene_id": sid,
                    "source": "remotion_white_outro",
                    "url": "",
                    "keyframe_rel_path": "",
                    "is_full_bleed_keyframe": False,
                    "first_frame_prompt": "",
                    "cost_usd": 0.0,
                }
            elif use_real_photo_only:
                asset = {
                    "scene_id": sid,
                    "source": "ddr_official_photo",
                    "url": s["reference_image_url"],
                    "keyframe_rel_path": "",
                    "is_full_bleed_keyframe": False,
                    "first_frame_prompt": ff_prompt,
                    "cost_usd": 0.0,
                }
            else:
                kf_path = pdir / "assets" / f"keyframe_{sid}.jpg"
                kf_res = await generate_studio_keyframe(
                    prompt=ff_prompt,
                    out_path=kf_path,
                    width=768,
                    height=1344,
                    seed=200 + idx,
                    dry_run=dry_run,
                )
                rel_kf = f"assets/keyframe_{sid}.jpg" if kf_res.get("local_file") else ""
                asset = {
                    "scene_id": sid,
                    "source": kf_res["provider"],
                    "url": kf_res.get("url", ""),
                    "keyframe_rel_path": rel_kf,
                    "is_full_bleed_keyframe": True,
                    "first_frame_prompt": ff_prompt,
                    "status": kf_res.get("status", "ok"),
                    "cost_usd": 0.0,
                }

            clip_rel = find_rendered_clip(pdir, sid)
            clip_plan = plan_cloud_video_clip(s, keyframe_path=asset["keyframe_rel_path"], motion_prompt=vm_prompt)
            assets.append({**asset, "video_clip_rel_path": clip_rel, "video_plan": clip_plan})

        manifest = {
            "project_slug": context["project_slug"],
            "pipeline_style": "buzzy_keyframe_to_i2v_cloud",
            "assets": assets,
            "total_cost_usd": 0.0,
            "_deliverable": "assets/visual_manifest.json",
            "_note": f"{len(assets)} Keyframes estilo Buzzy + prompts I2V listos ($0, 0% GPU local)",
        }
        self.save_json(pdir, "assets/visual_manifest.json", manifest)
        return manifest


class MotionGraphicsAgent(StudioAgent):
    agent_id = "12_motion_graphics"
    name = "Motion Graphics Agent"
    group = "Producción Audiovisual"
    skill_name = "motion_graphics"
    description = "Configura callouts de especificaciones, tipografía cinética y animaciones Remotion."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        specs = research.get("verified_specs", [])[:4]
        mg = {
            "project_slug": context["project_slug"],
            "engine": "Remotion 4 (Cloud Render via GitHub Actions)",
            "spec_callouts": [f"{s['label']}: {s['value']}" for s in specs],
            "effects": ["specular_light_sweep", "spring_scale_reveal", "kinetic_captions_safe_zone"],
            "brand_badge": "DDR Computación · ddr.com.ar",
            "_deliverable": "assets/motion_graphics.json",
            "_note": f"{len(specs)} callouts animados configurados",
        }
        self.save_json(context["project_dir"], "assets/motion_graphics.json", mg)
        return mg


class VoiceDirectorAgent(StudioAgent):
    agent_id = "13_voice_director"
    name = "Voice Director Agent"
    group = "Producción Audiovisual"
    skill_name = "voiceover"
    description = "Dirige y sintetiza locución natural es-AR en la nube con Microsoft Edge-TTS ($0)."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        script = context["artifacts"]["07_copywriter_script"]
        pdir = context["project_dir"]
        voice_res = await synthesize_voice_edge_tts(
            text=script.get("full_voiceover", ""),
            out_mp3=pdir / "audio" / "voiceover.mp3",
            out_srt=pdir / "scripts" / "subtitles.srt",
            dry_run=context.get("dry_run", False),
        )
        self.budget.authorize(self.agent_id, "edge-tts", voice_res["voice"], estimated_cost_usd=0.0)
        self.save_json(pdir, "audio/voice_direction.json", voice_res)
        voice_res["_deliverable"] = "audio/voice_direction.json"
        voice_res["_provider"] = "edge-tts"
        voice_res["_note"] = f"Voz {voice_res['voice']} ({voice_res['status']})"
        return voice_res


class SoundDesignAgent(StudioAgent):
    agent_id = "14_sound_design"
    name = "Audio & Sound Design Agent"
    group = "Producción Audiovisual"
    skill_name = "sound_design"
    description = "Diseña las 6 capas sonoras (A1–A6), ducking y mezcla optimizada para móviles."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        voice = context["artifacts"]["13_voice_director"]
        profile = select_sound_profile(research.get("category", ""))
        audio_plan = {
            "project_slug": context["project_slug"],
            "voice_direction": {
                "provider": voice["provider"],
                "voice_id": voice["voice"],
                "status": voice["status"],
            },
            "tracks": {
                "A1_voice": {"file": voice["audio_file"], "gain_db": 0.0, "lufs_target": -14},
                "A2_music": {"mood": profile["mood"], "bpm": profile["bpm"], "gain_db": -16.0, "ducking_under_voice_db": -22.0, "license": profile["license"]},
                "A3_sfx": [{"cue": sfx, "gain_db": -8.0} for sfx in profile["sfx_pack"]],
                "A4_ambience": {"type": "dark_studio_air", "gain_db": -28.0},
                "A5_foley": [{"cue": "hardware_tactile_click", "gain_db": -10.0}],
                "A6_transitions": [{"cue": "clean_whoosh_cut", "gain_db": -11.0}],
            },
            "_deliverable": "audio/audio_plan.json",
            "_note": f"6 pistas A1–A6 ({profile['mood']}, {profile['bpm']} BPM)",
        }
        self.save_json(context["project_dir"], "audio/audio_plan.json", audio_plan)
        return audio_plan


class VideoEditorAgent(StudioAgent):
    agent_id = "15_video_editor"
    name = "Video Editor Agent"
    group = "Producción Audiovisual"
    skill_name = "editing"
    description = "Ensambla la timeline reproducible para Remotion, subtítulos sincronizados y paquete social."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        brief = context["artifacts"]["04_marketing_strategist"]
        direction = context["artifacts"]["06_creative_director"]
        sb = context["artifacts"]["08_storyboard"]
        visuals = context["artifacts"].get("11_visual_generation", {}).get("assets", [])
        mg = context["artifacts"]["12_motion_graphics"]
        voice = context["artifacts"]["13_voice_director"]

        asset_by_scene = {a["scene_id"]: a for a in visuals}
        price_val = research.get("price_ars") or 0
        verified_specs = [
            {"label": s["label"], "value": s["value"], "accent": idx == 0}
            for idx, s in enumerate(research.get("verified_specs", [])[:4])
        ]

        motion_map = {
            "zoom_in": "ken_burns_in",
            "macro_zoom": "ken_burns_in",
            "zoom_out": "ken_burns_out",
            "tilt_3d": "tilt_3d",
            "orbital_tilt": "tilt_3d",
            "pip_zoom": "ken_burns_in",
            "pan_right": "pan_right",
            "night_flare": "ken_burns_in",
            "static_pulse": "static",
        }
        timeline_scenes = []
        for s in sb["scenes"]:
            a_info = asset_by_scene.get(s["scene_id"], {})
            media_src = (
                a_info.get("keyframe_rel_path")
                or a_info.get("url")
                or s.get("reference_image_url", "")
            )
            timeline_scenes.append(
                {
                    "id": s["scene_id"],
                    "type": s["scene_type"],
                    "startSec": s["start_sec"],
                    "durationSec": s["duration_sec"],
                    "headline": s["on_screen_text"],
                    "subheadline": research.get("brand", "DDR Computación") if s["scene_type"] in ("product_reveal", "intro") else "",
                    "mediaUrl": media_src,
                    "videoUrl": a_info.get("video_clip_rel_path", ""),
                    "isFullBleedKeyframe": bool(a_info.get("is_full_bleed_keyframe", False)),
                    "mediaFallbackLabel": research.get("model", "DDR Hardware"),
                    "specs": verified_specs if s["scene_type"] in ("specs", "hero_feature", "versatility") else [],
                    "cameraMotion": motion_map.get(s["camera_movement"], "ken_burns_in"),
                    "transition": "cut",
                    "pipEnabled": bool(s.get("pip_enabled", False)),
                    "lensFlareEnabled": bool(s.get("lens_flare_enabled", False)),
                    "themeMode": s.get("theme_mode", "clean_light"),
                    "ctaText": brief.get("cta", {}).get("primary", "Conseguilo en ddr.com.ar") if s["scene_type"] in ("cta", "outro_white") else None,
                    "ctaSubtext": brief.get("cta", {}).get("secondary", "Garantía oficial · Envíos a todo el país") if s["scene_type"] in ("cta", "outro_white") else None,
                }
            )

        subtitles = [
            {
                "id": f"sub_{idx}",
                "startSec": c["startSec"],
                "endSec": c["endSec"],
                "text": c["text"],
            }
            for idx, c in enumerate(voice.get("captions", []), start=1)
        ]

        palette = direction["color_palette"]
        timeline = {
            "version": "1.0",
            "campaignId": context["project_slug"],
            "fps": 30,
            "durationSec": sb.get("total_duration_seconds", 30),
            "format": "9:16",
            "brand": {
                "name": "DDR Computación",
                "tagline": "Hardware & Gaming · Garantía Oficial",
                "accentColor": palette["accent"],
                "secondaryAccent": palette["secondary"],
                "backgroundColor": palette["background"],
                "logoText": "DDR",
                "handle": "@ddrcomputacion",
                "website": "ddr.com.ar",
            },
            "product": {
                "sku": research.get("sku", context["project_slug"].upper()[:12]),
                "name": research.get("model", "Producto DDR"),
                "brand": research.get("brand", "DDR Computación"),
                "category": research.get("category", "Hardware"),
                "priceArs": int(price_val) if price_val else 0,
                "installments": "Cuotas sin interés · Envíos a todo el país",
                "url": research.get("source_url", "https://ddr.com.ar"),
                "verifiedSpecs": verified_specs,
            },
            "scenes": timeline_scenes,
            "subtitles": subtitles,
            "audio": {
                "voiceoverUrl": "",
                "musicUrl": "",
                "musicVolume": 0.25,
                "voiceoverVolume": 1.0,
            },
        }
        self.save_json(context["project_dir"], "timeline/timeline.json", timeline)

        delivery = build_social_delivery_pack(research, brief, {"overall_passed": True})
        self.save_json(context["project_dir"], "delivery/delivery_package.json", delivery)

        timeline["_deliverable"] = "timeline/timeline.json"
        timeline["_note"] = f"Timeline Remotion v1.0 lista ({len(timeline_scenes)} escenas, {len(subtitles)} subtítulos)"
        return timeline
