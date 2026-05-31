/**
 * GameState - Main game state manager
 */

import { PlayerState } from './PlayerState';
import { CardInstance } from './CardInstance';
import { Zone } from './Zone';

export type GamePhase = 'Setup' | 'Playing' | 'Ended';
export type ActionType = 'PlayCard' | 'Attack' | 'Pass';

export interface StackEntry {
  card: CardInstance;
  controller: string; // playerId
  targets?: string[]; // instanceIds of targets
}

export class GameState {
  public players: Map<string, PlayerState> = new Map();
  public currentPlayerIndex: number = 0;
  public playerOrder: string[] = [];
  public turnNumber: number = 0;
  public phase: GamePhase = 'Setup';
  
  // Priority system
  public priorityPlayer: string | null = null;
  public passedPriority: Set<string> = new Set();
  
  // The Stack
  public stack: StackEntry[] = [];
  
  // Game code for multiplayer
  public gameCode: string | null = null;

  constructor(gameCode?: string) {
    this.gameCode = gameCode || null;
  }

  /**
   * Add a player to the game
   */
  addPlayer(playerId: string, name: string): PlayerState {
    const player = new PlayerState(playerId, name);
    this.players.set(playerId, player);
    this.playerOrder.push(playerId);
    return player;
  }

  /**
   * Get a player by ID
   */
  getPlayer(playerId: string): PlayerState | null {
    return this.players.get(playerId) || null;
  }

  /**
   * Get current player with priority
   */
  getCurrentPlayer(): PlayerState | null {
    if (this.priorityPlayer) {
      return this.getPlayer(this.priorityPlayer);
    }
    const playerId = this.playerOrder[this.currentPlayerIndex];
    return this.getPlayer(playerId);
  }

  /**
   * Get opponent of a player (2-player game)
   */
  getOpponent(playerId: string): PlayerState | null {
    for (const [id, player] of this.players) {
      if (id !== playerId) {
        return player;
      }
    }
    return null;
  }

  /**
   * Start the game
   */
  startGame(): void {
    this.phase = 'Playing';
    this.turnNumber = 1;
    this.priorityPlayer = this.playerOrder[0];
    
    // Give first player priority
    this.passedPriority.clear();
  }

  /**
   * Pass priority to next player
   */
  passPriority(): void {
    if (!this.priorityPlayer) return;
    
    this.passedPriority.add(this.priorityPlayer);
    
    // Find next player who hasn't passed
    let nextIndex = (this.playerOrder.indexOf(this.priorityPlayer) + 1) % this.playerOrder.length;
    let nextPlayerId = this.playerOrder[nextIndex];
    
    // If all players have passed, resolve stack or end turn
    if (this.passedPriority.size === this.playerOrder.length) {
      if (this.stack.length > 0) {
        this.resolveStack();
      } else {
        this.endTurn();
      }
      return;
    }
    
    // Skip players who have already passed
    while (this.passedPriority.has(nextPlayerId)) {
      nextIndex = (nextIndex + 1) % this.playerOrder.length;
      nextPlayerId = this.playerOrder[nextIndex];
    }
    
    this.priorityPlayer = nextPlayerId;
  }

  /**
   * Add a card to the stack
   */
  addToStack(card: CardInstance, controller: string, targets?: string[]): void {
    this.stack.push({ card, controller, targets });
    
    // Reset priority passes when something is added to stack
    this.passedPriority.clear();
    
    // Check if card has Blitz - if so, resolve immediately
    if (card.hasKeyword('Blitz')) {
      this.resolveStack();
    }
  }

  /**
   * Resolve the top of the stack
   */
  private resolveStack(): void {
    if (this.stack.length === 0) return;
    
    const entry = this.stack.pop()!;
    // TODO: Implement actual card resolution logic
    // For now, just remove from stack
    
    // Reset priority passes after resolution
    this.passedPriority.clear();
    
    // If stack is empty, give priority back to active player
    if (this.stack.length === 0) {
      this.priorityPlayer = this.playerOrder[this.currentPlayerIndex];
    }
  }

  /**
   * End the current turn
   */
  private endTurn(): void {
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer) return;
    
    // Remove temporary modifiers
    for (const asset of currentPlayer.battlefield.getAll()) {
      asset.removeTemporaryModifiers();
    }
    
    // Move to next player
    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.playerOrder.length;
    this.turnNumber++;
    
    // Start new turn
    this.startTurn();
  }

  /**
   * Start a new turn
   */
  private startTurn(): void {
    const currentPlayer = this.getCurrentPlayer();
    if (!currentPlayer) return;
    
    // Untap all assets
    currentPlayer.untapAll();
    
    // Refresh power
    currentPlayer.refreshPower();
    
    // Apply banked power
    currentPlayer.applyBankedPower();
    
    // Give attack token
    currentPlayer.giveAttackToken();
    
    // Draw card (except first turn)
    if (this.turnNumber > 2) { // Both players skip first draw
      currentPlayer.drawCard();
    }
    
    // Reset priority
    this.priorityPlayer = this.playerOrder[this.currentPlayerIndex];
    this.passedPriority.clear();
  }

  /**
   * Check for win condition
   */
  checkWinCondition(): string | null {
    for (const [playerId, player] of this.players) {
      if (player.hasLost()) {
        // Find winner (the other player)
        for (const [winnerId, _] of this.players) {
          if (winnerId !== playerId) {
            this.phase = 'Ended';
            return winnerId;
          }
        }
      }
    }
    return null;
  }

  /**
   * Serialize to JSON
   */
  toJSON(): any {
    return {
      players: Array.from(this.players.entries()).map(([id, player]) => ({
        id,
        state: player.toJSON(),
      })),
      currentPlayerIndex: this.currentPlayerIndex,
      playerOrder: this.playerOrder,
      turnNumber: this.turnNumber,
      phase: this.phase,
      priorityPlayer: this.priorityPlayer,
      passedPriority: Array.from(this.passedPriority),
      stack: this.stack.map(entry => ({
        card: entry.card.toJSON(),
        controller: entry.controller,
        targets: entry.targets,
      })),
      gameCode: this.gameCode,
    };
  }

  /**
   * Deserialize from JSON
   */
  static fromJSON(data: any): GameState {
    const gameState = new GameState(data.gameCode);
    
    for (const playerData of data.players) {
      const player = PlayerState.fromJSON(playerData.state);
      gameState.players.set(playerData.id, player);
    }
    
    gameState.currentPlayerIndex = data.currentPlayerIndex;
    gameState.playerOrder = data.playerOrder;
    gameState.turnNumber = data.turnNumber;
    gameState.phase = data.phase;
    gameState.priorityPlayer = data.priorityPlayer;
    gameState.passedPriority = new Set(data.passedPriority);
    gameState.stack = data.stack.map((entry: any) => ({
      card: CardInstance.fromJSON(entry.card),
      controller: entry.controller,
      targets: entry.targets,
    }));
    
    return gameState;
  }
}
