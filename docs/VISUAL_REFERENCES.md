# Visual references

Research performed 2026-11-04. **Verification column is honest:** "listing verified" = the page was
fetched and its metadata read; "known" = from prior design knowledge, not re-checked visually in this
session. Re-verify visually before quoting a reference to a stakeholder. Nothing here is to be copied
— we extract patterns, then build NØVA's own language (see `ART_DIRECTION.md`).

## Fashion & commerce

| Reference | URL | Verification | Why it is interesting | Adopt | Do not copy | Applied in NØVA |
| --- | --- | --- | --- | --- | --- | --- |
| GLITCHWEAR Custom Studio (Awwwards nominee, May 2026) | https://www.awwwards.com/sites/glitchwear-custom-studio · live: https://create.glitchwear.store | listing verified (tags: E-commerce, Fashion, WebGL, Three.js, GLSL; elements "Studio", "3D Preview") | Garment shown as a real-time 3D object *inside* the purchase flow | 3D garment as product preview, not just hero decoration | Colourful glitch aesthetic, customiser UX | Hero garment opens Product Preview; future 3D viewer on PDP |
| KidSuper World (basement.studio, SOTD Jan 2024) | https://www.awwwards.com/sites/kidsuper-world | listing verified (E-commerce honours) | Brand world first, store second — exploration leads to product | Commerce entry points embedded in the world | Playful illustrated universe, game-like navigation | Lookbook looks link straight to products |
| Polène (Spring/Summer, Nov 2024) | https://www.awwwards.com/sites/polene | listing verified | Luxury restraint: few elements, generous space, precise type | Void-space discipline, quiet product presentation | Warm beige palette, serif typography | Featured specimens section spacing |
| Max Mara — Jacket Circle (Adoratorio, SOTD Apr 2026) | https://www.awwwards.com/inspiration_search/luxury/ (listing) | listing seen in search results only | A single garment type treated as an exhibition subject | One garment as the protagonist of a section | Brand heritage storytelling | Hero: one garment, one aperture |
| A-COLD-WALL* | https://a-cold-wall.com/brand | page text verified ("British Industrial Sportswear"; architecture + industrial design interplay) | Brutalist architecture as the conceptual source of garments | Concrete monoliths, industrial material honesty | Their site UI (conventional Shopify layout) | Hero architecture; "raw concrete" material |
| ACRONYM | https://acrnm.com | known | Spec-sheet presentation; garments as engineered systems | Technical labels, product codes, spec lists | Raw HTML-table aesthetic, density | `TechLabel`, `SpecList`, N-0x codes |
| SSENSE Editorial | https://www.ssense.com/en/editorial | known | Editorial grids that mix huge type and image crops | Spread-like asymmetric layouts | Their typography and colour | Collection showcase spread |

## WebGL, motion & craft

| Reference | URL | Verification | Why it is interesting | Adopt | Do not copy | Applied in NØVA |
| --- | --- | --- | --- | --- | --- | --- |
| Codrops — Scroll-Driven 3D Gallery Along Blender Path (G. Hedde, Jul 2026) | https://tympanus.net/codrops/hub/author/gaspardhedde | listing verified | Camera choreography authored in Blender, scrubbed by scroll | Scroll progress → camera path | Gallery-of-images concept | Hero scroll dolly through the portal |
| Codrops — Atmospheric Depth Gallery (H. Kane, Mar 2026) | https://tympanus.net/codrops/hub/author/houmahanikane/ | listing seen in search (hub returned 403 to fetch) | Depth, palette and scroll velocity shape atmosphere | Fog-based depth, restrained palette shifts | Code (write our own) | Fog + monolith recession |
| Codrops — Scroll-Driven 3D Image Tube with R3F (M. Dené, Feb 2026) | https://tympanus.net/codrops/hub/author/matisdene/ | listing verified | R3F + scroll integration patterns | Signals-object bridge between scroll and scene | The tube effect | `heroSignals` pattern |
| three.js `webgl_loader_gltf_sheen` | https://threejs.org/examples/#webgl_loader_gltf_sheen | verified in examples index | Physically based fabric sheen | `sheen` on garment material | — | Void fabric material |
| three.js `webgl_materials_physical_clearcoat` | https://threejs.org/examples/#webgl_materials_physical_clearcoat | verified in examples index | Coated technical surfaces | Light clearcoat on shell fabric | — | Parka shell |
| three.js `webgl_lights_rectarealight` | https://threejs.org/examples/#webgl_lights_rectarealight | verified in examples index | Architectural light slabs | Light as rectangles (lightformers) | RectAreaLight cost | Lightformer studio environment |
| three.js `webgl_buffergeometry_custom_attributes_particles` | https://threejs.org/examples/#webgl_buffergeometry_custom_attributes_particles | verified in examples index | Per-particle attributes in a shader | Attribute-driven size/phase | Rainbow colours | Particle field |
| three.js `webgl_materials_wireframe` | https://threejs.org/examples/#webgl_materials_wireframe | verified in examples index | Wireframe rendering on shaded meshes | Wire overlay revealed by scan | Full-time wireframe | Phase 4 scan |
| GSAP ScrollTrigger / SplitText docs | https://gsap.com/docs/v3/Plugins/ScrollTrigger/ | official docs | Scrub, matchMedia, SplitText masks | Line-mask text reveals, matchMedia variants | Demo eases (no bounce) | All DOM motion |

## Galleries used for ongoing research

| Gallery | URL | How we use it |
| --- | --- | --- |
| Awwwards | https://www.awwwards.com/ | Filter E-commerce + Fashion + WebGL winners; study composition of SOTDs |
| Godly | https://godly.website/ | Video captures of motion — study timing, not visuals |
| Minimal Gallery | https://minimal.gallery/ | Calibrate restraint: what to remove |
| Behance / Pinterest | https://www.behance.net/ · https://www.pinterest.com/ | Moodboards for photography direction (not UI) |
| Rive Community | https://www.rive.app/community | Future: micro-interactions for icons, not installed now |

## Patterns extracted (summary)

1. Garment-as-protagonist in a single aperture (hero).
2. Spec-sheet product language: codes, mono labels, measured data.
3. Brutalist architecture as environment, fog as depth.
4. Scroll as camera: progress-mapped camera moves.
5. Luxury restraint: void space, few elements per viewport.
6. Commerce embedded in story: every look links to its products.
