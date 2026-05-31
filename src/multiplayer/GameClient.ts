/**
 * GameClient - Handles multiplayer game state synchronization
 */

export interface GameStateResponse {
  success?: boolean;
  error?: string;
  code?: string;
  [key: string]: any;
}

export class GameClient {
  private serverUrl: string;
  private gameCode: string | null = null;
  private pollingInterval: number | null = null;
  private onStateUpdate: ((state: any) => void) | null = null;

  constructor(serverUrl: string = '/server/state.php') {
    this.serverUrl = serverUrl;
  }

  /**
   * Create or join a game with the given code
   */
  setGameCode(code: string): void {
    this.gameCode = code;
  }

  /**
   * Save game state to server
   */
  async saveState(state: any): Promise<void> {
    if (!this.gameCode) {
      throw new Error('Game code not set');
    }

    const response = await fetch(`${this.serverUrl}?code=${this.gameCode}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(state),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to save state');
    }
  }

  /**
   * Load game state from server
   */
  async loadState(): Promise<any> {
    if (!this.gameCode) {
      throw new Error('Game code not set');
    }

    const response = await fetch(`${this.serverUrl}?code=${this.gameCode}`);

    if (!response.ok) {
      if (response.status === 404) {
        return null; // Game doesn't exist yet
      }
      const error = await response.json();
      throw new Error(error.error || 'Failed to load state');
    }

    return await response.json();
  }

  /**
   * Start polling for state updates
   */
  startPolling(callback: (state: any) => void, intervalMs: number = 2000): void {
    this.onStateUpdate = callback;
    
    if (this.pollingInterval !== null) {
      this.stopPolling();
    }

    this.pollingInterval = window.setInterval(async () => {
      try {
        const state = await this.loadState();
        if (state && this.onStateUpdate) {
          this.onStateUpdate(state);
        }
      } catch (error) {
        console.error('Error polling state:', error);
      }
    }, intervalMs);
  }

  /**
   * Stop polling for state updates
   */
  stopPolling(): void {
    if (this.pollingInterval !== null) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  }

  /**
   * Generate a random game code
   */
  static generateGameCode(length: number = 6): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < length; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }
}
