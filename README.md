# Worksample Lab

**Performance-based cognitive aptitude battery** modeled on published psychometric worksample research — built on an ultra-low-cost **Cloudflare Workers + Static Assets + KV + Stripe + Gemini** stack (~\$0–\$5/month fixed cost).

## Highlights
- **11 Timed Performance Worksamples** (not self-report personality quizzes):
  1. **3D Spatial Reasoning** (procedural Paper Folding engine) *(Free)*
  2. **Diagnostic Synthesis** (rapid concept grouping) *(Free)*
  3. **Idea Fluency** (90-second divergent flow sprint) *(Free)*
  4. **Logical Structuring** (conceptual & deductive ordering)
  5. **Perceptual Speed** (45-second symbol checking sprint)
  6. **Quantitative Patterns** (progressive number series)
  7. **Associative Word Memory** (paired-associate encoding & recall)
  8. **Visual Recall & Inspection** (flashed geometric blueprints + 4×4 diff boards)
  9. **Planning Horizon** (abstract plate possibility scanning)
  10. **Work Style & Vocabulary** (Team Generalist ↔ Independent Specialist + Knowledge Multiplier)
  11. **Auditory Precision** *(optional Web Audio API pitch & tonal memory)*
- **Expanded 68-Role Whole-Spectrum Career & Salary Explorer** with typical U.S. pay ranges, growth outlook, entry paths, search/sort/filters, and opposite-pole matching.
- **Local-First Multi-Profile Family Memory** (`localStorage` + JSON backup/merge) + **QR Family Sync Room** (pure KV, 7-day TTL, zero Durable Objects) so family members can test on separate phones/laptops and view everyone on one overlaid Radar Chart & 2×2 Matrix.
- **One-Time Lifetime Pricing (No Subscriptions):** \$29 Solo Lifetime · \$49 Family Pack (up to 6) · \$149 Coach Pack (15 seats) + private `VIP_HOST_CODE` for owner/family access.
- **Metered AI Career Counselor** (Gemini 2.5 Flash — <\$0.02 per full user debrief).
- **Anonymized Empirical Norm Histogram Collector** (zero PII) to build real population percentiles over time.
- **Built-In SEO & LLM Discovery Engine:** 8 static comparison & free micro-tool landing pages (`src/seo-pages.mjs`), `JSON-LD`, `/robots.txt` with `Content-signal`, `/sitemap.xml`, and `/llms.txt`.

## Local Development & Verification

```bash
# Build worker/public/ (index.html + 8 SEO landing pages)
node build.mjs

# Run automated smoke tests (build, Worker APIs, Stripe HMAC, KV Family Sync, Norms, SEO routes)
node qa-smoke.mjs

# Run local Cloudflare Worker dev server
cd worker && npm install && npm run dev
```

See [worker/DEPLOY.md](worker/DEPLOY.md) for the 5-minute production deployment walkthrough.
