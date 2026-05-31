/**
 * Zone - Represents a game zone (Hand, Deck, Graveyard, Battlefield, etc.)
 */

import { CardInstance } from './CardInstance';
import { AnyCard } from './types';

export class Zone {
  private cards: CardInstance[] = [];
  public readonly name: string;

  constructor(name: string) {
    this.name = name;
  }

  /**
   * Add a card to the zone
   */
  add(card: CardInstance): void {
    this.cards.push(card);
  }

  /**
   * Remove a card from the zone by instance ID
   */
  remove(instanceId: string): CardInstance | null {
    const index = this.cards.findIndex(c => c.instanceId === instanceId);
    if (index === -1) return null;
    return this.cards.splice(index, 1)[0];
  }

  /**
   * Get a card by instance ID
   */
  get(instanceId: string): CardInstance | null {
    return this.cards.find(c => c.instanceId === instanceId) || null;
  }

  /**
   * Get all cards in the zone
   */
  getAll(): CardInstance[] {
    return [...this.cards];
  }

  /**
   * Get the number of cards in the zone
   */
  count(): number {
    return this.cards.length;
  }

  /**
   * Clear all cards from the zone
   */
  clear(): void {
    this.cards = [];
  }

  /**
   * Shuffle the zone (for deck)
   */
  shuffle(): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  /**
   * Draw from top (for deck)
   */
  drawTop(): CardInstance | null {
    return this.cards.pop() || null;
  }

  /**
   * Look at top N cards (for deck)
   */
  lookAtTop(n: number): CardInstance[] {
    return this.cards.slice(-n).reverse();
  }

  /**
   * Put card on top (for deck)
   */
  putOnTop(card: CardInstance): void {
    this.cards.push(card);
  }

  /**
   * Put card on bottom (for deck)
   */
  putOnBottom(card: CardInstance): void {
    this.cards.unshift(card);
  }

  /**
   * Serialize to JSON
   */
  toJSON(): any {
    return {
      name: this.name,
      cards: this.cards.map(c => c.toJSON()),
    };
  }

  /**
   * Deserialize from JSON
   */
  static fromJSON(data: any): Zone {
    const zone = new Zone(data.name);
    zone.cards = data.cards.map((c: any) => CardInstance.fromJSON(c));
    return zone;
  }
}

/**
 * PlanLayers - Special zone for plan cards with front/back positioning
 */
export class PlanLayers {
  private layers: CardInstance[] = []; // Index 0 is front, higher indices are back

  /**
   * Add a plan to the front
   */
  addToFront(plan: CardInstance): void {
    this.layers.unshift(plan);
  }

  /**
   * Add a plan to the back
   */
  addToBack(plan: CardInstance): void {
    this.layers.push(plan);
  }

  /**
   * Get the front plan (most vulnerable)
   */
  getFront(): CardInstance | null {
    return this.layers[0] || null;
  }

  /**
   * Get all plans
   */
  getAll(): CardInstance[] {
    return [...this.layers];
  }

  /**
   * Remove a plan by instance ID
   */
  remove(instanceId: string): CardInstance | null {
    const index = this.layers.findIndex(p => p.instanceId === instanceId);
    if (index === -1) return null;
    return this.layers.splice(index, 1)[0];
  }

  /**
   * Get a plan by instance ID
   */
  get(instanceId: string): CardInstance | null {
    return this.layers.find(p => p.instanceId === instanceId) || null;
  }

  /**
   * Get plan at specific index (0 = front)
   */
  getAtIndex(index: number): CardInstance | null {
    return this.layers[index] || null;
  }

  /**
   * Count total plans
   */
  count(): number {
    return this.layers.length;
  }

  /**
   * Check if all plans are destroyed (lose condition)
   */
  isEmpty(): boolean {
    return this.layers.length === 0;
  }

  /**
   * Dissolve a plan (transfer durability to plan above it)
   */
  dissolve(instanceId: string): void {
    const index = this.layers.findIndex(p => p.instanceId === instanceId);
    if (index === -1) return;

    const plan = this.layers[index];
    const remainingDurability = plan.currentDurability - plan.damage;

    // Remove the plan
    this.layers.splice(index, 1);

    // Transfer durability to the plan that's now in front (if any)
    if (index < this.layers.length && remainingDurability > 0) {
      this.layers[index].currentDurability += remainingDurability;
    }
  }

  /**
   * Serialize to JSON
   */
  toJSON(): any {
    return {
      layers: this.layers.map(p => p.toJSON()),
    };
  }

  /**
   * Deserialize from JSON
   */
  static fromJSON(data: any): PlanLayers {
    const planLayers = new PlanLayers();
    planLayers.layers = data.layers.map((p: any) => CardInstance.fromJSON(p));
    return planLayers;
  }
}
