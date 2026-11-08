# NØVA documentation index

Start with `../CLAUDE.md` (orientation) and `../AGENTS.md` (engineering rules).

| Document | Read it when | Owner role |
| --- | --- | --- |
| `PROJECT_OVERVIEW.md` | First day; explaining NØVA to anyone | Product |
| `EXISTING_PROJECT_AUDIT.md` | Understanding what milestone 1 built and how it was classified | Architecture |
| `PRODUCT_REQUIREMENTS.md` | Scoping any feature; checking acceptance criteria | Product |
| `ROUTES_AND_FLOWS.md` | Adding a page; sitemap, rendering mode, user flows | Product + FE |
| `DATA_MODEL.md` | Any product/cart/order/account data work | Architecture |
| `I18N.md` | Any user-facing string, locale routing, RTL layout | FE |
| `TECH_STACK.md` | Adding/upgrading a dependency | Architecture |
| `ARCHITECTURE.md` | Creating files, modules, data flow, server/client splits | Architecture |
| `../DESIGN.md` | Any visual work — tokens, type, components, states (**rules**) | Design |
| `DESIGN_SYSTEM.md` | Finding which component/token already exists (**inventory**) | Design + FE |
| `ART_DIRECTION.md` | Composing a new section/page; judging if something is "on brand" | Art direction |
| `VISUAL_REFERENCES.md` | Looking for inspiration; checking what not to copy | Art direction |
| `../MOTION.md` | Any animation — ownership, timing, easing, cleanup (**rules**) | Motion |
| `MOTION_SYSTEM.md` | Implementing/changing a specific timeline (**specs**) | Motion |
| `3D_PIPELINE.md` | Historical: the 3D hero was removed (D-028) | 3D |
| `../ASSETS.md` | Adding any file to `public/` (**standards + register**) | Art direction |
| `ASSET_GUIDELINES.md` | Sourcing assets; licence research; photography/3D sources | Art direction |
| `RESPONSIVE_STRATEGY.md` | Layout and 3D behaviour per breakpoint | Design + FE |
| `PERFORMANCE_GUIDELINES.md` | Budgets, review process, measured results | Performance |
| `ACCESSIBILITY.md` | Any interactive component; dialogs; motion preferences | Accessibility |
| `CODING_STANDARDS.md` | Code patterns with examples (detail behind `AGENTS.md`) | Architecture |
| `TESTING_STRATEGY.md` | Writing tests; what must be covered | QA |
| `IMPLEMENTATION_ROADMAP.md` | What is done, what is next, known issues | Everyone |
| `DECISION_LOG.md` | Before changing anything foundational | Architecture |

### Why some suggested files live at the root

`DESIGN.md`, `MOTION.md` and `ASSETS.md` hold the *rules* and sit at the repo root so agents load them
quickly. Their `docs/` companions (`DESIGN_SYSTEM.md`, `MOTION_SYSTEM.md`, `ASSET_GUIDELINES.md`)
hold the *inventory/specs/research* — different content, no duplication. See DECISION_LOG D-013.
