# Blender and realistic motion specification

## Included asset
computational_core.blend editable project; computational_core.glb export; build_core.py procedural generator. Outer eight individually named Module_01..08 housings, core with optical glass, wafers, PBR metal and cyan lightguides; grouped hierarchy. Studio camera, lightboxes, floor and Cycles preview are Blender-only. GLB contains selected model only. Exact appearance varies in web renderer; use good environment lighting. Animated frames 1–180 at 30fps, assembled → exploded → assembled. A separate poster should be used for reduced motion and non-WebGL.

Open .blend, press Space to view timeline, use camera view and render. Run `blender -b --python blender/build_core.py` from package directory to regenerate. Windows: use Blender executable path if not on PATH. Rebuilding overwrites outputs and previews; preserve custom edits first.

## Materials
Use physically based metallic-roughness. Dark alloy metallic ~0.85, roughness ~0.25–0.35. Smoked glass transmission ~0.85, IOR ~1.45, roughness ~0.15, with an opaque fallback for weak GPUs. Chamfer edges physically, weighted normals; sleek ceramic parts. Restrained cyan emission limited to functional light guides. Use render engine Cycles for photoreal reference; real-time uses physically based lighting, not identical offline reflections. HDRI under suitable license or studio light rig. Avoid expensive dynamic ray tracing or real-time bloom overload.

## Lighting and camera
3-point studio setup: wide cool-white key, blue rim, soft fill. Keep dark areas legible. Orthographic reference camera looks at core from 3/4 elevated angle; website camera use perspective 35–45° FOV and target center. Keep model within right-side canvas and handle portrait layout. Tone mapping, subtle shadows, grounding; no distracting particles.
 
## Motion choreography
- 0–1s entrance: HTML fade/y 16px, model fades only after ready. No blocking preload.
- Idle: limited rotation at approx 0.12 rad/s (or oscillate ±8°), bob amplitude 0.05 world units, 0.7 Hz or slower; frame delta based.
- Pointer: ±6° yaw/pitch, exponential smoothing factor 1-exp(-6*dt), no cursor on touch.
- Scroll 0.15–0.80: explode group translation from rest by up to 55%, using eased scroll progress. Restore when scroll reverses. Use GLB clip scrubbing OR per-node interpolation, not both. Included root clip also moves rotation; outer wrapper idle independent.
- Project cards hover x/y ±3°; duration 200–300ms. Only pointer-fine; keyboard focus gets outline, not tilt.
- Sections 400–600ms, route 250–350ms. Use opacity/transform over layout changes.
- Reduced motion: static poster, no pointer tilt, no parallax, native scrolling. User toggle persists if built.
- Pause while not intersecting viewport or tab hidden. Use IntersectionObserver and visibilitychange.
- Failed GLB/WebGL: error boundary and poster. Mobile lower DPR (1–1.5), simpler lighting, or poster if performance poor.

## Export and validation
Apply scale, keep root transforms and object names, use glTF 2.0 binary GLB, selection-only, export animation, no studio floor/camera/lights. Inspect file in a viewer and verify clips, scale, transmission, normals, and asset size. Web camera framing may differ after Blender Z-up -> glTF Y-up conversion. Inspect node names after export; do not hardcode guessed clip names. Use compressed textures if adding images, validate with Khronos glTF Validator. For transparent glass, inspect both dark and light background; transmission may require care and fallback. Avoid heavy models over 2MB. Use instancing for repeated geometries if scene grows.

## Other models to create later
Research: simple dark glass retrieval slabs with document nodes and cyan data flows; protection layer stylized, not claims about actual research. Keep labels as real HTML overlay, not texture. About: architectural layers, floating sparse geometry. Contact: one glass prism with realistic bevel. UI design references show these; only the computational core is modeled in this kit.
