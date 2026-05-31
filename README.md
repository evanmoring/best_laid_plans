# Best Laid Plans - Card Game

A browser-based multiplayer card game built in TypeScript with strategic gameplay involving Plans, Assets, and Spells.

## Project Status

Currently in development. See [DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md) for the full roadmap.

### Current Phase: Phase 0-5 Complete
- ✅ Project setup and infrastructure
- ✅ Core data models and game state
- ✅ Resource system and basic card playing
- ✅ Priority & turn system
- ✅ The Stack & card speed
- ✅ Basic combat system

**Tests:** 22 passing tests

## Tech Stack

- **Frontend:** TypeScript, Vite
- **Backend:** PHP (minimal - state persistence only)
- **Testing:** Vitest
- **State Management:** JSON serialization

## Project Structure

```
best_laid_plans/
├── src/              # TypeScript source code
│   ├── core/         # Core game logic
│   ├── models/       # Data models and types
│   ├── ui/           # UI components
│   └── multiplayer/  # Multiplayer/networking code
├── tests/            # Test files
├── server/           # PHP backend for state persistence
├── dist/             # Build output
└── docs/             # Additional documentation
```

## Setup

### Prerequisites
- Node.js 18+ (Note: Some dependencies prefer Node 20+)
- npm
- PHP 7.4+ (for multiplayer backend)

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## Development

### Running Locally

```bash
# Start development server
npm run dev
```

The game will be available at `http://localhost:3000`

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Game Overview

Best Laid Plans is a strategic card game where players:
- Build decks from multiple factions (Lantern, Clock, Heart, Hand, Scales, Thunder Dice)
- Play Assets, Spells, and Plans to defeat opponents
- Manage Power and Influence resources
- Use a priority-based turn system with a Stack for spell resolution
- Protect their Plan Layers while destroying opponent plans

**Win Condition:** Destroy all of your opponent's plans.

## Key Mechanics

- **Plan Layers:** Stacked plans that represent your proximity to defeat
- **The Stack:** Last-in-first-out resolution for spells and abilities
- **Priority System:** Players alternate taking actions
- **Power & Influence:** Resources for playing cards
- **Master Plans:** Special starting plans with unique abilities and quests

## Documentation

- [Design Document](./design_doc.md) - Complete game rules
- [Development Plan](./DEVELOPMENT_PLAN.md) - Phased development roadmap
- [Sample Game](./sample_game.md) - Example gameplay walkthrough
- [Sample Cards](./sample_cards.md) - Card database

## Multiplayer

The game supports:
- **Online Multiplayer:** Join games via game codes with state synced through PHP backend
- **Local Hotseat:** Pass-and-play on the same computer

## Contributing

This project is currently in early development. See DEVELOPMENT_PLAN.md for current priorities.

## License

ISC
