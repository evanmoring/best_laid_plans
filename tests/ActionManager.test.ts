/**
 * Tests for ActionManager (Phase 3)
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { ActionManager } from '../src/core/ActionManager';
import { GameState } from '../src/models/GameState';
import { CardInstance } from '../src/models/CardInstance';
import { AssetCard, SpellCard } from '../src/models/types';

describe('ActionManager', () => {
  let gameState: GameState;
  let player1Id: string;
  let player2Id: string;

  beforeEach(() => {
    gameState = new GameState('test-game');
    const p1 = gameState.addPlayer('player1', 'Player 1');
    const p2 = gameState.addPlayer('player2', 'Player 2');
    player1Id = p1.playerId;
    player2Id = p2.playerId;
    
    // Start the game
    gameState.startGame();
  });

  describe('playCard', () => {
    it('should allow playing a card when player has priority and resources', () => {
      const player = gameState.getPlayer(player1Id)!;
      
      // Give player resources
      player.addPower(3);
      player.addInfluence('L');
      
      // Create and add card to hand
      const card: AssetCard = {
        id: 'test_asset',
        name: 'Test Asset',
        type: 'Asset',
        cost: 2,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        power: 2,
        durability: 2,
      };
      
      const instance = new CardInstance(card);
      player.hand.add(instance);
      
      const result = ActionManager.playCard(gameState, player1Id, instance.instanceId);
      
      expect(result.success).toBe(true);
      expect(player.battlefield.count()).toBe(1);
      expect(player.hand.count()).toBe(0);
      expect(player.availablePower).toBe(1); // 3 - 2
    });

    it('should not allow playing when not your priority', () => {
      const player = gameState.getPlayer(player2Id)!;
      
      player.addPower(3);
      player.addInfluence('H');
      
      const card: AssetCard = {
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
        durability: 2,
      };
      
      const instance = new CardInstance(card);
      player.hand.add(instance);
      
      // Player 1 has priority, not player 2
      const result = ActionManager.playCard(gameState, player2Id, instance.instanceId);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('priority');
    });

    it('should not allow playing Slow cards when stack is active', () => {
      const player = gameState.getPlayer(player1Id)!;
      
      player.addPower(5);
      player.addInfluence('L');
      player.addInfluence('L');
      
      // Add a spell to the stack
      const spell: SpellCard = {
        id: 'test_spell',
        name: 'Test Spell',
        type: 'Spell',
        cost: 1,
        influences: ['L'],
        speed: 'Fast',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        flux: 3,
      };
      
      const spellInstance = new CardInstance(spell);
      gameState.addToStack(spellInstance, player1Id);
      
      // Now try to play a Slow card
      const slowCard: AssetCard = {
        id: 'slow_asset',
        name: 'Slow Asset',
        type: 'Asset',
        cost: 2,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        power: 2,
        durability: 2,
      };
      
      const slowInstance = new CardInstance(slowCard);
      player.hand.add(slowInstance);
      
      const result = ActionManager.playCard(gameState, player1Id, slowInstance.instanceId);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('Slow');
    });

    it('should allow playing Fast cards when stack is active', () => {
      const player = gameState.getPlayer(player1Id)!;
      
      player.addPower(5);
      player.addInfluence('L');
      player.addInfluence('L');
      
      // Add a spell to the stack
      const spell1: SpellCard = {
        id: 'test_spell_1',
        name: 'Test Spell 1',
        type: 'Spell',
        cost: 1,
        influences: ['L'],
        speed: 'Fast',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        flux: 3,
      };
      
      const spell1Instance = new CardInstance(spell1);
      gameState.addToStack(spell1Instance, player1Id);
      
      // Now play another Fast spell
      const spell2: SpellCard = {
        id: 'test_spell_2',
        name: 'Test Spell 2',
        type: 'Spell',
        cost: 2,
        influences: ['L'],
        speed: 'Fast',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        flux: 2,
      };
      
      const spell2Instance = new CardInstance(spell2);
      player.hand.add(spell2Instance);
      
      const result = ActionManager.playCard(gameState, player1Id, spell2Instance.instanceId);
      
      expect(result.success).toBe(true);
      expect(gameState.stack.length).toBe(2);
    });
  });

  describe('playCardAsPower', () => {
    it('should allow playing card as power when player has priority', () => {
      const player = gameState.getPlayer(player1Id)!;
      
      const card: AssetCard = {
        id: 'power_card',
        name: 'Power Card',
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
      player.hand.add(instance);
      
      const result = ActionManager.playCardAsPower(gameState, player1Id, instance.instanceId);
      
      expect(result.success).toBe(true);
      expect(player.totalPower).toBe(1);
      expect(player.influences.L).toBe(1);
    });
  });

  describe('pass', () => {
    it('should allow passing priority', () => {
      const result = ActionManager.pass(gameState, player1Id);
      
      expect(result.success).toBe(true);
      expect(gameState.priorityPlayer).toBe(player2Id);
    });

    it('should not allow passing when not your priority', () => {
      const result = ActionManager.pass(gameState, player2Id);
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('priority');
    });
  });

  describe('declareAttack', () => {
    it('should allow attacking with untapped assets', () => {
      const player = gameState.getPlayer(player1Id)!;
      
      // Create an asset
      const card: AssetCard = {
        id: 'attacker',
        name: 'Attacker',
        type: 'Asset',
        cost: 2,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        power: 3,
        durability: 2,
      };
      
      const instance = new CardInstance(card);
      instance.untap(); // Make sure it's untapped
      player.battlefield.add(instance);
      
      const opponent = gameState.getPlayer(player2Id)!;
      const frontPlan = opponent.planLayers.getFront();
      
      const result = ActionManager.declareAttack(
        gameState,
        player1Id,
        [instance.instanceId],
        frontPlan ? [frontPlan.instanceId] : []
      );
      
      expect(result.success).toBe(true);
      expect(player.hasAttackToken).toBe(false);
      expect(instance.tapped).toBe(true);
    });

    it('should not allow attacking without attack token', () => {
      const player = gameState.getPlayer(player1Id)!;
      player.useAttackToken();
      
      const card: AssetCard = {
        id: 'attacker',
        name: 'Attacker',
        type: 'Asset',
        cost: 2,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        power: 3,
        durability: 2,
      };
      
      const instance = new CardInstance(card);
      instance.untap();
      player.battlefield.add(instance);
      
      const result = ActionManager.declareAttack(
        gameState,
        player1Id,
        [instance.instanceId],
        []
      );
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('attack token');
    });

    it('should not allow attacking with tapped assets', () => {
      const player = gameState.getPlayer(player1Id)!;
      
      const card: AssetCard = {
        id: 'attacker',
        name: 'Attacker',
        type: 'Asset',
        cost: 2,
        influences: ['L'],
        speed: 'Slow',
        text: 'Test',
        keywords: [],
        faction: ['L'],
        power: 3,
        durability: 2,
      };
      
      const instance = new CardInstance(card);
      instance.tap(); // Tap it
      player.battlefield.add(instance);
      
      const result = ActionManager.declareAttack(
        gameState,
        player1Id,
        [instance.instanceId],
        []
      );
      
      expect(result.success).toBe(false);
      expect(result.message).toContain('tapped');
    });
  });
});
