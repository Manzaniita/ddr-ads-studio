from __future__ import annotations

from typing import Any

from agents.base import StudioAgent


class MarketingStrategistAgent(StudioAgent):
    agent_id = "04_marketing_strategist"
    name = "Marketing Strategist Agent"
    group = "Estrategia y Creatividad"
    skill_name = "advertising"
    description = "Define ángulo de conversión, comprador, objeciones y posicionamiento."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        pipeline = context["pipeline"]
        model = research.get("model", "Producto DDR")
        fallback = {
            "project_slug": context["project_slug"],
            "objective": "conversion",
            "platforms": ["instagram_reels", "tiktok", "youtube_shorts"],
            "duration_seconds": pipeline.get("duration_seconds", 30),
            "buyer_persona": {
                "segment": (research.get("target_audience") or ["Entusiastas de hardware en Argentina"])[0],
                "pain_points": research.get("problems_solved") or ["Periféricos lentos o poco confiables"],
                "purchase_triggers": ["Rendimiento comprobado", "Garantía oficial en Argentina", "Envío rápido"],
                "objections": ["¿Vale la pena el upgrade?", "¿Tiene soporte local?"],
            },
            "creative_angle": pipeline.get("style_override", "tech_premium"),
            "emotional_benefit": "Sentir precisión y potencia real desde el primer minuto en tu setup",
            "functional_benefits": [f"{s['label']}: {s['value']}" for s in research.get("verified_specs", [])[:4]],
            "cta": {
                "primary": "Conseguilo hoy en ddr.com.ar",
                "secondary": "Garantía oficial · Envíos a todo el país",
            },
            "brand_guidelines": {
                "brand_name": "DDR Computación",
                "website": "ddr.com.ar",
                "tone": "técnico, moderno, directo, sin humo",
            },
        }
        brief = await self.router.generate_json(
            agent_id=self.agent_id,
            system_prompt=self.load_skill_prompt(),
            user_prompt=f"Genera la estrategia publicitaria en JSON para {model}. Datos:\n{research}",
            fallback=fallback,
        )
        self.save_json(context["project_dir"], "scripts/advertising_brief.json", brief)
        brief["_deliverable"] = "scripts/advertising_brief.json"
        brief["_note"] = f"Ángulo: {brief.get('creative_angle', 'tech_premium')}"
        return brief


class HookSpecialistAgent(StudioAgent):
    agent_id = "05_hook_specialist"
    name = "Hook Specialist"
    group = "Estrategia y Creatividad"
    skill_name = "hook_generation"
    description = "Diseña y puntúa ganchos de alto impacto para los primeros 1–3 segundos."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        model = research.get("model", "este equipo")
        fallback = {
            "project_slug": context["project_slug"],
            "hooks": [
                {
                    "id": "hook_1",
                    "type": "macro_reveal",
                    "text": f"Tu setup está pidiendo este upgrade: {model}.",
                    "visual_action": "Macro rápido con barrido de luz cyan sobre la silueta real del producto + impacto grave",
                    "impact_score": 9.4,
                    "selected": True,
                },
                {
                    "id": "hook_2",
                    "type": "immediate_demo",
                    "text": f"Mirá lo que cambia cuando sumás {model} a tu escritorio.",
                    "visual_action": "Corte seco rítmico con entrada dinámica de specs verificadas",
                    "impact_score": 8.9,
                    "selected": False,
                },
                {
                    "id": "hook_3",
                    "type": "direct_challenge",
                    "text": "Dejá de perder rendimiento por elegir mal tu hardware.",
                    "visual_action": "Transición de alto contraste al producto iluminado en estudio oscuro",
                    "impact_score": 8.7,
                    "selected": False,
                },
            ],
        }
        hooks = await self.router.generate_json(
            agent_id=self.agent_id,
            system_prompt=self.load_skill_prompt(),
            user_prompt=f"Genera 3 hooks sin clichés para {model}.",
            fallback=fallback,
        )
        self.save_json(context["project_dir"], "scripts/hooks.json", hooks)
        hooks["_deliverable"] = "scripts/hooks.json"
        hooks["_note"] = f"{len(hooks.get('hooks', []))} hooks evaluados"
        return hooks


class CreativeDirectorAgent(StudioAgent):
    agent_id = "06_creative_director"
    name = "Creative Director Agent"
    group = "Estrategia y Creatividad"
    skill_name = "storytelling"
    description = "Define concepto visual comercial minimalista 3D/estudio, paleta limpia, escena de contraste nocturna y outro blanco."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        brief = context["artifacts"]["04_marketing_strategist"]
        direction = {
            "project_slug": context["project_slug"],
            "concept": f"Comercial tecnológico minimalista de 7 escenas para {research.get('model')}",
            "visual_style": "Estética comercial minimalista limpia en blancos y celeste DDR, recuadro PiP en acción, contraste nocturno con lens flare cálido y outro blanco",
            "color_palette": {
                "background": "#F8FAFC",
                "surface": "#E0F2FE",
                "accent": "#0284C7",
                "secondary": "#38BDF8",
                "highlight_yellow": "#FACC15",
                "night_contrast": "#050811",
                "text": "#0F172A",
            },
            "typography": {
                "display": "Inter ExtraBold",
                "subtitle_position": "upper_third",
                "subtitle_style": "white_bold_black_stroke_yellow_keywords",
            },
            "pacing": "Ritmo rápido de 7 escenas (2 a 3 segundos por bloque, 1 beneficio por escena)",
            "angle": brief.get("creative_angle", "tech_premium"),
            "_deliverable": "scripts/creative_direction.json",
            "_note": "Dirección comercial minimalista 7 escenas + PiP + contraste nocturno",
        }
        self.save_json(context["project_dir"], "scripts/creative_direction.json", direction)
        return direction


class CopywriterScriptAgent(StudioAgent):
    agent_id = "07_copywriter_script"
    name = "Copywriter & Script Agent"
    group = "Estrategia y Creatividad"
    skill_name = "storytelling"
    description = "Escribe guion rápido de 7 escenas (20-24s) con frases de 3 a 6 palabras y beneficios concretos."

    async def run(self, context: dict[str, Any]) -> dict[str, Any]:
        research = context["artifacts"]["02_product_intelligence"]
        model = research.get("model", "Producto DDR")
        short_name = " ".join(model.split()[:4])
        specs = research.get("verified_specs", [])
        spec_1 = f"{specs[0]['label']}: {specs[0]['value']}" if len(specs) > 0 else "Calidad profesional"
        spec_2 = f"{specs[1]['label']}: {specs[1]['value']}" if len(specs) > 1 else "Diseño inteligente"
        spec_3 = f"{specs[2]['label']}: {specs[2]['value']}" if len(specs) > 2 else "Máxima cobertura"
        duration = 20

        beats = [
            {
                "beat": 1,
                "start_sec": 0.0,
                "end_sec": 2.5,
                "type": "intro",
                "voiceover": f"Conocé {short_name}.",
                "on_screen_text": f"Conocé {short_name}",
                "delivery_note": "Ágil, claro, tono moderno.",
            },
            {
                "beat": 2,
                "start_sec": 2.5,
                "end_sec": 5.5,
                "type": "hero_feature",
                "voiceover": f"Potencia real con {spec_1}.",
                "on_screen_text": spec_1[:32],
                "delivery_note": "Enfatizar la cifra técnica clave.",
            },
            {
                "beat": 3,
                "start_sec": 5.5,
                "end_sec": 8.5,
                "type": "design_install",
                "voiceover": "Diseño compacto, instalación rápida en minutos.",
                "on_screen_text": "Instalación rápida y limpia",
                "delivery_note": "Fluido y directo.",
            },
            {
                "beat": 4,
                "start_sec": 8.5,
                "end_sec": 12.0,
                "type": "smart_pip",
                "voiceover": f"Control inteligente al instante: {spec_2}.",
                "on_screen_text": "Control inteligente en vivo",
                "delivery_note": "Mostrar zoom PiP en acción.",
            },
            {
                "beat": 5,
                "start_sec": 12.0,
                "end_sec": 15.0,
                "type": "versatility",
                "voiceover": f"Cobertura total para cada espacio con {spec_3}.",
                "on_screen_text": "Cobertura total 360°",
                "delivery_note": "Energía sostenida.",
            },
            {
                "beat": 6,
                "start_sec": 15.0,
                "end_sec": 18.0,
                "type": "contrast_night",
                "voiceover": "Incluso de noche o en exterior, máximo rendimiento.",
                "on_screen_text": "Visión nocturna hasta 30M",
                "delivery_note": "Contraste dramático con destello de luz.",
            },
            {
                "beat": 7,
                "start_sec": 18.0,
                "end_sec": 20.5,
                "type": "outro_white",
                "voiceover": "Conseguilo hoy en DDR Computación.",
                "on_screen_text": "DDR Computación · ddr.com.ar",
                "delivery_note": "Cierre limpio y memorable.",
            },
        ]

        full_vo = " ".join(b["voiceover"] for b in beats)
        fallback = {
            "project_slug": context["project_slug"],
            "duration_seconds": duration,
            "full_voiceover": full_vo,
            "beats": beats,
        }
        script = await self.router.generate_json(
            agent_id=self.agent_id,
            system_prompt=self.load_skill_prompt(),
            user_prompt=(
                f"Redacta un guion comercial corto y ágil de EXACTAMENTE 7 escenas (total 20 a 24 segundos) "
                f"en español argentino moderno para Reels/TikTok sobre: {model}.\n"
                f"REGLAS ESTRICTAS:\n"
                f"1. Usá un nombre corto natural del producto (ej: 'la Ezviz H8c Pro 2K'), NUNCA el título SEO largo.\n"
                f"2. Cada escena dura 2 a 3.5 segundos y comunica UN solo beneficio concreto.\n"
                f"3. 'on_screen_text' debe tener entre 3 y 6 palabras, incluyendo cifras/términos técnicos reales (ej: '2K 3MP', '350°', '30M', '512 GB') para resaltarlos en amarillo.\n"
                f"4. Las 7 escenas deben seguir exactamente estos tipos en orden: "
                f"intro, hero_feature, design_install, smart_pip, versatility, contrast_night, outro_white.\n"
                f"5. Usá SOLO estas specs verificadas: {specs}.\n"
                f"Devolvé un objeto JSON con clave 'beats' (lista de 7 objetos con beat, start_sec, end_sec, type, voiceover, on_screen_text, delivery_note). "
                f"Referencia:\n{fallback}"
            ),
            fallback=fallback,
        )
        if not script.get("beats") or len(script["beats"]) < 5:
            script = fallback
        script["duration_seconds"] = round(float(script["beats"][-1].get("end_sec", 20.5)), 1)
        script["full_voiceover"] = " ".join(b.get("voiceover", "") for b in script["beats"])
        self.save_json(context["project_dir"], "scripts/script.json", script)
        script["_deliverable"] = "scripts/script.json"
        script["_note"] = f"{len(script['beats'])} escenas rápidas ({script['duration_seconds']}s)"
        return script
