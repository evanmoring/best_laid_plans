/**
 * Core type definitions for the game
 */

// Faction types
export type Faction = 'L' | 'H' | 'C' | 'D' | 'S' | 'T'; // Lantern, Heart, Clock, Hand, Scales, Thunder
export type InfluenceType = Faction | 'Rainbow';

// Card speeds
export type CardSpeed = 'Slow' | 'Fast' | 'Fast Blitz' | 'Slow Blitz';

// Card types
export type CardType = 'Asset' | 'Spell' | 'Plan' | 'PowerSource' | 'MasterPlan';

// Keywords
export type Keyword = 
  | 'Blitz'
  | 'Hunter'
  | 'Amplify'
  | 'Obvious'
  | 'Greedy'
  | 'Warded'
  | 'Quick Strike'
  | 'Quick Attack'
  | 'Spillover'
  | 'Capture'
  | 'Hidden'
  | 'Evasive'
  | 'Venomous'
  | 'Channel'
  | 'Regeneration'
  | 'Decay'
  | 'Fetch'
  | 'Predict'
  | 'Tether'
  | 'Dissolve'
  | 'Reveal'
  | 'Inert';

// Base card interface
export interface Card {
  id: string;
  name: string;
  type: CardType;
  cost: number;
  influences: Faction[];
  speed: CardSpeed;
  text: string;
  keywords: Keyword[];
  faction: Faction[];
}

// Asset card
export interface AssetCard extends Card {
  type: 'Asset';
  power: number;
  durability: number;
  alternateCost?: {
    cost: number;
    influences: Faction[];
  };
}

// Spell card
export interface SpellCard extends Card {
  type: 'Spell';
  flux: number | string; // Can be a number or variable like "X"
}

// Plan card
export interface PlanCard extends Card {
  type: 'Plan';
  durability: number;
  alternateCost?: {
    cost: number;
    influences: Faction[];
  };
}

// Power Source card
export interface PowerSourceCard {
  id: string;
  name: string;
  type: 'PowerSource';
  influences: InfluenceType[];
  text?: string;
}

// Master Plan card
export interface MasterPlanCard {
  id: string;
  name: string;
  type: 'MasterPlan';
  durability: number;
  passiveAbility: {
    cost: number;
    effect: string;
  };
  quest: {
    description: string;
    requirement: string;
  };
  familiar: {
    name: string;
    cost: number;
    speed: CardSpeed;
    text: string;
    power: number;
    durability: number;
  };
}

// Union type for all cards
export type AnyCard = AssetCard | SpellCard | PlanCard | PowerSourceCard | MasterPlanCard;

// Player influence tracking
export interface InfluencePool {
  L: number; // Lantern
  H: number; // Heart
  C: number; // Clock
  D: number; // Hand
  S: number; // Scales
  T: number; // Thunder
}

// Cost requirement
export interface CostRequirement {
  power: number;
  influences: Partial<InfluencePool>;
}
