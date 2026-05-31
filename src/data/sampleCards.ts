/**
 * Sample card definitions for demo
 */

import { AssetCard, SpellCard, PlanCard, PowerSourceCard } from '../models/types';

// Lantern Faction Cards
export const powerJunkie: AssetCard = {
  id: 'power_junkie',
  name: 'Power Junkie',
  type: 'Asset',
  cost: 2,
  influences: ['H'],
  speed: 'Slow',
  text: 'Evasive. Tap Fast Blitz - Channel 1',
  keywords: ['Evasive'],
  faction: ['H'],
  power: 1,
  durability: 1,
};

export const shotCaller: AssetCard = {
  id: 'shot_caller',
  name: 'Shot Caller',
  type: 'Asset',
  cost: 1,
  influences: ['L'],
  speed: 'Slow',
  text: 'Tap Fast Blitz - Amplify next spell by 1',
  keywords: ['Blitz'],
  faction: ['L'],
  power: 1,
  durability: 1,
};

export const brightHound: AssetCard = {
  id: 'bright_hound',
  name: 'Bright Hound',
  type: 'Asset',
  cost: 3,
  influences: ['L'],
  speed: 'Slow',
  text: 'Quick Attack. Cannot Block. Amplify 1',
  keywords: ['Quick Attack'],
  faction: ['L'],
  power: 3,
  durability: 3,
};

export const bloodwall: AssetCard = {
  id: 'bloodwall',
  name: 'Bloodwall',
  type: 'Asset',
  cost: 1,
  influences: ['H'],
  speed: 'Slow',
  text: 'Tap Fast Blitz - Channel 1, take 1 damage',
  keywords: ['Blitz'],
  faction: ['H'],
  power: 0,
  durability: 3,
};

export const morpher: AssetCard = {
  id: 'morpher',
  name: 'Morpher',
  type: 'Asset',
  cost: 2,
  influences: ['H'],
  speed: 'Slow',
  text: 'Target creature is 3/3 this turn',
  keywords: [],
  faction: ['H'],
  power: 3,
  durability: 1,
};

// Spells
export const glare: SpellCard = {
  id: 'glare',
  name: 'Glare',
  type: 'Spell',
  cost: 2,
  influences: ['L'],
  speed: 'Fast',
  text: 'Deal 2 to target creature, insubstantia, or plan',
  keywords: [],
  faction: ['L'],
  flux: 2,
};

export const lightblade: SpellCard = {
  id: 'lightblade',
  name: 'Lightblade',
  type: 'Spell',
  cost: 2,
  influences: ['L'],
  speed: 'Fast',
  text: 'Target Asset gets +1/+0 and quick strike on attack. Predict 3',
  keywords: ['Blitz'],
  faction: ['L'],
  flux: 1,
};

export const burst: SpellCard = {
  id: 'burst',
  name: 'Burst',
  type: 'Spell',
  cost: 2,
  influences: ['H'],
  speed: 'Fast',
  text: 'Target creature is 4/4 this turn. Fetch',
  keywords: ['Blitz'],
  faction: ['H'],
  flux: 4,
};

export const pitFight: SpellCard = {
  id: 'pit_fight',
  name: 'Pit Fight',
  type: 'Spell',
  cost: 2,
  influences: ['H'],
  speed: 'Fast',
  text: 'Warded. Two Assets deal their power to each other',
  keywords: ['Warded'],
  faction: ['H'],
  flux: 1,
};

// Plans
export const surger: PlanCard = {
  id: 'surger',
  name: 'Surger',
  type: 'Plan',
  cost: 3,
  influences: ['L'],
  speed: 'Slow',
  text: 'Amplify 1. If this plans health exceeds 10 amplify 2',
  keywords: [],
  faction: ['L'],
  durability: 5,
};

export const hubris: PlanCard = {
  id: 'hubris',
  name: 'Hubris',
  type: 'Plan',
  cost: 2,
  influences: ['D'],
  speed: 'Slow',
  text: 'Obvious. Opposing assets must attack alone. Friendly assets get +1/+1 if they attack alone',
  keywords: ['Obvious'],
  faction: ['D'],
  durability: 3,
};

export const lure: PlanCard = {
  id: 'lure',
  name: 'Lure',
  type: 'Plan',
  cost: 2,
  influences: ['H', 'H'],
  speed: 'Slow',
  text: 'Opponent creatures must attack if untapped. Obvious',
  keywords: ['Obvious', 'Blitz'],
  faction: ['H'],
  durability: 1,
};

// Power Sources
export const lanternSource: PowerSourceCard = {
  id: 'lantern_source',
  name: 'Lantern Source',
  type: 'PowerSource',
  text: 'Provides 1 power and L influence',
  influences: ['L'],
};

export const heartSource: PowerSourceCard = {
  id: 'heart_source',
  name: 'Heart Source',
  type: 'PowerSource',
  text: 'Provides 1 power and H influence',
  influences: ['H'],
};

export const versatileSource: PowerSourceCard = {
  id: 'versatile_source',
  name: 'Versatile Source',
  type: 'PowerSource',
  text: 'Select a faction influence as you play this',
  influences: ['Rainbow'],
};

// Card database
export const SAMPLE_CARDS = {
  // Assets
  power_junkie: powerJunkie,
  shot_caller: shotCaller,
  bright_hound: brightHound,
  bloodwall: bloodwall,
  morpher: morpher,
  
  // Spells
  glare: glare,
  lightblade: lightblade,
  burst: burst,
  pit_fight: pitFight,
  
  // Plans
  surger: surger,
  hubris: hubris,
  lure: lure,
  
  // Power Sources
  lantern_source: lanternSource,
  heart_source: heartSource,
  versatile_source: versatileSource,
};

// Sample deck lists
export const SAMPLE_DECK_1 = {
  power_junkie: 3,
  shot_caller: 3,
  bright_hound: 2,
  glare: 3,
  lightblade: 2,
  surger: 2,
  lantern_source: 10,
  versatile_source: 5,
};

export const SAMPLE_DECK_2 = {
  bloodwall: 3,
  morpher: 3,
  power_junkie: 2,
  burst: 3,
  pit_fight: 2,
  lure: 2,
  hubris: 1,
  heart_source: 10,
  versatile_source: 4,
};
