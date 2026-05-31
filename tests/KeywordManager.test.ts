/**
 * Tests for KeywordManager (Phases 7-9)
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { KeywordManager } from '../src/core/KeywordManager';
import { PlayerState } from '../src/models/PlayerState';
import { CardInstance } from '../src/models/CardInstance';
import { AssetCard, SpellCard, PlanCard } from '../src/models/types';

describe('KeywordManager', () => {
  let player: PlayerState;

  beforeEach(() => {
    player = new PlayerState('player1', 'Test Player');
  });

  describe('Channel', () => {
    it('should add temporary power without increasing total', () => {
      player.addPower(3);
      
      KeywordManager.channel(player, 2);
      
      expect(player.availablePower).toBe(5); // 3 + 2
      expect(player.totalPower).toBe(3); // Unchanged
    });
  });

  describe('Fetch', () => {
    it('should add a power source to hand', () => {
      const initialHandSize = player.hand.count();
      
      KeywordManager.fetch(player, 'L');
      
      expect(player.hand.count()).toBe(initialHandSize + 1);
      const cards = player.hand.getAll();
      const powerSource = cards[cards.length - 1];
      expect(powerSource.card.type).toBe('PowerSource');
    });
  });

  describe('Predict', () => {
    it('should allow looking at top cards and discarding some', () => {
      // Add some cards to deck
      for (let i = 0; i < 5; i++) {
        const card: AssetCard = {
          id: `card_${i}`,
          name: `Card ${i}`,
          type: 'Asset',
          cost: 1,
          influences: ['L'],
          speed: 'Slow',
          text: 'Test',
          keywords: [],
          faction: ['L'],
          power: 1,
          durability: 1,
        };
        player.deck.add(new CardInstance(card));
      }

      const initialDeckSize = player.deck.count();
      const initialGraveyardSize = player.graveyard.count();
      
      // Look at top 3, discard indices 0 and 2
      const remaining = KeywordManager.predict(player, 3, [0, 2]);
      
      expect(remaining.length).toBe(1); // 3 - 2 discarded
      expect(player.graveyard.count()).toBe(initialGraveyardSize + 2);
    });
  });

  describe('Amplify', () => {
    it('should increase spell flux', () => {
      const spell: SpellCard = {
        id: 'test_spell',
        name: 'Test Spell',
        type: 'Spell',
        cost: 2,
        influences: ['L'],
        speed: 'Fast',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        flux: 3,
      };

      const instance = new CardInstance(spell);
      expect(instance.currentFlux).toBe(3);
      
      KeywordManager.amplify(instance, 2);
      
      expect(instance.currentFlux).toBe(5);
    });

    it('should increase asset durability', () => {
      const asset: AssetCard = {
        id: 'test_asset',
        name: 'Test Asset',
        type: 'Asset',
        cost: 2,
        influences: ['H'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['H'],
        power: 2,
        durability: 3,
      };

      const instance = new CardInstance(asset);
      expect(instance.currentDurability).toBe(3);
      
      KeywordManager.amplify(instance, 2);
      
      expect(instance.currentDurability).toBe(5);
    });
  });

  describe('Warded', () => {
    it('should apply ward to a card', () => {
      const asset: AssetCard = {
        id: 'test_asset',
        name: 'Test Asset',
        type: 'Asset',
        cost: 2,
        influences: ['H'],
        speed: 'Slow',
        text: 'Test',
        keywords: ['Warded'],
        faction: ['H'],
        power: 2,
        durability: 2,
      };

      const instance = new CardInstance(asset);
      
      KeywordManager.applyWard(instance);
      
      expect(instance.hasKeyword('Warded')).toBe(true);
    });

    it('should consume ward when checked', () => {
      const asset: AssetCard = {
        id: 'test_asset',
        name: 'Test Asset',
        type: 'Asset',
        cost: 2,
        influences: ['H'],
        speed: 'Slow',
        text: 'Test',
        keywords: ['Warded'],
        faction: ['H'],
        power: 2,
        durability: 2,
      };

      const instance = new CardInstance(asset);
      KeywordManager.applyWard(instance);
      
      const hadWard = KeywordManager.checkWard(instance);
      
      expect(hadWard).toBe(true);
      expect(instance.hasKeyword('Warded')).toBe(true); // Still has base keyword
    });
  });

  describe('Hidden', () => {
    it('should make asset 2/2 when played hidden', () => {
      const asset: AssetCard = {
        id: 'test_asset',
        name: 'Test Asset',
        type: 'Asset',
        cost: 3,
        influences: ['H'],
        speed: 'Slow',
        text: 'Test',
        keywords: ['Hidden'],
        faction: ['H'],
        power: 4,
        durability: 3,
      };

      const instance = new CardInstance(asset);
      
      KeywordManager.playHidden(instance);
      
      expect(instance.currentPower).toBe(2);
      expect(instance.currentDurability).toBe(2);
      expect(KeywordManager.isHidden(instance)).toBe(true);
    });

    it('should restore stats when revealed', () => {
      const asset: AssetCard = {
        id: 'test_asset',
        name: 'Test Asset',
        type: 'Asset',
        cost: 3,
        influences: ['H'],
        speed: 'Slow',
        text: 'Test',
        keywords: ['Hidden'],
        faction: ['H'],
        power: 4,
        durability: 3,
      };

      const instance = new CardInstance(asset);
      KeywordManager.playHidden(instance);
      
      KeywordManager.revealHidden(instance);
      
      expect(instance.currentPower).toBe(4);
      expect(instance.currentDurability).toBe(3);
      expect(KeywordManager.isHidden(instance)).toBe(false);
    });
  });

  describe('Regeneration', () => {
    it('should heal asset at end of turn', () => {
      const asset: AssetCard = {
        id: 'test_asset',
        name: 'Test Asset',
        type: 'Asset',
        cost: 2,
        influences: ['H'],
        speed: 'Slow',
        text: 'Test',
        keywords: ['Regeneration'],
        faction: ['H'],
        power: 2,
        durability: 4,
      };

      const instance = new CardInstance(asset);
      instance.takeDamage(3);
      
      KeywordManager.regenerate(instance, 2);
      
      expect(instance.damage).toBe(1); // 3 - 2
    });
  });

  describe('Decay', () => {
    it('should damage asset at start of turn', () => {
      const asset: AssetCard = {
        id: 'test_asset',
        name: 'Test Asset',
        type: 'Asset',
        cost: 2,
        influences: ['H'],
        speed: 'Slow',
        text: 'Test',
        keywords: ['Decay'],
        faction: ['H'],
        power: 2,
        durability: 4,
      };

      const instance = new CardInstance(asset);
      
      KeywordManager.decay(instance, 2);
      
      expect(instance.damage).toBe(2);
    });
  });

  describe('Hunter', () => {
    it('should allow attacking untapped assets', () => {
      const hunter: AssetCard = {
        id: 'hunter',
        name: 'Hunter',
        type: 'Asset',
        cost: 2,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test',
        keywords: ['Hunter'],
        faction: ['L'],
        power: 2,
        durability: 2,
      };

      const target: AssetCard = {
        id: 'target',
        name: 'Target',
        type: 'Asset',
        cost: 2,
        influences: ['H'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['H'],
        power: 2,
        durability: 2,
      };

      const hunterInstance = new CardInstance(hunter);
      const targetInstance = new CardInstance(target);
      targetInstance.untap(); // Make sure it's untapped
      
      const canAttack = KeywordManager.canHunterAttack(hunterInstance, targetInstance);
      
      expect(canAttack).toBe(true);
    });
  });

  describe('Dissolve', () => {
    it('should transfer plan durability to next plan', () => {
      const plan1: PlanCard = {
        id: 'plan1',
        name: 'Plan 1',
        type: 'Plan',
        cost: 2,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        durability: 3,
      };

      const plan2: PlanCard = {
        id: 'plan2',
        name: 'Plan 2',
        type: 'Plan',
        cost: 2,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        durability: 4,
      };

      const instance1 = new CardInstance(plan1);
      const instance2 = new CardInstance(plan2);
      
      player.planLayers.addToFront(instance2);
      player.planLayers.addToFront(instance1);
      
      KeywordManager.dissolve(player, instance1.instanceId);
      
      const frontPlan = player.planLayers.getFront();
      expect(frontPlan?.instanceId).toBe(instance2.instanceId);
      // Durability should be transferred (4 + 3 = 7, but damage is 0 so still 4)
      expect(frontPlan?.currentDurability).toBe(7);
    });
  });
});
