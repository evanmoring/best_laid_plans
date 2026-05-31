/**
 * KeywordManager - Handles keyword abilities (Phase 7-9)
 */

import { CardInstance } from '../models/CardInstance';
import { PlayerState } from '../models/PlayerState';
import { GameState } from '../models/GameState';
import { Faction } from '../models/types';

export class KeywordManager {
  /**
   * Channel - Add temporary power to pool
   */
  static channel(player: PlayerState, amount: number): void {
    player.availablePower += amount;
    // Note: This doesn't increase totalPower, so it won't refresh next turn
  }

  /**
   * Fetch - Add a power source of specified faction to hand
   */
  static fetch(player: PlayerState, faction: Faction): void {
    // Create a basic power source card
    const powerSource = {
      id: `power_${faction.toLowerCase()}`,
      name: `${faction} Power`,
      type: 'PowerSource' as const,
      influences: [faction],
    };
    
    const instance = new CardInstance(powerSource);
    player.hand.add(instance);
  }

  /**
   * Predict X - Look at top X cards, discard some, reorder rest
   */
  static predict(player: PlayerState, count: number, discardIndices: number[]): CardInstance[] {
    const topCards = player.deck.lookAtTop(count);
    
    // Discard selected cards
    const toDiscard = discardIndices
      .sort((a, b) => b - a) // Sort descending to avoid index issues
      .map(i => topCards[i])
      .filter(card => card !== undefined);
    
    for (const card of toDiscard) {
      player.deck.remove(card.instanceId);
      player.graveyard.add(card);
    }
    
    return topCards.filter(card => !toDiscard.includes(card));
  }

  /**
   * Reveal X - Opponent reveals X cards from hand
   */
  static reveal(player: PlayerState, count: number): CardInstance[] {
    const hand = player.hand.getAll();
    const toReveal = hand.slice(0, Math.min(count, hand.length));
    return toReveal;
  }

  /**
   * Regeneration - Heal at end of turn
   */
  static regenerate(card: CardInstance, amount?: number): void {
    if (card.card.type === 'Asset' || card.card.type === 'Plan') {
      const healAmount = amount || card.currentDurability;
      card.heal(healAmount);
    }
  }

  /**
   * Decay - Take damage at start of turn
   */
  static decay(card: CardInstance, amount?: number): void {
    if (card.card.type === 'Asset' || card.card.type === 'Plan') {
      const damageAmount = amount || card.currentDurability;
      card.takeDamage(damageAmount);
    }
  }

  /**
   * Amplify - Increase flux or durability
   */
  static amplify(card: CardInstance, amount: number): void {
    if (card.card.type === 'Spell') {
      // Increase flux
      card.addModifier({
        flux: amount,
        duration: 'permanent',
      });
    } else if (card.card.type === 'Asset' || card.card.type === 'Plan') {
      // Increase durability
      card.addModifier({
        durability: amount,
        duration: 'permanent',
      });
    }
  }

  /**
   * Warded - Negate first hostile effect
   */
  static applyWard(card: CardInstance): void {
    card.addModifier({
      type: 'ward',
      value: 1,
      duration: 'until-triggered',
    });
  }

  /**
   * Check if card has ward and consume it
   */
  static checkWard(card: CardInstance): boolean {
    const hasWard = card.hasKeyword('Warded');
    if (hasWard) {
      // Remove ward modifier
      card.modifiers = card.modifiers.filter(m => m.type !== 'ward');
      return true;
    }
    return false;
  }

  /**
   * Hunter - Can attack untapped assets and hidden plans
   */
  static canHunterAttack(attacker: CardInstance, target: CardInstance): boolean {
    if (!attacker.hasKeyword('Hunter')) {
      return false;
    }
    
    // Hunter can attack untapped assets
    if (target.card.type === 'Asset' && !target.tapped) {
      return true;
    }
    
    // Hunter can attack hidden plans (plans not in front)
    if (target.card.type === 'Plan') {
      return true;
    }
    
    return false;
  }

  /**
   * Dissolve - Transfer plan durability to plan above it
   */
  static dissolve(player: PlayerState, planInstanceId: string): void {
    const plan = player.planLayers.get(planInstanceId);
    if (!plan) return;
    
    const durability = plan.currentDurability;
    player.planLayers.dissolve(planInstanceId);
    
    // Find the plan that's now in front and add durability
    const frontPlan = player.planLayers.getFront();
    if (frontPlan) {
      frontPlan.heal(durability);
    }
  }

  /**
   * Tether - Mark a plan as tethered to an asset
   */
  static tether(plan: CardInstance, asset: CardInstance): void {
    plan.addModifier({
      type: 'tether',
      value: asset.instanceId,
      duration: 'permanent',
    });
  }

  /**
   * Check if plan is tethered and handle dissolution
   */
  static checkTether(player: PlayerState, assetInstanceId: string): void {
    const plans = player.planLayers.getAll();
    
    for (const plan of plans) {
      const tetherModifier = plan.modifiers.find(
        m => m.type === 'tether' && m.value === assetInstanceId
      );
      
      if (tetherModifier) {
        // Dissolve the tethered plan
        this.dissolve(player, plan.instanceId);
      }
    }
  }

  /**
   * Inert - Card cannot use abilities or attack
   */
  static makeInert(card: CardInstance): void {
    card.addModifier({
      type: 'inert',
      value: 1,
      duration: 'permanent',
    });
  }

  /**
   * Check if card is inert
   */
  static isInert(card: CardInstance): boolean {
    return card.modifiers.some(m => m.type === 'inert');
  }

  /**
   * Hidden - Play card face down for 2 power
   */
  static playHidden(card: CardInstance): void {
    card.addModifier({
      type: 'hidden',
      value: 1,
      duration: 'until-revealed',
    });
    
    // Set stats to 2/2 while hidden
    if (card.card.type === 'Asset') {
      card.addModifier({
        power: 2 - card.currentPower,
        duration: 'until-revealed',
      });
      card.addModifier({
        durability: 2 - card.currentDurability,
        duration: 'until-revealed',
      });
    } else if (card.card.type === 'Plan') {
      card.addModifier({
        durability: 2 - card.currentDurability,
        duration: 'until-revealed',
      });
    }
  }

  /**
   * Reveal a hidden card
   */
  static revealHidden(card: CardInstance): void {
    // Remove all 'until-revealed' modifiers
    card.modifiers = card.modifiers.filter(m => m.duration !== 'until-revealed');
    card.recalculateStats();
  }

  /**
   * Check if card is hidden
   */
  static isHidden(card: CardInstance): boolean {
    return card.modifiers.some(m => m.type === 'hidden');
  }
}
