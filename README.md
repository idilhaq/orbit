# Orbit — Anti-Drift Resolution Observatory

> **Keep your year in orbit.** A behavioral-science-inspired New Year's resolution tracker built around gravitational momentum, adaptive effort tiers, and compassionate course correction—not fragile streaks.

---

## 1. The Concept: Why Ordinary Trackers Fail

Most resolution apps treat human consistency like a binary light switch: **done** or **broken**. By mid-January (often called *"Quitter's Day"*), that design actively pushes people to give up:

| Why People Lose Track | Ordinary Tracker Failure | How **Orbit** Solves It |
|---|---|---|
| **The "What-the-Hell" Effect** | Miss one day → streak resets to `0` → shame spiral → quit entirely. | **Gravitational Orbit Lock (`8%–100%`)**: Momentum decays gently over time instead of snapping to zero. You see drift early and pull back in. |
| **All-or-Nothing Perfectionism** | Only accepts the full workout/session, even on exhausted days. | **3-Gear Effort System (`Spark` / `Cruise` / `Full Burn`) + Daily Energy Dial**: A 2-minute *Spark* still stabilizes your orbit on low-energy days. |
| **Future-Me Amnesia** | On a tired Tuesday in March, you forget why you cared on Dec 31. | **Sealed Time Capsules**: Every resolution carries a personal *"Why"* and *"Rescue Note"* written by Past-You, ready to unseal whenever a planet starts drifting. |
| **Life Emergencies** | Travel, illness, or work crunches ruin months of progress. | **Guilt-Free Orbit Shields**: Freeze gravitational decay for 3, 5, or 7 days on purpose without breaking your system. |
| **Zombie Goals** | Outdated goals sit on screen forever generating quiet guilt. | **Retire with Honor**: Consciously release a resolution to the Time Vault alongside one lesson learned. |

---

## 2. How the App Works

### Observatory (Main View)
The Observatory pairs a live 60fps **Gravity Map** with a **Tactical Control Deck**:
- **Center North Star**: Your editable 2027 guiding identity (e.g., *"Become someone who creates, moves & stays curious"*). Click it in the header to personalize it anytime.
- **Orbiting Planets**: Each resolution orbits the North Star at a distance inversely proportional to its **Orbit Lock %**—the stronger your momentum, the tighter and closer the orbit:
  - **Locked In (`78%–100%`)**: Tight inner ring; high momentum.
  - **Cruising (`50%–77%`)**: Healthy middle orbit.
  - **Drifting (`26%–49%`)**: Outer warning ring; displays a pulsing coral gravitational tether back to the North Star and surfaces the Rescue banner.
  - **Escape Rim (`8%–25%`)**: Critical drift floor (planets never auto-delete; a single 2-minute Spark arrests drift).
  - **Orbit Shielded**: Rotating cyan energy ring indicating gravity decay is paused.
- **Click any planet** (or use the quick-selector pills) to inspect its telemetry and fire a Thrust Burn.

### Adaptive 3-Gear Thrust Burns & Daily Energy Dial
At the top of the app, set **Today's Energy** (`Low` / `Steady` / `High`). Every resolution automatically highlights the matching gear:
1. **Spark (`+14%` Orbit Lock)** — The 2-minute minimum viable version for tired days (e.g., *"Read 2 pages before touching my phone"*).
2. **Cruise (`+24%` Orbit Lock)** — Your standard target session.
3. **Full Burn (`+34%` Orbit Lock)** — High-energy stretch session.

**Same-Day Upgrades:** If you log a `Spark` in the morning (`+14%`) and later find energy for a `Cruise`, firing `Cruise` upgrades today's log entry and awards only the delta (`+10%`)—never double-counting.

### Course Correction: Sealed Time Capsules & Friction Triage
Clicking **Rescue** on any resolution opens the two-tab **Course Correction** modal:
1. **Letter from Past-You**: Break the wax seal to read your original motivation and compassionate rescue note, with a one-click **"Fire 2-Min Spark Now"** button.
2. **Friction Triage**: Diagnose *why* you're slipping and adapt the system:
   - *Too intimidating?* → **Shrink the Spark** inline (also grants `+10%` orbit stabilization).
   - *Keep forgetting?* → Update your **Anchor Cue** (*"Right after I [existing habit], I will [Spark]"*).
   - *Life got chaotic?* → Engage an **Orbit Shield** for 3, 5, or 7 days.
   - *Priorities changed?* → **Retire with Honor** into the Time Vault with a recorded takeaway.

### 2027 Horizon (Trajectory & Constellation Strip)
- **Trajectory Simulator**: Extrapolates your current burn cadence across the remaining days of 2027, with an interactive slider (*"What if I fire +N extra 2-min Sparks on tired weeks?"*) to show how tiny habits compound over 365 days.
- **No-Guilt Constellation Strip**: A 21-day rolling dot matrix showing Sparks (amber), Cruises (teal), Full Burns (violet), and Shields (sky blue). Quiet days are simply dark space—never punitive red X's.
- **Captain's Flight Log**: Chronological feed of burns, notes, shields, and recalibrations.

### Time Vault & Data Portability
- Browse every sealed Time Capsule letter across active resolutions.
- Revisit your **Hall of Honorable Retirements** (and re-launch any retired orbit at `60%` if it fits your life again).
- **Export / Import JSON** backups directly from the Vault.

### Interactive Demo & Time Simulator
On first launch, the app loads a **Jan 14, 2027 ("Quitter's Day")** demo universe featuring four planets in different orbital states (`Locked In`, `Cruising`, `Drifting`, and `Shielded`).
- Click **`+1d`** or **`+4d`** in the top bar to fast-forward time and watch orbital gravity pull unburned planets outward while shielded planets hold steady.
- Click **`Start My Real 2027`** to reset to Day 1 (`Jan 1, 2027`) and forge your own resolutions via the 3-step **Resolution Forge** (with optional quick-start blueprints).

---

## 3. Technical Architecture

### Tech Stack
- **UI Framework**: React 19 (`react`, `react-dom`)
- **Build Tool**: Vite 7 (`vite`, `@vitejs/plugin-react`)
- **Styling & Themes**: Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`) with dual **Night Observatory (Dark)** and **Daylight Orrery (Light)** themes powered by CSS variables + class-driven `dark:` tokens, and proportional typography (`Inter`, `Newsreader`, `JetBrains Mono` with `tabular-nums`)
- **Icons**: `lucide-react`
- **Graphics**: Native HTML5 `<canvas>` 2D API (zero external animation/charting libraries)
- **Audio**: Native Web Audio API synthesizer (zero external audio files; works 100% offline)
- **Persistence**: Browser `localStorage` + JSON Export/Import

### Project Structure
```text
orbit/
├── index.html                           # App entry & dark-theme shell
├── package.json                         # Dependencies & npm scripts
├── vite.config.js                       # Vite + React + Tailwind v4 plugin config
└── src/
    ├── main.jsx                         # React root mount
    ├── index.css                        # Tailwind v4 import, glass/capsule themes, scrollbars
    ├── App.jsx                          # Top-level state orchestration, persistence, modals, toasts
    ├── data/
    │   └── presets.js                   # Quitter's Day demo universe, fresh state, & 5 resolution blueprints
    ├── engine/
    │   ├── orbitEngine.js               # Pure domain logic: gravity math, thrust burns, upgrades, projections
    │   └── soundEngine.js               # Procedural Web Audio chimes for burns, shields, and capsules
    └── components/
        ├── TopBar.jsx                   # North Star editor, Audio Mixer, Energy Dial, Time Simulator
        ├── MobileBottomNav.jsx          # Thumb-friendly fixed mobile navigation bar with drift badge
        ├── OrbitalCanvas.jsx            # 60fps Retina HTML5 Canvas gravity map + touch hit detection
        ├── ResolutionDeck.jsx           # Selected planet telemetry, adaptive 3-gear cards, thrust trigger
        ├── RescueModal.jsx              # Wax-seal Time Capsule reader + 4-path Friction Triage editor
        ├── CreateResolutionModal.jsx    # 3-step Resolution Forge with quick-fill templates
        ├── HorizonView.jsx              # 2027 trajectory simulator, constellation strip, Captain's Flight Log
        └── VaultView.jsx                # Time Capsule gallery, Hall of Retirements, JSON backup tools
```

### Core Physics & Math (`src/engine/orbitEngine.js`)

1. **Cadence-Aware Gravitational Decay**
   Each cadence defines a grace window before gravity begins pulling a planet outward, evaluated day-by-day inside `advanceSimulationDays(state, daysToAdd)`:
   - `daily`: **1 grace day**, then **`-8.5%` / day**
   - `3x_week`: **2 grace days**, then **`-5.5%` / day**
   - `weekly`: **4 grace days**, then **`-3.8%` / day**
   - If `currentDay <= shieldUntilDay`, decay is **`0%`**.
   - Orbit Lock is clamped to **`[8, 100]`** so a planet never disappears.

2. **Altitude-to-Radius & Keplerian Motion (`OrbitalCanvas.jsx`)**
   - Normalized orbital radius maps `100%` Orbit Lock to `minR` (closest to the North Star) and `8%` to `maxR` (outer boundary):
     ```js
     radius = minR + ((100 - altitude) / 92) * (maxR - minR)
     ```
   - Radii animate via per-frame spring easing (`displayRadius += (targetRadius - displayRadius) * 0.085`), so thrust burns smoothly pull planets inward and time-skips visibly drift them outward.
   - Angular velocity scales with Orbit Lock (`keplerFactor = 0.7 + (altitude / 100) * 0.7`), giving locked-in inner orbits faster, snappier orbital motion and slowing down on hover for easy clicking.
   - Canvas state (`angles`, `radii`, `particles`, `shockwaves`, `stars`) lives in a `useRef` outside React renders, scaled cleanly by `devicePixelRatio` (capped at `2x`) via `ResizeObserver`.

3. **Same-Day Thrust Upgrade Logic**
   `applyThrustBurn(state, resolutionId, tier, note)` checks if a burn already exists for `(resolutionId, currentDay)`:
   - New burn today → applies full tier boost (`+14`, `+24`, or `+34`).
   - Higher tier same day → updates the existing log entry and applies `TIER_CONFIG[newTier].boost - TIER_CONFIG[oldTier].boost`.
   - Same or lower tier same day → applies `+0%` (still lets you attach/edit a note).

4. **Year-End Trajectory Projection**
   `computeTrajectory(state, extraSparksPerWeek)` calculates:
   ```text
   dailyRate = totalBurnsSoFar / max(1, currentDay)
   remainingDays = max(0, 365 - currentDay)
   projectedTotal = totalBurnsSoFar + round(dailyRate * remainingDays) + round(extraSparksPerWeek * (remainingDays / 7))
   ```

### Synthesized Audio Engine (`src/engine/soundEngine.js`)
Uses the native Web Audio API (`AudioContext`, `OscillatorNode`, `BiquadFilterNode`, looping procedural noise buffers, and smooth exponential `GainNode` fades) with **zero external audio files**:

- **Procedural Background Soundscapes** (toggleable from the **Ambient** mixer in the top bar, with real-time volume slider and 3 switchable moods):
  - **Deep Observatory**: Warm detuned `Dmaj9` celestial pad routed through an LFO-modulated breathing low-pass filter, subtle cosmic air layer, and periodic distant D-Lydian starlight chimes.
  - **Solar Wind**: Soft filtered brown/pink cosmic breeze paired with a deep `C2/C3/G3` sub-orbital drone for deep focus.
  - **Quiet Pulse**: Minimalist meditative open-fifth (`D2/A2/D3/A3`) drone without chimes.
- **UI Interaction Chimes (SFX)** (independently toggleable inside the audio mixer):
  - `Spark`: Warm two-note major third (`A4 → C#5`)
  - `Cruise`: Ascending triad (`G4 → B4 → D5`)
  - `Full Burn`: Resonant four-note celestial chord (`E4 → A4 → C#5 → E5`)
  - `Shield` & `Time Capsule`: Soft sine/triangle chimes

### State Persistence Schema
State automatically syncs to `localStorage` under the key `orbit-state-v1`:

```json
{
  "isDemo": true,
  "northStar": "Become someone who creates, moves & stays curious",
  "currentDay": 14,
  "energyLevel": "steady",
  "soundEnabled": true,
  "resolutions": [
    {
      "id": "res-move",
      "title": "Move Every Morning",
      "color": "#2DD4BF",
      "cadence": "daily",
      "altitude": 88,
      "tiers": {
        "spark": "Put on shoes & walk outside for 5 min",
        "cruise": "30-min run, stretch, or gym session",
        "full": "5km+ run or full 60-min strength workout"
      },
      "anchorCue": "Right after pouring morning coffee",
      "timeCapsule": {
        "why": "...",
        "rescueNote": "...",
        "sealedDate": "Dec 31, 2026"
      },
      "shieldUntilDay": null,
      "shieldReason": null,
      "lastBurnDay": 13,
      "createdDay": 1
    }
  ],
  "retired": [],
  "logs": []
}
```

---

## 4. Getting Started

### Prerequisites
- Node.js 18+ (tested on Node v22)
- npm

### Installation & Development
```bash
# Install dependencies
npm install

# Start the local dev server (default: http://localhost:5173)
npm run dev
```

### Production Build & Preview
```bash
# Build optimized production assets into dist/
npm run build

# Preview the production build locally
npm run preview
```

### Customizing the Physics or Blueprints
- **Tune decay rates, grace days, or thrust boosts**: Edit `CADENCE_CONFIG` and `TIER_CONFIG` in [`src/engine/orbitEngine.js`](src/engine/orbitEngine.js).
- **Add/edit planet colors**: Update `PLANET_PALETTE` in [`src/engine/orbitEngine.js`](src/engine/orbitEngine.js).
- **Add custom Resolution Forge blueprints**: Append entries to `RESOLUTION_TEMPLATES` in [`src/data/presets.js`](src/data/presets.js).
