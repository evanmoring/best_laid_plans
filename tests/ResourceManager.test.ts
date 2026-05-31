/**
 * Tests for ResourceManager (Phase 2)
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ResourceManager } from '../src/core/ResourceManager';
import { PlayerState } from '../src/models/PlayerState';
import { CardInstance } from '../src/models/CardInstance';
import { AssetCard, PowerSourceCard } from '../src/models/types';

describe('ResourceManager', () => {
  let player: PlayerState;

  beforeEach(() => {
    player = new PlayerState('player1', 'Test Player');
  });

  describe('playCardAsPower', () => {
    it('should add 1 power and influence when playing card as power', () => {
      const card: AssetCard = {
        id: 'test_asset',
        name: 'Test Asset',
        type: 'Asset',
        cost: 2,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test card',
        keywords: [],
        faction: ['L'],
        power: 2,
        durability: 2,
      };

      const instance = new CardInstance(card);
      player.hand.add(instance);

      const result = ResourceManager.playCardAsPower(player, instance);

      expect(result).toBe(true);
      expect(player.totalPower).toBe(1);
      expect(player.availablePower).toBe(1);
      expect(player.influences.L).toBe(1);
    });

    it('should not allow Greedy cards to be played as power', () => {
      const card: AssetCard = {
        id: 'greedy_asset',
        name: 'Greedy Asset',
        type: 'Asset',
        cost: 3,
        influences: ['H'],
        speed: 'Slow',
        text: 'Greedy card',
        keywords: ['Greedy'],
        faction: ['H'],
        power: 3,
        durability: 3,
      };

      const instance = new CardInstance(card);
      player.hand.add(instance);

      const result = ResourceManager.playCardAsPower(player, instance);

      expect(result).toBe(false);
      expect(player.totalPower).toBe(0);
    });
  });

  describe('canAffordCard', () => {
    it('should return true when player has enough power and influence', () => {
      player.addPower(3);
      player.addInfluence('L');
      player.addInfluence('L');

      const card: AssetCard = {
        id: 'affordable_card',
        name: 'Affordable Card',
        type: 'Asset',
        cost: 2,
        influences: ['L', 'L'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        power: 2,
        durability: 2,
      };

      const instance = new CardInstance(card);
      const result = ResourceManager.canAffordCard(player, instance);

      expect(result).toBe(true);
    });

    it('should return false when player lacks power', () => {
      player.addPower(1);
      player.addInfluence('L');

      const card: AssetCard = {
        id: 'expensive_card',
        name: 'Expensive Card',
        type: 'Asset',
        cost: 3,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        power: 3,
        durability: 3,
      };

      const instance = new CardInstance(card);
      const result = ResourceManager.canAffordCard(player, instance);

      expect(result).toBe(false);
    });

    it('should return false when player lacks influence', () => {
      player.addPower(3);
      player.addInfluence('L');

      const card: AssetCard = {
        id: 'wrong_influence',
        name: 'Wrong Influence',
        type: 'Asset',
        cost: 2,
        influences: ['H', 'H'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['H'],
        power: 2,
        durability: 2,
      };

      const instance = new CardInstance(card);
      const result = ResourceManager.canAffordCard(player, instance);

      expect(result).toBe(false);
    });
  });

  describe('payForCard', () => {
    it('should spend power when paying for a card', () => {
      player.addPower(5);
      player.addInfluence('C');

      const card: AssetCard = {
        id: 'payable_card',
        name: 'Payable Card',
        type: 'Asset',
        cost: 3,
        influences: ['C'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['C'],
        power: 3,
        durability: 3,
      };

      const instance = new CardInstance(card);
      const result = ResourceManager.payForCard(player, instance);

      expect(result).toBe(true);
      expect(player.availablePower).toBe(2); // 5 - 3
      expect(player.totalPower).toBe(5); // Total unchanged
    });
  });

  describe('channel', () => {
    it('should add temporary power without increasing total', () => {
      player.addPower(2);
      
      ResourceManager.channel(player, 3);

      expect(player.availablePower).toBe(5); // 2 + 3
      expect(player.totalPower).toBe(2); // Unchanged
    });
  });

  describe('sacrificePower', () => {
    it('should reduce both available and total power', () => {
      player.addPower(5);

      const result = ResourceManager.sacrificePower(player, 2);

      expect(result).toBe(true);
      expect(player.availablePower).toBe(3);
      expect(player.totalPower).toBe(3);
    });

    it('should fail if not enough power available', () => {
      player.addPower(2);

      const result = ResourceManager.sacrificePower(player, 3);

      expect(result).toBe(false);
      expect(player.availablePower).toBe(2);
      expect(player.totalPower).toBe(2);
    });
  });

  describe('getTotalInfluence', () => {
    it('should sum all influence types', () => {
      player.addInfluence('L');
      player.addInfluence('L');
      player.addInfluence('H');
      player.addInfluence('C');

      const total = ResourceManager.getTotalInfluence(player);

      expect(total).toBe(4);
    });
  });

  describe('hasMinimumInfluence', () => {
    it('should return true if any faction has minimum influence', () => {
      player.addInfluence('L');
      player.addInfluence('L');
      player.addInfluence('L');
      player.addInfluence('H');

      const result = ResourceManager.hasMinimumInfluence(player, 3);

      expect(result).toBe(true);
    });

    it('should return false if no faction has minimum influence', () => {
      player.addInfluence('L');
      player.addInfluence('H');
      player.addInfluence('C');

      const result = ResourceManager.hasMinimumInfluence(player, 2);

      expect(result).toBe(false);
    });
  });
});
