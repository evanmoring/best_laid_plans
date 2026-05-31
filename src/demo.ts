/**
 * Interactive demo of the game mechanics
 */

import { GameState } from './models/GameState';
import { PlayerState } from './models/PlayerState';
import { CardInstance } from './models/CardInstance';
import { ActionManager } from './core/ActionManager';
import { AssetCard, SpellCard, PlanCard } from './models/types';

// Sample cards for demo
const sampleAsset: AssetCard = {
  id: 'power_junkie',
  name: 'Power Junkie',
  type: 'Asset',
  cost: 1,
  influences: ['H'],
  speed: 'Slow',
  text: 'A simple 2/1 creature',
  keywords: [],
  faction: ['H'],
  power: 2,
  durability: 1,
};

const sampleSpell: SpellCard = {
  id: 'glare',
  name: 'Glare',
  type: 'Spell',
  cost: 1,
  influences: ['L'],
  speed: 'Fast',
  text: 'Deal 2 damage to target asset',
  keywords: [],
  faction: ['L'],
  flux: 2,
};

const samplePlan: PlanCard = {
  id: 'hubris',
  name: 'Hubris',
  type: 'Plan',
  cost: 2,
  influences: ['L'],
  speed: 'Slow',
  text: 'Your assets get +1/+1',
  keywords: [],
  faction: ['L'],
  durability: 3,
};

export class GameDemo {
  private gameState: GameState;
  private player1: PlayerState;
  private player2: PlayerState;
  private logElement: HTMLElement | null = null;

  constructor() {
    this.gameState = new GameState('demo-game');
    this.player1 = this.gameState.addPlayer('player1', 'Player 1');
    this.player2 = this.gameState.addPlayer('player2', 'Player 2');
    
    // Setup initial game state
    this.setupGame();
  }

  private setupGame(): void {
    // Give players some resources
    this.player1.addPower(5);
    this.player1.addInfluence('L');
    this.player1.addInfluence('H');
    
    this.player2.addPower(3);
    this.player2.addInfluence('H');
    
    // Add some cards to hands
    const p1Asset = new CardInstance(sampleAsset);
    const p1Spell = new CardInstance(sampleSpell);
    const p1Plan = new CardInstance(samplePlan);
    
    this.player1.hand.add(p1Asset);
    this.player1.hand.add(p1Spell);
    this.player1.hand.add(p1Plan);
    
    const p2Asset = new CardInstance(sampleAsset);
    this.player2.hand.add(p2Asset);
    
    // Start the game
    this.gameState.startGame();
  }

  public log(message: string): void {
    console.log(message);
    if (this.logElement) {
      const p = document.createElement('p');
      p.textContent = message;
      this.logElement.appendChild(p);
      this.logElement.scrollTop = this.logElement.scrollHeight;
    }
  }

  public setLogElement(element: HTMLElement): void {
    this.logElement = element;
  }

  public getGameState(): GameState {
    return this.gameState;
  }

  public getCurrentPlayerName(): string {
    const player = this.gameState.getCurrentPlayer();
    return player ? player.name : 'Unknown';
  }

  public playCard(playerId: string, cardIndex: number): void {
    const player = this.gameState.getPlayer(playerId);
    if (!player) {
      this.log('❌ Player not found');
      return;
    }

    const cards = player.hand.getAll();
    if (cardIndex < 0 || cardIndex >= cards.length) {
      this.log('❌ Invalid card index');
      return;
    }

    const card = cards[cardIndex];
    const result = ActionManager.playCard(this.gameState, playerId, card.instanceId);
    
    if (result.success) {
      this.log(`✓ ${player.name} played ${card.card.name}`);
    } else {
      this.log(`❌ ${result.message}`);
    }
  }

  public playCardAsPower(playerId: string, cardIndex: number): void {
    const player = this.gameState.getPlayer(playerId);
    if (!player) {
      this.log('❌ Player not found');
      return;
    }

    const cards = player.hand.getAll();
    if (cardIndex < 0 || cardIndex >= cards.length) {
      this.log('❌ Invalid card index');
      return;
    }

    const card = cards[cardIndex];
    const result = ActionManager.playCardAsPower(this.gameState, playerId, card.instanceId);
    
    if (result.success) {
      this.log(`✓ ${player.name} played ${card.card.name} as power`);
    } else {
      this.log(`❌ ${result.message}`);
    }
  }

  public pass(playerId: string): void {
    const player = this.gameState.getPlayer(playerId);
    if (!player) {
      this.log('❌ Player not found');
      return;
    }

    const result = ActionManager.pass(this.gameState, playerId);
    
    if (result.success) {
      this.log(`✓ ${player.name} passed priority`);
      this.log(`→ Priority now with ${this.getCurrentPlayerName()}`);
    } else {
      this.log(`❌ ${result.message}`);
    }
  }

  public getPlayerInfo(playerId: string): string {
    const player = this.gameState.getPlayer(playerId);
    if (!player) return 'Player not found';

    const influences = Object.entries(player.influences)
      .filter(([_, count]) => count > 0)
      .map(([faction, count]) => `${faction}:${count}`)
      .join(', ');

    return `
${player.name}
Power: ${player.availablePower}/${player.totalPower}
Influences: ${influences || 'None'}
Hand: ${player.hand.count()} cards
Battlefield: ${player.battlefield.count()} assets
Plans: ${player.planLayers.count()}
Attack Token: ${player.hasAttackToken ? '✓' : '✗'}
    `.trim();
  }

  public getHandInfo(playerId: string): string {
    const player = this.gameState.getPlayer(playerId);
    if (!player) return 'Player not found';

    const cards = player.hand.getAll();
    if (cards.length === 0) return 'No cards in hand';

    return cards.map((card, i) => {
      const c = card.card;
      if (c.type === 'Asset') {
        return `${i}: ${c.name} (${c.cost}) - ${c.power}/${c.durability}`;
      } else if (c.type === 'Spell') {
        return `${i}: ${c.name} (${c.cost}) - Flux ${c.flux}`;
      } else if (c.type === 'Plan') {
        return `${i}: ${c.name} (${c.cost}) - Dur ${c.durability}`;
      }
      return `${i}: ${c.name}`;
    }).join('\n');
  }

  public getBattlefieldInfo(playerId: string): string {
    const player = this.gameState.getPlayer(playerId);
    if (!player) return 'Player not found';

    const assets = player.battlefield.getAll();
    if (assets.length === 0) return 'No assets on battlefield';

    return assets.map((asset, i) => {
      const c = asset.card;
      const tapped = asset.tapped ? '(tapped)' : '';
      if (c.type === 'Asset') {
        return `${i}: ${c.name} ${asset.currentPower}/${asset.currentDurability} ${tapped}`;
      }
      return `${i}: ${c.name} ${tapped}`;
    }).join('\n');
  }

  public getStackInfo(): string {
    if (this.gameState.stack.length === 0) return 'Stack is empty';

    return this.gameState.stack.map((entry, i) => {
      return `${i}: ${entry.card.card.name} (${entry.controller})`;
    }).reverse().join('\n'); // Show top of stack first
  }
}
