# Prompt — Full Landing Redesign (chosen direction)

Use after Daniel has picked a direction (from the design-directions task) to
replace the production landing. Best model: Fable/Opus-tier.
Copy everything below the line, filling in the direction name.

---

You are working in the Cookd repository. Daniel has chosen the landing
direction **«DIRECTION NAME — link its prototype/doc»**. Your task: implement
it as the production landing page and extend its voice to the adjacent
marketing surfaces, replacing the current "A Year, Kept" implementation.

**Read first:** `AGENTS.md`, `docs/AGENT_START_HERE.md`,
`docs/agents/playbooks/landing-redesign.md`, `docs/features/DESIGN_SYSTEM.md`,
`docs/strategy/LAUNCH_MARKETING_PLAN_2026.md` §3–4, the chosen prototype code,
and `docs/operations/SEO_LAUNCH_CHECKLIST.md` (what must survive). Claude
Code: apply the `eastbase-premium-ui` skill.

**Steps:**
1. Rebuild `src/app/(marketing)/page.tsx` on the chosen direction — real
   components in `src/components/marketing/`, reusing motion primitives
   (`Reveal`, `Counter`) and signature utilities; extract new reusable
   set-pieces properly rather than copying prototype code verbatim.
2. Preserve/carry over: metadata + canonical, all JSON-LD blocks (update their
   content if copy changed), the FAQ (content may evolve — keep JSON-LD in
   sync), pricing sourced from `src/lib/billing/plans.ts`, footer legal/support
   links.
3. Extend the direction's voice where it drifts: `/pricing`, `/example`, the
   OG image (`public/marketing/social/cookd-open-graph-1200x630.png`), and
   `src/lib/seo.ts` descriptions — only as far as consistency requires.
4. Update `public/llms.txt` / `llms-full.txt` / `ai-discovery.json` if the
   pitch/tagline changed.
5. Delete the `/design-directions/*` prototypes; move the directions doc to
   `docs/archive/ui/` marked `historical` with the decision recorded; update
   `docs/features/DESIGN_SYSTEM.md` if the redesign added signature
   elements/utilities.

**Scope boundaries:** marketing surfaces + their SEO wiring + docs. Don't
touch app routes, auth, billing logic, or schema.

**Quality bar:** distinct above-the-fold story (what/for whom/why trust);
Cookd-specific copy, zero invented traction; tokens only, no gradient
backgrounds; designed at 375px/768px/desktop, light+dark; reduced-motion safe;
`pnpm build` clean.

**Safety:** no pushes; no production changes; no new dependencies without
flagging.

**Checks:** `pnpm typecheck && pnpm lint && pnpm build`; manual pass of `/`,
`/pricing`, `/example` (both themes, mobile+desktop, keyboard nav); confirm
JSON-LD validity.

**Git:** separable conventional commits (e.g. `feat(marketing): rebuild the
landing on «direction»`, `feat(seo): align OG + metadata`, `chore: remove
design-direction prototypes`).

**Report:** what changed per surface, copy decisions, SEO surfaces touched and
verified, docs updated, screenshots, and anything intentionally left for a
follow-up.
