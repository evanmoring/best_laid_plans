/**
 * PlayerState - Represents a player's state in the game
 */

import { Zone, PlanLayers } from './Zone';
import { CardInstance } from './CardInstance';
import { InfluencePool, MasterPlanCard } from './types';

export class PlayerState {
  public readonly playerId: string;
  public readonly name: string;
  
  // Zones
  public hand: Zone;
  public deck: Zone;
  public graveyard: Zone;
  public battlefield: Zone;
  public planLayers: PlanLayers;
  
  // Resources
  public totalPower: number = 0;
  public availablePower: number = 0;
  public influences: InfluencePool = {
    L: 0,
    H: 0,
    C: 0,
    D: 0,
    S: 0,
    T: 0,
  };
  
  // Turn state
  public hasAttackToken: boolean = true;
  public bankedPower: number = 0; // Power banked from previous turn
  
  // Master Plan
  public masterPlan: CardInstance | null = null;
  public questProgress: any = null; // Quest-specific tracking
  public familiarSummoned: boolean = false;

  constructor(playerId: string, name: string) {
    this.playerId = playerId;
    this.name = name;
    this.hand = new Zone('Hand');
    this.deck = new Zone('Deck');
    this.graveyard = new Zone('Graveyard');
    this.battlefield = new Zone('Battlefield');
    this.planLayers = new PlanLayers();
  }

  /**
   * Set the master plan for this player
   */
  setMasterPlan(masterPlan: MasterPlanCard): void {
    this.masterPlan = new CardInstance(masterPlan);
    this.planLayers.addToFront(this.masterPlan);
  }

  /**
   * Add power (increases total and available)
   */
  addPower(amount: number): void {
    this.totalPower += amount;
    this.availablePower += amount;
  }

  /**
   * Spend power
   */
  spendPower(amount: number): boolean {
    if (this.availablePower < amount) {
      return false;
    }
    this.availablePower -= amount;
    return true;
  }

  /**
   * Add influence of a specific type
   */
  addInfluence(faction: keyof InfluencePool): void {
    this.influences[faction]++;
  }

  /**
   * Check if player has required influences
   */
  hasInfluences(required: Partial<InfluencePool>): boolean {
    for (const [faction, amount] of Object.entries(required)) {
      if (this.influences[faction as keyof InfluencePool] < (amount || 0)) {
        return false;
      }
    }
    return true;
  }

  /**
   * Refresh power at start of turn
   */
  refreshPower(): void {
    this.availablePower = this.totalPower;
  }

  /**
   * Bank power for next turn
   */
  bankPower(amount: number): boolean {
    if (this.availablePower < amount) {
      return false;
    }
    this.availablePower -= amount;
    this.bankedPower = amount;
    return true;
  }

  /**
   * Apply banked power at start of turn
   */
  applyBankedPower(): void {
    if (this.bankedPower > 0) {
      this.availablePower += this.bankedPower;
      this.bankedPower = 0;
    }
  }

  /**
   * Give attack token
   */
  giveAttackToken(): void {
    this.hasAttackToken = true;
  }

  /**
   * Use attack token
   */
  useAttackToken(): boolean {
    if (!this.hasAttackToken) {
      return false;
    }
    this.hasAttackToken = false;
    return true;
  }

  /**
   * Untap all assets at start of turn
   */
  untapAll(): void {
    for (const asset of this.battlefield.getAll()) {
      asset.untap();
    }
  }

  /**
   * Draw a card from deck to hand
   */
  drawCard(): CardInstance | null {
    const card = this.deck.drawTop();
    if (card) {
      this.hand.add(card);
    }
    return card;
  }

  /**
   * Draw multiple cards
   */
  drawCards(count: number): CardInstance[] {
    const drawn: CardInstance[] = [];
    for (let i = 0; i < count; i++) {
      const card = this.drawCard();
      if (card) {
        drawn.push(card);
      }
    }
    return drawn;
  }

  /**
   * Check if player has lost (all plans destroyed)
   */
  hasLost(): boolean {
    return this.planLayers.isEmpty();
  }

  /**
   * Serialize to JSON
   */
  toJSON(): any {
    return {
      playerId: this.playerId,
      name: this.name,
      hand: this.hand.toJSON(),
      deck: this.deck.toJSON(),
      graveyard: this.graveyard.toJSON(),
      battlefield: this.battlefield.toJSON(),
      planLayers: this.planLayers.toJSON(),
      totalPower: this.totalPower,
      availablePower: this.availablePower,
      influences: this.influences,
      hasAttackToken: this.hasAttackToken,
      bankedPower: this.bankedPower,
      masterPlan: this.masterPlan?.toJSON() || null,
      questProgress: this.questProgress,
      familiarSummoned: this.familiarSummoned,
    };
  }

  /**
   * Deserialize from JSON
   */
  static fromJSON(data: any): PlayerState {
    const player = new PlayerState(data.playerId, data.name);
    player.hand = Zone.fromJSON(data.hand);
    player.deck = Zone.fromJSON(data.deck);
    player.graveyard = Zone.fromJSON(data.graveyard);
    player.battlefield = Zone.fromJSON(data.battlefield);
    player.planLayers = PlanLayers.fromJSON(data.planLayers);
    player.totalPower = data.totalPower;
    player.availablePower = data.availablePower;
    player.influences = data.influences;
    player.hasAttackToken = data.hasAttackToken;
    player.bankedPower = data.bankedPower;
    player.masterPlan = data.masterPlan ? CardInstance.fromJSON(data.masterPlan) : null;
    player.questProgress = data.questProgress;
    player.familiarSummoned = data.familiarSummoned;
    return player;
  }
}
