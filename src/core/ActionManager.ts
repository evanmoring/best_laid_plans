/**
 * ActionManager - Handles player actions (Phase 3)
 */

import { GameState } from '../models/GameState';
import { PlayerState } from '../models/PlayerState';
import { CardInstance } from '../models/CardInstance';
import { ResourceManager } from './ResourceManager';

export type ActionResult = {
  success: boolean;
  message?: string;
};

export class ActionManager {
  /**
   * Play a card from hand
   */
  static playCard(
    gameState: GameState,
    playerId: string,
    cardInstanceId: string,
    targets?: string[]
  ): ActionResult {
    const player = gameState.getPlayer(playerId);
    if (!player) {
      return { success: false, message: 'Player not found' };
    }

    // Check if it's this player's priority
    if (gameState.priorityPlayer !== playerId) {
      return { success: false, message: 'Not your priority' };
    }

    // Get the card from hand
    const card = player.hand.get(cardInstanceId);
    if (!card) {
      return { success: false, message: 'Card not in hand' };
    }

    // Check if player can afford the card
    if (!ResourceManager.canAffordCard(player, card)) {
      return { success: false, message: 'Cannot afford card' };
    }

    // Check speed restrictions
    const canPlayNow = this.canPlayCardNow(gameState, card);
    if (!canPlayNow.success) {
      return canPlayNow;
    }

    // Pay for the card
    if (!ResourceManager.payForCard(player, card)) {
      return { success: false, message: 'Failed to pay for card' };
    }

    // Remove from hand
    player.hand.remove(cardInstanceId);

    // Handle based on card type
    const cardType = card.card.type;
    
    if (cardType === 'Asset') {
      // Assets go to battlefield
      player.battlefield.add(card);
      
      // If it has Blitz, it doesn't tap when entering
      if (!card.hasKeyword('Blitz')) {
        card.tap(); // Summoning sickness
      }
    } else if (cardType === 'Plan') {
      // Plans go to plan layers
      // TODO: Let player choose front or back
      // For now, default to front unless Obvious
      player.planLayers.addToFront(card);
    } else if (cardType === 'Spell') {
      // Spells go on the stack
      gameState.addToStack(card, playerId, targets);
    }

    // If card doesn't have Blitz, pass priority to opponent
    if (!card.hasKeyword('Blitz')) {
      gameState.passPriority();
    }

    return { success: true };
  }

  /**
   * Check if a card can be played right now based on speed
   */
  private static canPlayCardNow(gameState: GameState, card: CardInstance): ActionResult {
    const cardData = card.card;
    
    // PowerSource cards don't have speed
    if (cardData.type === 'PowerSource' || cardData.type === 'MasterPlan') {
      return { success: false, message: 'This card type cannot be played normally' };
    }
    
    const speed = cardData.speed;
    const stackEmpty = gameState.stack.length === 0;

    // Slow cards can only be played when stack is empty and it's your turn
    if (speed === 'Slow' || speed === 'Slow Blitz') {
      if (!stackEmpty) {
        return { success: false, message: 'Cannot play Slow cards while stack is active' };
      }
    }

    // Fast cards can be played anytime you have priority
    // Blitz cards resolve immediately

    return { success: true };
  }

  /**
   * Declare an attack
   */
  static declareAttack(
    gameState: GameState,
    playerId: string,
    attackerIds: string[],
    targetIds: string[]
  ): ActionResult {
    const player = gameState.getPlayer(playerId);
    if (!player) {
      return { success: false, message: 'Player not found' };
    }

    // Check if it's this player's priority
    if (gameState.priorityPlayer !== playerId) {
      return { success: false, message: 'Not your priority' };
    }

    // Check if player has attack token
    if (!player.hasAttackToken) {
      return { success: false, message: 'No attack token available' };
    }

    // Check if stack is empty (can only attack when stack is empty)
    if (gameState.stack.length > 0) {
      return { success: false, message: 'Cannot attack while stack is active' };
    }

    // Validate attackers
    for (const attackerId of attackerIds) {
      const attacker = player.battlefield.get(attackerId);
      if (!attacker) {
        return { success: false, message: `Attacker ${attackerId} not found` };
      }
      if (attacker.tapped) {
        return { success: false, message: `Attacker ${attackerId} is tapped` };
      }
      if (attacker.card.type !== 'Asset') {
        return { success: false, message: `${attackerId} is not an asset` };
      }
    }

    // Use attack token
    player.useAttackToken();

    // Tap attackers
    for (const attackerId of attackerIds) {
      const attacker = player.battlefield.get(attackerId);
      if (attacker) {
        attacker.tap();
      }
    }

    // Store attack declaration in game state
    // TODO: Implement combat system (Phase 5)
    // For now, just pass priority to allow responses
    gameState.passPriority();

    return { success: true };
  }

  /**
   * Pass priority
   */
  static pass(gameState: GameState, playerId: string): ActionResult {
    if (gameState.priorityPlayer !== playerId) {
      return { success: false, message: 'Not your priority' };
    }

    gameState.passPriority();
    return { success: true };
  }

  /**
   * Play a card as power
   */
  static playCardAsPower(
    gameState: GameState,
    playerId: string,
    cardInstanceId: string
  ): ActionResult {
    const player = gameState.getPlayer(playerId);
    if (!player) {
      return { success: false, message: 'Player not found' };
    }

    // Check if it's this player's priority
    if (gameState.priorityPlayer !== playerId) {
      return { success: false, message: 'Not your priority' };
    }

    // Get the card from hand
    const card = player.hand.get(cardInstanceId);
    if (!card) {
      return { success: false, message: 'Card not in hand' };
    }

    // Use ResourceManager to play as power
    const success = ResourceManager.playCardAsPower(player, card);
    if (!success) {
      return { success: false, message: 'Cannot play this card as power' };
    }

    // This counts as an action, so pass priority
    gameState.passPriority();

    return { success: true };
  }
}
