/**
 * Lobby UI for creating/joining multiplayer games
 */

import { GameClient } from '../multiplayer/GameClient';

export interface LobbyConfig {
  gameCode: string;
  playerNumber: 1 | 2;
}

export class Lobby {
  private container: HTMLElement;
  private onGameStart: (config: LobbyConfig) => void;

  constructor(container: HTMLElement, onGameStart: (config: LobbyConfig) => void) {
    this.container = container;
    this.onGameStart = onGameStart;
    this.render();
  }

  private render(): void {
    this.container.innerHTML = '';

    const lobby = document.createElement('div');
    lobby.className = 'lobby';
    lobby.innerHTML = `
      <div class="lobby-container">
        <h1>Best Laid Plans</h1>
        <p class="subtitle">Multiplayer Card Game</p>

        <div class="lobby-section">
          <h2>Create New Game</h2>
          <button id="create-game-btn" class="lobby-btn primary">Create Game</button>
          <div id="game-code-display" class="game-code-display" style="display: none;">
            <p>Share this code with your opponent:</p>
            <div class="game-code" id="game-code-text"></div>
            <p class="waiting-text">Waiting for Player 2 to join...</p>
          </div>
        </div>

        <div class="lobby-divider">OR</div>

        <div class="lobby-section">
          <h2>Join Existing Game</h2>
          <div class="join-form">
            <input 
              type="text" 
              id="join-code-input" 
              placeholder="Enter game code" 
              maxlength="6"
              class="lobby-input"
            />
            <select id="player-number-select" class="lobby-select">
              <option value="1">Player 1</option>
              <option value="2" selected>Player 2</option>
            </select>
            <button id="join-game-btn" class="lobby-btn">Join Game</button>
          </div>
        </div>

        <div id="error-message" class="error-message" style="display: none;"></div>
      </div>
    `;

    this.container.appendChild(lobby);
    this.attachEventListeners();
  }

  private attachEventListeners(): void {
    const createBtn = document.getElementById('create-game-btn');
    const joinBtn = document.getElementById('join-game-btn');
    const joinInput = document.getElementById('join-code-input') as HTMLInputElement;

    if (createBtn) {
      createBtn.onclick = () => this.handleCreateGame();
    }

    if (joinBtn) {
      joinBtn.onclick = () => this.handleJoinGame();
    }

    if (joinInput) {
      joinInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          this.handleJoinGame();
        }
      });
      
      // Auto-uppercase
      joinInput.addEventListener('input', (e) => {
        joinInput.value = joinInput.value.toUpperCase();
      });
    }
  }

  private async handleCreateGame(): Promise<void> {
    const gameCode = GameClient.generateGameCode();
    const codeDisplay = document.getElementById('game-code-display');
    const codeText = document.getElementById('game-code-text');
    const createBtn = document.getElementById('create-game-btn');

    if (codeText) {
      codeText.textContent = gameCode;
    }

    if (codeDisplay) {
      codeDisplay.style.display = 'block';
    }

    if (createBtn) {
      createBtn.style.display = 'none';
    }

    // Save to localStorage for reconnection
    localStorage.setItem('gameCode', gameCode);
    localStorage.setItem('playerNumber', '1');

    // Start the game as Player 1
    this.onGameStart({
      gameCode,
      playerNumber: 1,
    });
  }

  private handleJoinGame(): void {
    const input = document.getElementById('join-code-input') as HTMLInputElement;
    const select = document.getElementById('player-number-select') as HTMLSelectElement;
    const errorMsg = document.getElementById('error-message');

    const gameCode = input.value.trim().toUpperCase();
    const playerNumber = parseInt(select.value) as 1 | 2;

    if (!gameCode) {
      this.showError('Please enter a game code');
      return;
    }

    if (gameCode.length !== 6) {
      this.showError('Game code must be 6 characters');
      return;
    }

    // Save to localStorage for reconnection
    localStorage.setItem('gameCode', gameCode);
    localStorage.setItem('playerNumber', playerNumber.toString());

    // Hide error if any
    if (errorMsg) {
      errorMsg.style.display = 'none';
    }

    // Start the game
    this.onGameStart({
      gameCode,
      playerNumber,
    });
  }

  private showError(message: string): void {
    const errorMsg = document.getElementById('error-message');
    if (errorMsg) {
      errorMsg.textContent = message;
      errorMsg.style.display = 'block';
      
      setTimeout(() => {
        errorMsg.style.display = 'none';
      }, 5000);
    }
  }

  /**
   * Check if there's a saved game to reconnect to
   */
  static checkReconnection(): LobbyConfig | null {
    const gameCode = localStorage.getItem('gameCode');
    const playerNumber = localStorage.getItem('playerNumber');

    if (gameCode && playerNumber) {
      return {
        gameCode,
        playerNumber: parseInt(playerNumber) as 1 | 2,
      };
    }

    return null;
  }

  /**
   * Clear saved game data
   */
  static clearReconnection(): void {
    localStorage.removeItem('gameCode');
    localStorage.removeItem('playerNumber');
  }
}
