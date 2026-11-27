# DDR Ads Studio — Agent System Charter (`AGENTS.md`)

## Misión
Convertir una URL de **DDR Computación** (`https://ddr.com.ar/...`) en un paquete publicitario audiovisual completo, verificado, realista y listo para publicar en redes sociales, operando bajo una arquitectura **Cloud-First (\$0 / 0% carga en PC local)**.

## Reglas Inquebrantables de los 18 Agentes
1. **Cero alucinación técnica**: Ningún agente puede inventar especificaciones, puertos, DPI, frecuencias, precios ni compatibilidades. Todo dato debe existir en `product_research.json` y estar aprobado por `03_source_verification` y `18_brand_safety`.
2. **Fidelidad visual del producto**: Priorizar fotografías reales del producto de DDR y del fabricante animadas con Remotion/motion graphics. Nunca deformar logos, botones ni proporciones con modelos generativos.
3. **Presupuesto estricto (\$0 por defecto)**: Ningún agente puede invocar proveedores pagos no autorizados ni superar el límite de reintentos configurado en `orchestrator/budget_manager.py`.
4. **0% carga local pesada**: Todo render de video (Remotion/FFmpeg), transcripción (Groq Whisper) y generación visual pesada (HF/Colab) se delega a infraestructura remota.
5. **Entregables estructurados y auditables**: Cada agente lee y escribe artefactos JSON/MD en `projects/<product_slug>/` siguiendo los contratos de `templates/`.

## Roster de los 18 Agentes
- **A. Dirección y Planificación**: `01_executive_director`, `02_product_intelligence`, `03_source_verification`
- **B. Estrategia y Creatividad**: `04_marketing_strategist`, `05_hook_specialist`, `06_creative_director`, `07_copywriter_script`
- **C. Producción Audiovisual**: `08_storyboard`, `09_product_fidelity`, `10_cinematography`, `11_visual_generation`, `12_motion_graphics`, `13_voice_director`, `14_sound_design`, `15_video_editor`
- **D. Control de Calidad**: `16_advertising_qa`, `17_audiovisual_qa`, `18_brand_safety`
