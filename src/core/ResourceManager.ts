/**
 * ResourceManager - Handles power and influence mechanics (Phase 2)
 */

import { PlayerState } from '../models/PlayerState';
import { CardInstance } from '../models/CardInstance';
import { Faction, InfluencePool, PowerSourceCard } from '../models/types';

export class ResourceManager {
  /**
   * Play a card as power (adds 1 power and influence of card's faction)
   */
  static playCardAsPower(player: PlayerState, card: CardInstance): boolean {
    // Check if card has Greedy keyword (cannot be used as power)
    if (card.hasKeyword('Greedy')) {
      return false;
    }

    // Add 1 power
    player.addPower(1);

    // Add influence based on card's faction
    if ('faction' in card.card && card.card.faction.length > 0) {
      const faction = card.card.faction[0]; // Use first faction for influence
      player.addInfluence(faction as keyof InfluencePool);
    }

    // Move card to a special "played as power" zone (or just track it)
    // For now, we'll just remove it from hand
    player.hand.remove(card.instanceId);

    return true;
  }

  /**
   * Play a power source card
   */
  static playPowerSource(player: PlayerState, powerSource: PowerSourceCard): void {
    // Add 1 power
    player.addPower(1);

    // Add influences based on power source
    for (const influence of powerSource.influences) {
      if (influence === 'Rainbow') {
        // Rainbow gives all influences
        player.addInfluence('L');
        player.addInfluence('H');
        player.addInfluence('C');
        player.addInfluence('D');
        player.addInfluence('S');
        player.addInfluence('T');
      } else {
        player.addInfluence(influence as keyof InfluencePool);
      }
    }
  }

  /**
   * Check if player can afford to play a card
   */
  static canAffordCard(player: PlayerState, card: CardInstance): boolean {
    // PowerSource cards don't have a cost
    if (card.card.type === 'PowerSource') {
      return true;
    }

    // Check power cost
    if ('cost' in card.card && player.availablePower < card.card.cost) {
      return false;
    }

    // Check influence requirements
    if ('influences' in card.card) {
      const required: Partial<InfluencePool> = {};
      for (const faction of card.card.influences) {
        required[faction as keyof InfluencePool] = (required[faction as keyof InfluencePool] || 0) + 1;
      }
      
      if (!player.hasInfluences(required)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Pay for a card (spend power)
   */
  static payForCard(player: PlayerState, card: CardInstance): boolean {
    if (!this.canAffordCard(player, card)) {
      return false;
    }

    // PowerSource cards don't cost power
    if (card.card.type === 'PowerSource') {
      return true;
    }

    if ('cost' in card.card) {
      return player.spendPower(card.card.cost);
    }

    return false;
  }

  /**
   * Channel - Add temporary power to pool
   */
  static channel(player: PlayerState, amount: number): void {
    player.availablePower += amount;
    // Note: Channeled power is not added to totalPower, so it won't refresh next turn
  }

  /**
   * Sacrifice power (reduce total and available power)
   */
  static sacrificePower(player: PlayerState, amount: number): boolean {
    if (player.availablePower < amount) {
      return false;
    }

    player.availablePower -= amount;
    player.totalPower = Math.max(0, player.totalPower - amount);
    
    return true;
  }

  /**
   * Fetch - Add a power source card to hand
   * This is a placeholder - actual implementation would need card database
   */
  static fetch(player: PlayerState, faction: Faction): void {
    // TODO: Implement when card database is ready
    // For now, just a placeholder
    console.log(`Fetching ${faction} power source for player ${player.playerId}`);
  }

  /**
   * Get total influence count for a player
   */
  static getTotalInfluence(player: PlayerState): number {
    return Object.values(player.influences).reduce((sum, val) => sum + val, 0);
  }

  /**
   * Get influence count for a specific faction
   */
  static getInfluenceCount(player: PlayerState, faction: Faction): number {
    return player.influences[faction];
  }

  /**
   * Check if player has at least N of any single influence
   */
  static hasMinimumInfluence(player: PlayerState, minimum: number): boolean {
    return Object.values(player.influences).some(count => count >= minimum);
  }
}
