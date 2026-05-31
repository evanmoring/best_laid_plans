# Development Plan: Best Laid Plans Card Game

## Project Overview

A browser-based multiplayer card game built in TypeScript with PHP backend for state persistence. Players can join games via game codes, with all game logic running in the browser and state synchronized through JSON serialization.

## Technical Stack

- **Frontend:** TypeScript, browser-based
- **Backend:** PHP (minimal - just state persistence)
- **State Management:** JSON serialization to files
- **Multiplayer:** Polling-based state updates (or WebSocket alternative)
- **Testing:** Jest/Vitest with automated tests using sample games
- **Build:** Webpack/Vite/ESBuild
- **UI:** Simple CSS grid, colored squares initially, minimal external modules

## Architecture Principles

- All game logic in browser (trust players not to cheat)
- State serialized as JSON and saved to PHP endpoint
- State saved to file named after game code
- Deck submission as JSON: `{card_name: count}`
- Local hotseat mode (pass the computer)
- Minimal module usage

---

## Phased Development Plan

### **Phase 0: Project Setup & Infrastructure**
**Goal:** Establish development environment and basic infrastructure

- [ ] Initialize TypeScript project with build system (webpack/vite/esbuild)
- [ ] Set up testing framework (Jest or Vitest)
- [ ] Create basic project structure (src/, tests/, dist/)
- [ ] Set up .gitignore
- [ ] Create README.md with documentation structure
- [ ] Create PHP endpoint for state persistence (save/load JSON to files)
- [ ] Implement game code join/create system
- [ ] Build state serialization/deserialization system
- [ ] Set up polling mechanism for state updates (or investigate WebSocket alternative)

**Deliverable:** Working build system, test framework, and basic multiplayer infrastructure

---

### **Phase 1: Core Data Models & Game State**
**Goal:** Define all data structures and game state management

- [ ] Define TypeScript interfaces for all card types (Asset, Spell, Plan, PowerSource, MasterPlan)
- [ ] Create card database/registry from sample_cards.md
- [ ] Build game state model (players, zones, resources, turn state)
- [ ] Implement zone classes (Hand, Deck, Graveyard, Battlefield, PlanLayers)
- [ ] Create player state (power, influence, attack token, master plan)
- [ ] Build state serialization to/from JSON
- [ ] Write tests for state management

**Deliverable:** Complete type system and state management with tests

---

### **Phase 2: Resource System & Basic Card Playing**
**Goal:** Implement power and influence mechanics

- [ ] Implement Power & Influence tracking
- [ ] Build card cost checking system
- [ ] Create "play card as power" mechanic
- [ ] Implement influence type system (L, H, C, D, S, T, Rainbow)
- [ ] Add power refresh per turn
- [ ] Build power sacrifice mechanics
- [ ] Write tests using sample game scenarios

**Deliverable:** Working resource system with cost validation

---

### **Phase 3: Priority & Turn System**
**Goal:** Implement turn structure and priority passing

- [ ] Implement priority passing system
- [ ] Build turn alternation (players alternate going first)
- [ ] Create action system (play card, attack, pass)
- [ ] Implement "both players pass = turn ends" logic
- [ ] Add attack token management
- [ ] Build turn state tracking
- [ ] Write tests for priority flow

**Deliverable:** Complete turn system with priority mechanics

---

### **Phase 4: The Stack & Card Speed**
**Goal:** Implement stack-based spell resolution

- [ ] Implement Stack (LIFO resolution)
- [ ] Create Fast vs Slow speed system
- [ ] Build response window for Fast cards
- [ ] Implement Blitz (immediate resolution, no priority pass)
- [ ] Add insubstantia targeting on stack
- [ ] Create stack resolution logic
- [ ] Write tests for complex stack interactions

**Deliverable:** Working stack system with Fast/Slow/Blitz mechanics

---

### **Phase 5: Basic Combat System**
**Goal:** Implement attacking and blocking

- [ ] Implement attacking with assets (tap attackers)
- [ ] Build blocking system
- [ ] Create damage calculation
- [ ] Add damage to plans vs assets
- [ ] Implement tapped/untapped state
- [ ] Build basic combat resolution
- [ ] Write tests for combat scenarios from sample game

**Deliverable:** Complete combat system

---

### **Phase 6: Plan Layer System**
**Goal:** Implement plan stacking and win conditions

- [ ] Implement Plan Layer stack (Front/Back)
- [ ] Build plan deployment (choosing front/back)
- [ ] Add Obvious keyword (must deploy in front)
- [ ] Create plan durability tracking
- [ ] Implement plan destruction
- [ ] Add win condition checking (all opponent plans destroyed)
- [ ] Write tests for plan mechanics

**Deliverable:** Working plan system with win conditions

---

### **Phase 7: Core Keywords (Set 1)**
**Goal:** Implement combat-related keywords

- [ ] Implement Hunter (attack untapped assets, hidden plans)
- [ ] Add Quick Strike/Quick Attack
- [ ] Build Spillover damage
- [ ] Implement Evasive
- [ ] Add Venomous
- [ ] Create Warded
- [ ] Write tests for keyword interactions

**Deliverable:** Core combat keywords working

---

### **Phase 8: Spell System & Flux**
**Goal:** Implement spell-specific mechanics

- [ ] Implement Flux tracking on spells
- [ ] Build Amplify mechanic
- [ ] Add spell damage to flux
- [ ] Create spell fizzle (flux reaches 0)
- [ ] Implement spell targeting (assets, plans, insubstantia)
- [ ] Write tests for spell mechanics from sample game

**Deliverable:** Complete spell system with Flux and Amplify

---

### **Phase 9: Core Keywords (Set 2)**
**Goal:** Implement utility keywords

- [ ] Implement Channel (temporary power)
- [ ] Add Fetch (add power source to hand)
- [ ] Build Predict X (look at top X, reorder/discard)
- [ ] Implement Reveal X
- [ ] Add Greedy (cannot be used as power)
- [ ] Create Regeneration
- [ ] Implement Decay
- [ ] Write tests for these keywords

**Deliverable:** Utility keywords implemented

---

### **Phase 10: Capture/Warden System**
**Goal:** Implement capture mechanics

- [ ] Build Capture mechanic (imprison cards)
- [ ] Implement Warden tracking
- [ ] Add capture inheritance (warden captured)
- [ ] Create release mechanics (different protocols)
- [ ] Handle captured assets/spells/power differently
- [ ] Write tests for complex capture scenarios

**Deliverable:** Complete capture/warden system

---

### **Phase 11: Hidden Cards & Special Mechanics**
**Goal:** Implement hidden card mechanics

- [ ] Implement Hidden keyword (face-down for 2 power)
- [ ] Build reveal system (alternate cost, Fast Blitz)
- [ ] Add Tether mechanic
- [ ] Implement Dissolve (transfer durability)
- [ ] Create Inert status
- [ ] Write tests for hidden card interactions

**Deliverable:** Hidden card system working

---

### **Phase 12: Master Plans & Familiars**
**Goal:** Implement Master Plan system

- [ ] Implement Master Plan selection at game start
- [ ] Build Master Plan passive abilities (banking power effects)
- [ ] Create Quest tracking systems
- [ ] Implement Familiar summoning conditions
- [ ] Add all 8 Master Plans from sample_cards.md
- [ ] Write tests for Master Plan mechanics

**Deliverable:** Complete Master Plan system

---

### **Phase 13: Deck Building & Game Initialization**
**Goal:** Implement deck loading and game setup

- [ ] Create deck JSON format {card_name: count}
- [ ] Implement deck validation (legal cards, counts)
- [ ] Build deck loading system
- [ ] Create starting hand (2 power sources selected + draw 5)
- [ ] Implement shuffle algorithm
- [ ] Add deck submission interface
- [ ] Write tests for deck building

**Deliverable:** Deck system and game initialization

---

### **Phase 14: Basic UI - Game Board**
**Goal:** Create visual game board

- [ ] Create HTML structure for game zones
- [ ] Build CSS grid layout for battlefield
- [ ] Implement plan layer visualization (stacked)
- [ ] Create hand display
- [ ] Add graveyard/deck counters
- [ ] Build resource displays (power, influence, attack token)
- [ ] Use colored squares/simple shapes initially

**Deliverable:** Basic playable UI

---

### **Phase 15: Basic UI - Card Interaction**
**Goal:** Implement player interactions

- [ ] Implement card click/selection
- [ ] Build play card interface
- [ ] Create target selection system
- [ ] Add attack declaration UI
- [ ] Implement block declaration UI
- [ ] Build priority pass button
- [ ] Add visual feedback for valid actions

**Deliverable:** Interactive UI for all game actions

---

### **Phase 16: UI - Stack & Priority Visualization**
**Goal:** Visualize stack and priority

- [ ] Create stack display (show cards in LIFO order)
- [ ] Build priority indicator (whose turn to act)
- [ ] Add response window UI
- [ ] Implement Fast card highlighting during response
- [ ] Create visual for Blitz resolution
- [ ] Add turn phase indicators

**Deliverable:** Complete stack and priority visualization

---

### **Phase 17: UI - Animation & Polish**
**Goal:** Add visual feedback and animations

- [ ] Implement card movement animations (simple)
- [ ] Add damage/healing visual feedback
- [ ] Create combat animation (attackers/blockers)
- [ ] Build stack resolution animation
- [ ] Add state transition effects
- [ ] Implement simple layering for overlapping cards

**Deliverable:** Polished UI with animations

---

### **Phase 18: Multiplayer Integration**
**Goal:** Connect multiplayer infrastructure

- [ ] Integrate state save to PHP endpoint
- [ ] Implement state polling/loading
- [ ] Add game code join/create UI
- [ ] Build connection status indicators
- [ ] Handle state conflicts/race conditions
- [ ] Add "waiting for opponent" UI
- [ ] Test multiplayer flow

**Deliverable:** Working online multiplayer

---

### **Phase 19: Local Hotseat Mode**
**Goal:** Implement local multiplayer

- [ ] Implement "pass the computer" mode
- [ ] Add player switch screen
- [ ] Build hand hiding between switches
- [ ] Create local game state management
- [ ] Test full game locally

**Deliverable:** Local hotseat multiplayer

---

### **Phase 20: Complete Card Implementation**
**Goal:** Implement all cards from design

- [ ] Implement all cards from sample_cards.md
- [ ] Add all faction-specific mechanics
- [ ] Create Thunder Dice randomness system
- [ ] Implement multi-faction cards
- [ ] Build all Power Source types
- [ ] Write comprehensive tests for all cards

**Deliverable:** Complete card database

---

### **Phase 21: Integration Testing**
**Goal:** Comprehensive testing

- [ ] Recreate sample_game.md as automated test
- [ ] Test all keyword combinations
- [ ] Verify complex interactions
- [ ] Test edge cases
- [ ] Performance testing
- [ ] Bug fixing

**Deliverable:** Fully tested game

---

### **Phase 22: Documentation & Polish**
**Goal:** Complete documentation

- [ ] Complete README with setup instructions
- [ ] Document game rules in-app
- [ ] Add card database documentation
- [ ] Create developer documentation
- [ ] Add inline code comments
- [ ] Final UI polish

**Deliverable:** Production-ready game with documentation

---

## Recommended Development Milestones

### **Milestone 1: Playable Core**
**Phases:** 0-6, 13-14
**Goal:** Can play cards, basic combat, win/lose conditions, basic UI
**Estimated Completion:** ~30% of total work

### **Milestone 2: Full Mechanics**
**Phases:** 7-12, 15-17
**Goal:** All keywords, complete game rules, full UI
**Estimated Completion:** ~60% of total work

### **Milestone 3: Multiplayer**
**Phases:** 18-19
**Goal:** Online and local multiplayer working
**Estimated Completion:** ~75% of total work

### **Milestone 4: Complete Game**
**Phases:** 20-22
**Goal:** All cards, testing, documentation
**Estimated Completion:** 100%

---

## Current Status

**Current Phase:** Phase 0 (Not Started)
**Completed Phases:** None
**Next Steps:** Begin Phase 0 - Project Setup & Infrastructure

---

## Notes

- Prioritize getting to Milestone 1 for early playability
- Tests should be written alongside each phase
- UI can remain simple (colored squares) until mechanics are solid
- Consider WebSocket alternative to polling for better multiplayer experience
- Keep modules minimal as specified in requirements
