/**
 * SpellManager - Handles spell-specific mechanics (Phase 8)
 */

import { CardInstance } from '../models/CardInstance';
import { PlayerState } from '../models/PlayerState';
import { GameState } from '../models/GameState';
import { SpellCard } from '../models/types';

export class SpellManager {
  /**
   * Damage a spell's flux
   */
  static damageFlux(spell: CardInstance, amount: number): boolean {
    if (spell.card.type !== 'Spell') {
      return false;
    }

    spell.currentFlux = Math.max(0, spell.currentFlux - amount);
    
    // Check if spell fizzles (flux reaches 0)
    if (spell.currentFlux <= 0) {
      return true; // Spell fizzles
    }
    
    return false;
  }

  /**
   * Amplify a spell's flux
   */
  static amplifySpell(spell: CardInstance, amount: number): void {
    if (spell.card.type !== 'Spell') {
      return;
    }

    spell.addModifier({
      flux: amount,
      duration: 'permanent',
    });
  }

  /**
   * Resolve a spell from the stack
   */
  static resolveSpell(
    gameState: GameState,
    spell: CardInstance,
    controller: string,
    targets?: string[]
  ): void {
    if (spell.card.type !== 'Spell') {
      return;
    }

    // Check if spell has fizzled
    if (spell.currentFlux <= 0) {
      // Spell fizzles, goes to graveyard
      const player = gameState.getPlayer(controller);
      if (player) {
        player.graveyard.add(spell);
      }
      return;
    }

    // TODO: Implement specific spell effects based on card
    // For now, just move to graveyard after resolution
    const player = gameState.getPlayer(controller);
    if (player) {
      player.graveyard.add(spell);
    }
  }

  /**
   * Target a spell on the stack (insubstantia targeting)
   */
  static targetSpellOnStack(
    gameState: GameState,
    targetSpellInstanceId: string,
    damage: number
  ): boolean {
    // Find the spell on the stack
    const stackEntry = gameState.stack.find(
      entry => entry.card.instanceId === targetSpellInstanceId
    );

    if (!stackEntry) {
      return false;
    }

    const spell = stackEntry.card;
    if (spell.card.type !== 'Spell') {
      return false;
    }

    // Damage the spell's flux
    const fizzled = this.damageFlux(spell, damage);
    
    if (fizzled) {
      // Remove from stack
      gameState.stack = gameState.stack.filter(
        entry => entry.card.instanceId !== targetSpellInstanceId
      );
      
      // Move to graveyard
      const player = gameState.getPlayer(stackEntry.controller);
      if (player) {
        player.graveyard.add(spell);
      }
    }

    return fizzled;
  }

  /**
   * Check if a spell can be targeted
   */
  static canTargetSpell(spell: CardInstance): boolean {
    if (spell.card.type !== 'Spell') {
      return false;
    }

    // Warded spells can't be targeted
    if (spell.hasKeyword('Warded')) {
      return false;
    }

    return true;
  }

  /**
   * Get spell's current flux value
   */
  static getFlux(spell: CardInstance): number {
    if (spell.card.type !== 'Spell') {
      return 0;
    }

    return spell.currentFlux;
  }

  /**
   * Set spell's flux to a specific value
   */
  static setFlux(spell: CardInstance, value: number): void {
    if (spell.card.type !== 'Spell') {
      return;
    }

    const currentFlux = spell.currentFlux;
    const difference = value - currentFlux;
    
    if (difference !== 0) {
      spell.addModifier({
        flux: difference,
        duration: 'permanent',
      });
    }
  }

  /**
   * Check if spell targets are still valid
   */
  static validateTargets(
    gameState: GameState,
    spell: CardInstance,
    targets?: string[]
  ): boolean {
    if (!targets || targets.length === 0) {
      return true; // No targets to validate
    }

    // Check each target still exists
    for (const targetId of targets) {
      let found = false;

      // Check all players' zones
      for (const [_, player] of gameState.players) {
        if (player.battlefield.get(targetId) ||
            player.planLayers.get(targetId) ||
            player.hand.get(targetId)) {
          found = true;
          break;
        }
      }

      // Check stack
      if (!found) {
        found = gameState.stack.some(entry => entry.card.instanceId === targetId);
      }

      if (!found) {
        return false; // Target no longer exists
      }
    }

    return true;
  }
}
