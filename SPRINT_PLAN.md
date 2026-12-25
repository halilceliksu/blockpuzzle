# AURELIA — Jewel Block Puzzle: 30-Sprint Benchmark Enhancement Program (150 Features)

Managed across **10 Specialized Subagents × 3 Release Cycles × 10 Sprints = 30 Sprints (5 Benchmark Enhancements per Sprint = 150 Total Enhancements)**.

## Subagent Organization (15 Enhancements Each)
1. `engine-architect` (Sprints 1, 11, 21) — Undo stack, Hold Vault, 90° CW Rotation, Aurelia Fever 2×, 9×9 Subgrid Clears, Smart Hint Solver, Special Tile Chain BFS (`row_blast`/`col_blast`/`prism`), Board Tension Telemetry, Clutch Save, Harmony Bonus, Blitz Time Delta, Move Grade (`S/A/B/C`), Placement Heatmap, Board Fingerprint, Deadlock Lookahead.
2. `block-gem-designer` (Sprints 2, 12, 22) — 37 shapes (including 5 Expert shapes), 4 Special Power-Cells, Adaptive Rescue Spawner, CW Rotation & Symmetry Utilities, Calendar Seeded Mulberry32 PRNG, Streak Treasure Boost, Gem-to-Tile Contrast Guard, Deal Fairness Budget, Mode Spawner Presets, Zero-Deadlock First-3 Deals, Dual-Gem Goal Diversity, Deal Variety Memory.
3. `level-designer` (Sprints 3, 13, 23) — Daily Calendar Puzzle Generator (7 vaults / 365 days), 9×9 Blockudoku Constellations, `parMoves` & TR/EN hints on all 30 levels, 5 Boss Vaults (`6, 12, 18, 24, 30`) + Taglines, 10 Chapter Mastery Chests, 2-Min Blitz Mode, Endless Milestones, Subgrid Mastery Stages, Level Mini-Matrix, All-Modes & Campaign Progression Validators.
4. `meta-persistence-engineer` (Sprints 4, 14, 24) — 5-Booster Economy (`undo`, `rotate`, `hammer`, `shuffle`, `bomb`) + Royal Bundle, Daily Calendar Tracker + Monthly Trophies, Daily Quests + Free Reroll, 10 Crown Ranks & XP, 18 Achievements, Schema v2 Migration, Auto-Save Resume Session, Hall of Fame (Top 5), Mastery %, Win-Streak Flame Bonus, JSON Backup Export/Import, Shareable Score Card, 282-Key TR/EN Parity.
5. `visual-renderer` (Sprints 5, 15, 25) — 6 Luxury Themes (including `royal_amethyst` & `warm_walnut` artisan woodgrain), Special Power-Tile Visuals, 9×9 3×3 Subgrid Framing, Fever Aura & Corner Filigree, Smart Hint Beacon, `LevelMiniPreview`, `RankBadge`, Live Gem Glint, WCAG 6-Theme Contrast & High-Contrast Mode, Small-Phone/Tablet Responsive & OS `prefers-reduced-motion`.
6. `vfx-animator` (Sprints 6, 16, 26) — Floating Score Popups, 3×3 Subgrid Burst, Fever Gold Embers, 9 ComboBanner Tiers, Special Laser/Prism & Milestone Bursts, `useAnimatedNumber`, Board Intro Shimmer Wave, Hold Arc Trail & Undo Rewind Ring, Victory Starburst Synchronizer, Tension Vignette, Rotate Spin Spark, Danger Perimeter Cue, Strict 7-Pool Zero-GC Caps.
7. `audio-haptics-composer` (Sprints 7, 17, 27) — 3 Selectable Sound Packs (`crystal_harp`, `artisan_wood`, `celestial_synth`) with live preview, 12-Step Combo Scale + Warm Pitch Ceiling, Fever Audio Lift, Utility/Blitz/Special SFX, Tab Auto-Suspend & Mobile `'interrupted'` Recovery, Perceptual Volume Curve, Staggered 8-Voice Gem Cascade, Micro-UI Audio & Full Haptics Parity.
8. `interaction-specialist` (Sprints 8, 18, 28) — Interactive Hold Vault + Drag-to-Hold, One-Tap/Right-Click Rotate with Symmetric Guard, Undo Controls, Memoized Fingerprint Smart Hint, Fever/Blitz/Par HUD, 9×9 Subgrid Live Clear Preview, Keyboard Pro Controls, Clutch Lifeline Pulse, ARIA Live Announcements, Auto-Save per Move.
9. `ux-pwa-specialist` (Sprints 9, 19, 29) — 5-Mode Luxury Home Hub + Auto-Resume, Crown Rank & Daily Quests, `DailyCalendarModal`, `HallOfFameModal`, `HowToPlayModal`, Live Mini-Boards & Chapter Chests on Map, Grade Seal + Shareable Score Card, JSON Backup/Restore, Lazy Code-Splitting, Offline PWA Service Worker (`public/sw.js`).
10. `qa-balance-auditor` (Sprints 10, 20, 30) — 123 Automated Vitest Unit/Integration Tests, 500-Game Monte Carlo Balance Simulation, 365-Day Daily & 30-Level Validators, Zero-Warning Production Build Verification.

## Commands
```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```
