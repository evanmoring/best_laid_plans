/**
 * Main entry point for the application
 */

import { GameState } from './models/GameState';
import { GameUI } from './ui/GameUI';
import { Lobby, LobbyConfig } from './ui/Lobby';
import { GameClient } from './multiplayer/GameClient';
import { initializePlayerDeck } from './utils/deckBuilder';
import { SAMPLE_DECK_1, SAMPLE_DECK_2 } from './data/sampleCards';

console.log('Best Laid Plans - Card Game');

const container = document.getElementById('game-container');
if (!container) {
  throw new Error('Game container not found');
}

// Check for reconnection
const reconnectConfig = Lobby.checkReconnection();
if (reconnectConfig) {
  console.log('Reconnecting to game:', reconnectConfig.gameCode);
  startGame(reconnectConfig);
} else {
  // Show lobby
  new Lobby(container, (config) => {
    startGame(config);
  });
}

async function startGame(config: LobbyConfig): Promise<void> {
  console.log(`Starting game: ${config.gameCode} as Player ${config.playerNumber}`);

  if (!container) {
    throw new Error('Game container not found');
  }

  // Create game client
  const gameClient = new GameClient();
  gameClient.setGameCode(config.gameCode);

  // Determine player IDs
  const localPlayerId = `player${config.playerNumber}`;
  const remotePlayerId = config.playerNumber === 1 ? 'player2' : 'player1';

  // Try to load existing game state
  let gameState: GameState;
  try {
    const savedState = await gameClient.loadState();
    if (savedState) {
      console.log('Loaded existing game state');
      gameState = GameState.fromJSON(savedState);
    } else {
      // Create new game
      console.log('Creating new game');
      gameState = new GameState(config.gameCode);

      // Add players
      const player1 = gameState.addPlayer('player1', 'Player 1');
      const player2 = gameState.addPlayer('player2', 'Player 2');

      // Initialize decks
      initializePlayerDeck(player1, SAMPLE_DECK_1);
      initializePlayerDeck(player2, SAMPLE_DECK_2);

      // Give starting resources
      player1.addPower(3);
      player1.addInfluence('L');
      player2.addPower(3);
      player2.addInfluence('H');

      // Start the game
      gameState.startGame();

      // Save initial state
      await gameClient.saveState(gameState.toJSON());
    }
  } catch (error) {
    console.error('Error loading game:', error);
    // Create new game on error
    gameState = new GameState(config.gameCode);
    const player1 = gameState.addPlayer('player1', 'Player 1');
    const player2 = gameState.addPlayer('player2', 'Player 2');
    initializePlayerDeck(player1, SAMPLE_DECK_1);
    initializePlayerDeck(player2, SAMPLE_DECK_2);
    player1.addPower(3);
    player1.addInfluence('L');
    player2.addPower(3);
    player2.addInfluence('H');
    gameState.startGame();
    await gameClient.saveState(gameState.toJSON());
  }

  // Clear container and create UI
  container.innerHTML = '';
  const ui = new GameUI(gameState, container, localPlayerId);
  
  // Set up state change callback
  ui.setOnStateChange(async () => {
    try {
      await gameClient.saveState(gameState.toJSON());
      console.log('State saved to server');
    } catch (error) {
      console.error('Error saving state:', error);
    }
  });

  // Start polling for updates (only if not your turn)
  gameClient.startPolling(async (newStateData) => {
    const currentPlayer = gameState.getCurrentPlayer();
    
    // Only update if it's not our turn (to avoid overwriting our own changes)
    if (currentPlayer && currentPlayer.playerId !== localPlayerId) {
      const newState = GameState.fromJSON(newStateData);
      ui.updateGameState(newState);
      console.log('State updated from server');
    }
  }, 500); // Poll every 0.5 seconds

  // Add connection status indicator
  const statusDiv = document.createElement('div');
  statusDiv.className = 'connection-status connected';
  statusDiv.innerHTML = `
    <div class="status-dot connected"></div>
    <span>Connected - Game: ${config.gameCode}</span>
  `;
  document.body.appendChild(statusDiv);

  ui.log('🎮 Game Started!');
  ui.log(`You are Player ${config.playerNumber}`);
  ui.log(`Game Code: ${config.gameCode}`);
  ui.log('');
  ui.log('Controls:');
  ui.log('- Click "Play Card" then click a card in your hand');
  ui.log('- Click "Declare Attack" to select attackers');
  ui.log('- Click "Pass Priority" to pass your turn');
  ui.log('- Hover over cards to see their full text');

  console.log('✓ Game initialized successfully!');
  console.log('✓ Multiplayer enabled - polling for updates');
}
