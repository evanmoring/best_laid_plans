/**
 * CombatManager - Handles combat resolution (Phase 5)
 */

import { GameState } from '../models/GameState';
import { PlayerState } from '../models/PlayerState';
import { CardInstance } from '../models/CardInstance';
import { AssetCard } from '../models/types';

export interface CombatDeclaration {
  attackerId: string;
  targetId: string; // Can be plan instanceId or asset instanceId
  targetType: 'plan' | 'asset';
}

export interface BlockDeclaration {
  blockerId: string;
  attackerId: string;
}

export class CombatManager {
  /**
   * Resolve combat between attackers and blockers
   */
  static resolveCombat(
    gameState: GameState,
    attacks: CombatDeclaration[],
    blocks: BlockDeclaration[]
  ): void {
    // Group blocks by attacker
    const blockersByAttacker = new Map<string, string[]>();
    for (const block of blocks) {
      if (!blockersByAttacker.has(block.attackerId)) {
        blockersByAttacker.set(block.attackerId, []);
      }
      blockersByAttacker.get(block.attackerId)!.push(block.blockerId);
    }

    // Process each attack
    for (const attack of attacks) {
      const blockers = blockersByAttacker.get(attack.attackerId) || [];
      
      if (blockers.length > 0) {
        // Combat between attacker and blockers
        this.resolveBlockedCombat(gameState, attack.attackerId, blockers);
      } else {
        // Unblocked - damage goes to target
        this.resolveUnblockedAttack(gameState, attack);
      }
    }
  }

  /**
   * Resolve combat when an attacker is blocked
   */
  private static resolveBlockedCombat(
    gameState: GameState,
    attackerId: string,
    blockerIds: string[]
  ): void {
    // Find attacker
    let attacker: CardInstance | null = null;
    let attackingPlayer: PlayerState | null = null;
    
    for (const [_, player] of gameState.players) {
      const asset = player.battlefield.get(attackerId);
      if (asset) {
        attacker = asset;
        attackingPlayer = player;
        break;
      }
    }

    if (!attacker || !attackingPlayer || attacker.card.type !== 'Asset') {
      return;
    }

    const attackerCard = attacker.card as AssetCard;
    const attackerPower = attacker.currentPower;
    const hasQuickStrike = attacker.hasKeyword('Quick Strike') || attacker.hasKeyword('Quick Attack');
    const hasVenomous = attacker.hasKeyword('Venomous');

    // Find all blockers
    const blockers: CardInstance[] = [];
    let defendingPlayer: PlayerState | null = null;
    
    for (const [_, player] of gameState.players) {
      if (player === attackingPlayer) continue;
      
      for (const blockerId of blockerIds) {
        const blocker = player.battlefield.get(blockerId);
        if (blocker) {
          blockers.push(blocker);
          defendingPlayer = player;
        }
      }
    }

    if (blockers.length === 0 || !defendingPlayer) {
      return;
    }

    // Quick Strike damage first
    if (hasQuickStrike) {
      this.dealCombatDamage(attacker, blockers, attackingPlayer, defendingPlayer);
      
      // Remove dead blockers before they deal damage back
      this.removeDeadAssets(gameState);
    }

    // Blockers deal damage to attacker
    for (const blocker of blockers) {
      if (blocker.isDestroyed()) continue;
      
      const blockerCard = blocker.card as AssetCard;
      const blockerPower = blocker.currentPower;
      const blockerVenomous = blocker.hasKeyword('Venomous');
      
      if (blockerVenomous) {
        // Venomous kills regardless of damage
        attacker.takeDamage(attacker.currentDurability);
      } else {
        attacker.takeDamage(blockerPower);
      }
    }

    // Attacker deals damage to blockers (if not Quick Strike, or if it is, this is redundant but safe)
    if (!hasQuickStrike) {
      this.dealCombatDamage(attacker, blockers, attackingPlayer, defendingPlayer);
    }

    // Clean up dead assets
    this.removeDeadAssets(gameState);
  }

  /**
   * Deal combat damage from attacker to blockers
   */
  private static dealCombatDamage(
    attacker: CardInstance,
    blockers: CardInstance[],
    attackingPlayer: PlayerState,
    defendingPlayer: PlayerState
  ): void {
    const attackerPower = attacker.currentPower;
    const hasVenomous = attacker.hasKeyword('Venomous');
    const hasSpillover = attacker.hasKeyword('Spillover');

    let remainingDamage = attackerPower;

    // Deal damage to each blocker
    for (const blocker of blockers) {
      if (blocker.isDestroyed()) continue;
      
      if (hasVenomous) {
        // Venomous kills regardless of damage
        blocker.takeDamage(blocker.currentDurability);
      } else {
        const damageDealt = Math.min(remainingDamage, blocker.currentDurability);
        blocker.takeDamage(damageDealt);
        remainingDamage -= damageDealt;
      }
    }

    // Spillover damage to plans
    if (hasSpillover && remainingDamage > 0) {
      const frontPlan = defendingPlayer.planLayers.getFront();
      if (frontPlan) {
        frontPlan.takeDamage(remainingDamage);
        if (frontPlan.isDestroyed()) {
          defendingPlayer.planLayers.remove(frontPlan.instanceId);
          defendingPlayer.graveyard.add(frontPlan);
        }
      }
    }
  }

  /**
   * Resolve unblocked attack
   */
  private static resolveUnblockedAttack(
    gameState: GameState,
    attack: CombatDeclaration
  ): void {
    // Find attacker
    let attacker: CardInstance | null = null;
    let attackingPlayer: PlayerState | null = null;
    
    for (const [_, player] of gameState.players) {
      const asset = player.battlefield.get(attack.attackerId);
      if (asset) {
        attacker = asset;
        attackingPlayer = player;
        break;
      }
    }

    if (!attacker || !attackingPlayer || attacker.card.type !== 'Asset') {
      return;
    }

    const attackerCard = attacker.card as AssetCard;
    const damage = attacker.currentPower;

    // Find target
    const opponent = gameState.getOpponent(attackingPlayer.playerId);
    if (!opponent) return;

    if (attack.targetType === 'plan') {
      // Damage to plan
      const plan = opponent.planLayers.get(attack.targetId);
      if (plan) {
        plan.takeDamage(damage);
        if (plan.isDestroyed()) {
          opponent.planLayers.remove(plan.instanceId);
          opponent.graveyard.add(plan);
        }
      }
    } else if (attack.targetType === 'asset') {
      // Damage to asset
      const target = opponent.battlefield.get(attack.targetId);
      if (target) {
        const hasVenomous = attacker.hasKeyword('Venomous');
        
        if (hasVenomous) {
          target.takeDamage(target.currentDurability);
        } else {
          target.takeDamage(damage);
        }

        // Target fights back if it's an asset
        if (target.card.type === 'Asset') {
          const targetCard = target.card as AssetCard;
          const counterDamage = target.currentPower;
          const targetVenomous = target.hasKeyword('Venomous');
          
          if (targetVenomous) {
            attacker.takeDamage(attacker.currentDurability);
          } else {
            attacker.takeDamage(counterDamage);
          }
        }
      }
    }

    // Clean up dead assets
    this.removeDeadAssets(gameState);
  }

  /**
   * Remove destroyed assets from battlefield
   */
  private static removeDeadAssets(gameState: GameState): void {
    for (const [_, player] of gameState.players) {
      const deadAssets: CardInstance[] = [];
      
      for (const asset of player.battlefield.getAll()) {
        if (asset.isDestroyed()) {
          deadAssets.push(asset);
        }
      }
      
      for (const dead of deadAssets) {
        player.battlefield.remove(dead.instanceId);
        player.graveyard.add(dead);
      }
    }
  }

  /**
   * Check if an asset can attack a target
   */
  static canAttackTarget(
    attacker: CardInstance,
    target: CardInstance | null,
    targetType: 'plan' | 'asset'
  ): boolean {
    if (attacker.card.type !== 'Asset') {
      return false;
    }

    if (attacker.tapped) {
      return false;
    }

    const hasHunter = attacker.hasKeyword('Hunter');
    const hasEvasive = attacker.hasKeyword('Evasive');

    if (targetType === 'asset' && target) {
      // Can only attack tapped assets by default
      if (!target.tapped && !hasHunter) {
        return false;
      }
    }

    if (targetType === 'plan' && target) {
      // Can only attack front plan by default
      // Hunter can attack any plan
      // This check should be done by caller
    }

    return true;
  }

  /**
   * Check if an asset can block an attacker
   */
  static canBlock(blocker: CardInstance, attacker: CardInstance): boolean {
    if (blocker.card.type !== 'Asset' || attacker.card.type !== 'Asset') {
      return false;
    }

    if (blocker.tapped) {
      return false;
    }

    const attackerHasEvasive = attacker.hasKeyword('Evasive');
    const blockerHasEvasive = blocker.hasKeyword('Evasive');

    // Evasive can only be blocked by Evasive
    if (attackerHasEvasive && !blockerHasEvasive) {
      return false;
    }

    return true;
  }
}
