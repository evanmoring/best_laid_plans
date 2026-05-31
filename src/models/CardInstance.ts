/**
 * CardInstance - Represents a card in play with runtime state
 */

import { AnyCard, AssetCard, SpellCard, PlanCard, Keyword } from './types';

export interface CardModifier {
  power?: number;
  durability?: number;
  flux?: number;
  keywords?: Keyword[];
  temporary?: boolean; // If true, removed at end of turn
  type?: string; // Type of modifier (for special effects)
  value?: any; // Value for special modifiers
  duration?: 'permanent' | 'until-end-of-turn' | 'until-triggered' | 'until-revealed';
}

export class CardInstance {
  public readonly card: AnyCard;
  public readonly instanceId: string;
  public currentPower: number;
  public currentDurability: number;
  public currentFlux: number;
  public tapped: boolean = false;
  public faceDown: boolean = false;
  public modifiers: CardModifier[] = [];
  public capturedBy: string | null = null; // instanceId of warden
  public capturing: string[] = []; // instanceIds of captured cards
  public damage: number = 0; // Accumulated damage

  constructor(card: AnyCard, instanceId?: string) {
    this.card = card;
    this.instanceId = instanceId || this.generateInstanceId();
    
    // Initialize stats based on card type
    if (card.type === 'Asset') {
      this.currentPower = (card as AssetCard).power;
      this.currentDurability = (card as AssetCard).durability;
      this.currentFlux = 0;
    } else if (card.type === 'Spell') {
      this.currentPower = 0;
      const flux = (card as SpellCard).flux;
      this.currentFlux = typeof flux === 'number' ? flux : 0;
      this.currentDurability = 0;
    } else if (card.type === 'Plan') {
      this.currentPower = 0;
      this.currentDurability = (card as PlanCard).durability;
      this.currentFlux = 0;
    } else if (card.type === 'MasterPlan') {
      this.currentPower = 0;
      this.currentDurability = card.durability;
      this.currentFlux = 0;
    } else {
      this.currentPower = 0;
      this.currentDurability = 0;
      this.currentFlux = 0;
    }
  }

  private generateInstanceId(): string {
    return `${this.card.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Tap the card
   */
  tap(): void {
    this.tapped = true;
  }

  /**
   * Untap the card
   */
  untap(): void {
    this.tapped = false;
  }

  /**
   * Deal damage to this card
   */
  takeDamage(amount: number): void {
    this.damage += amount;
  }

  /**
   * Heal damage on this card
   */
  heal(amount: number): void {
    this.damage = Math.max(0, this.damage - amount);
  }

  /**
   * Check if card is destroyed (damage >= durability)
   */
  isDestroyed(): boolean {
    return this.damage >= this.currentDurability;
  }

  /**
   * Add a modifier to the card
   */
  addModifier(modifier: CardModifier): void {
    this.modifiers.push(modifier);
    this.recalculateStats();
  }

  /**
   * Remove temporary modifiers (called at end of turn)
   */
  removeTemporaryModifiers(): void {
    this.modifiers = this.modifiers.filter(m => !m.temporary);
    this.recalculateStats();
  }

  /**
   * Recalculate current stats based on base stats and modifiers
   * Made public so KeywordManager can call it
   */
  public recalculateStats(): void {
    if (this.card.type === 'Asset') {
      this.currentPower = (this.card as AssetCard).power;
      this.currentDurability = (this.card as AssetCard).durability;
    } else if (this.card.type === 'Plan') {
      this.currentDurability = (this.card as PlanCard).durability;
    } else if (this.card.type === 'MasterPlan') {
      this.currentDurability = this.card.durability;
    } else if (this.card.type === 'Spell') {
      const flux = (this.card as SpellCard).flux;
      this.currentFlux = typeof flux === 'number' ? flux : 0;
    }

    // Apply modifiers
    for (const mod of this.modifiers) {
      if (mod.power !== undefined) {
        this.currentPower += mod.power;
      }
      if (mod.durability !== undefined) {
        this.currentDurability += mod.durability;
      }
      if (mod.flux !== undefined) {
        this.currentFlux += mod.flux;
      }
    }
  }

  /**
   * Check if card has a specific keyword (including from modifiers)
   */
  hasKeyword(keyword: Keyword): boolean {
    // PowerSource and MasterPlan don't have keywords array
    if ('keywords' in this.card && this.card.keywords.includes(keyword)) {
      return true;
    }
    
    for (const mod of this.modifiers) {
      if (mod.keywords?.includes(keyword)) {
        return true;
      }
    }
    
    return false;
  }

  /**
   * Serialize to JSON
   */
  toJSON(): any {
    return {
      card: this.card,
      instanceId: this.instanceId,
      currentPower: this.currentPower,
      currentDurability: this.currentDurability,
      currentFlux: this.currentFlux,
      tapped: this.tapped,
      faceDown: this.faceDown,
      modifiers: this.modifiers,
      capturedBy: this.capturedBy,
      capturing: this.capturing,
      damage: this.damage,
    };
  }

  /**
   * Deserialize from JSON
   */
  static fromJSON(data: any): CardInstance {
    const instance = new CardInstance(data.card, data.instanceId);
    instance.currentPower = data.currentPower;
    instance.currentDurability = data.currentDurability;
    instance.currentFlux = data.currentFlux;
    instance.tapped = data.tapped;
    instance.faceDown = data.faceDown;
    instance.modifiers = data.modifiers || [];
    instance.capturedBy = data.capturedBy;
    instance.capturing = data.capturing || [];
    instance.damage = data.damage || 0;
    return instance;
  }
}
