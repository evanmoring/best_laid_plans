/**
 * Main UI controller for the game
 */

import { GameState } from '../models/GameState';
import { PlayerState } from '../models/PlayerState';
import { CardInstance } from '../models/CardInstance';
import { ActionManager } from '../core/ActionManager';
import { CombatManager } from '../core/CombatManager';

export type UIMode = 'idle' | 'selecting_card' | 'selecting_target' | 'declaring_attackers' | 'declaring_blockers';

export interface UIState {
  mode: UIMode;
  selectedCard: CardInstance | null;
  selectedAttackers: Set<string>;
  pendingTargets: number;
  hoveredCard: CardInstance | null;
}

export class GameUI {
  private gameState: GameState;
  private uiState: UIState;
  private container: HTMLElement;
  private logElement: HTMLElement;
  private localPlayerId: string;
  private onStateChange: (() => void) | null = null;

  constructor(gameState: GameState, container: HTMLElement, localPlayerId: string) {
    this.gameState = gameState;
    this.container = container;
    this.localPlayerId = localPlayerId;
    this.uiState = {
      mode: 'idle',
      selectedCard: null,
      selectedAttackers: new Set(),
      pendingTargets: 0,
      hoveredCard: null,
    };
    this.logElement = document.createElement('div');
    this.render();
  }

  /**
   * Set callback for when state changes (for saving to server)
   */
  public setOnStateChange(callback: () => void): void {
    this.onStateChange = callback;
  }

  /**
   * Update the game state (called when polling receives new state)
   */
  public updateGameState(newState: GameState): void {
    this.gameState = newState;
    this.render();
  }

  /**
   * Trigger state change callback
   */
  private triggerStateChange(): void {
    if (this.onStateChange) {
      this.onStateChange();
    }
  }

  public render(): void {
    this.container.innerHTML = '';
    
    const gameBoard = document.createElement('div');
    gameBoard.className = 'game-board';

    // Get players
    const players = Array.from(this.gameState.players.values());
    const currentPlayer = this.gameState.getCurrentPlayer();
    
    if (players.length < 2) {
      gameBoard.innerHTML = '<div class="error">Need 2 players to start</div>';
      this.container.appendChild(gameBoard);
      return;
    }

    // Get local player and opponent based on localPlayerId
    const localPlayer = this.gameState.getPlayer(this.localPlayerId);
    const opponent = this.gameState.getOpponent(this.localPlayerId);

    if (!localPlayer || !opponent) {
      gameBoard.innerHTML = '<div class="error">Player not found</div>';
      this.container.appendChild(gameBoard);
      return;
    }

    // Opponent (top)
    gameBoard.appendChild(this.renderPlayerArea(opponent, true));

    // Center area (stack, controls)
    gameBoard.appendChild(this.renderCenterArea());

    // Local player (bottom)
    gameBoard.appendChild(this.renderPlayerArea(localPlayer, false));

    this.container.appendChild(gameBoard);
    this.attachEventListeners();
  }

  private renderPlayerArea(player: PlayerState, isOpponent: boolean): HTMLElement {
    const area = document.createElement('div');
    area.className = `player-area ${isOpponent ? 'opponent' : 'current-player'}`;
    area.dataset.playerId = player.playerId;

    // Player info bar
    const infoBar = document.createElement('div');
    infoBar.className = 'player-info';
    infoBar.innerHTML = `
      <div class="player-name">${player.name} ${this.gameState.getCurrentPlayer()?.playerId === player.playerId ? '⭐' : ''}</div>
      <div class="resources">
        <span class="power">⚡ ${player.availablePower}/${player.totalPower}</span>
        <span class="influences">${this.renderInfluences(player)}</span>
        <span class="attack-token">${player.hasAttackToken ? '⚔️' : '🛡️'}</span>
      </div>
      <div class="deck-info">
        <span>📚 Deck: ${player.deck.count()}</span>
        <span>🪦 GY: ${player.graveyard.count()}</span>
      </div>
    `;
    area.appendChild(infoBar);

    // Plan layers
    if (!isOpponent) {
      area.appendChild(this.renderPlanLayers(player));
    }

    // Battlefield
    area.appendChild(this.renderBattlefield(player, isOpponent));

    // Hand (only show for current player, show count for opponent)
    if (isOpponent) {
      const handCount = document.createElement('div');
      handCount.className = 'hand-count';
      handCount.textContent = `🃏 Hand: ${player.hand.count()}`;
      area.appendChild(handCount);
    } else {
      area.appendChild(this.renderHand(player));
    }

    return area;
  }

  private renderInfluences(player: PlayerState): string {
    const influences = [];
    const colors: Record<string, string> = {
      L: '🟡',
      H: '🟢',
      C: '🔵',
      D: '🟣',
      S: '🔷',
      T: '🔴',
    };
    
    for (const [faction, count] of Object.entries(player.influences)) {
      if (count > 0) {
        influences.push(`${colors[faction] || faction}×${count}`);
      }
    }
    
    return influences.join(' ') || 'None';
  }

  private renderPlanLayers(player: PlayerState): HTMLElement {
    const container = document.createElement('div');
    container.className = 'plan-layers';
    
    const plans = player.planLayers.getAll();
    if (plans.length === 0) {
      container.innerHTML = '<div class="empty-zone">No Plans</div>';
      return container;
    }

    plans.forEach((plan, index) => {
      const isFront = index === 0;
      const planEl = this.renderCard(plan, player.playerId);
      planEl.classList.add('plan-card');
      if (isFront) {
        planEl.classList.add('front-plan');
      }
      container.appendChild(planEl);
    });

    return container;
  }

  private renderBattlefield(player: PlayerState, isOpponent: boolean): HTMLElement {
    const battlefield = document.createElement('div');
    battlefield.className = 'battlefield';
    
    const assets = player.battlefield.getAll();
    if (assets.length === 0) {
      battlefield.innerHTML = '<div class="empty-zone">No Assets</div>';
      return battlefield;
    }

    assets.forEach(asset => {
      const cardEl = this.renderCard(asset, player.playerId);
      if (asset.tapped) {
        cardEl.classList.add('tapped');
      }
      battlefield.appendChild(cardEl);
    });

    return battlefield;
  }

  private renderHand(player: PlayerState): HTMLElement {
    const hand = document.createElement('div');
    hand.className = 'hand';
    
    const cards = player.hand.getAll();
    if (cards.length === 0) {
      hand.innerHTML = '<div class="empty-zone">No Cards</div>';
      return hand;
    }

    cards.forEach(card => {
      const cardEl = this.renderCard(card, player.playerId);
      hand.appendChild(cardEl);
    });

    return hand;
  }

  private renderCard(card: CardInstance, ownerId: string): HTMLElement {
    const cardEl = document.createElement('div');
    cardEl.className = 'card';
    cardEl.dataset.instanceId = card.instanceId;
    cardEl.dataset.ownerId = ownerId;
    
    // Add faction color
    const faction = 'faction' in card.card ? card.card.faction[0] : 'Rainbow';
    cardEl.classList.add(`faction-${faction}`);
    
    // Card type
    cardEl.classList.add(`card-type-${card.card.type.toLowerCase()}`);

    // Build card content
    let content = `<div class="card-name">${card.card.name}</div>`;
    
    if ('cost' in card.card) {
      content += `<div class="card-cost">${card.card.cost}</div>`;
    }
    
    if (card.card.type === 'Asset') {
      content += `<div class="card-stats">${card.currentPower}/${card.currentDurability}</div>`;
    } else if (card.card.type === 'Spell') {
      content += `<div class="card-stats">Flux: ${card.currentFlux}</div>`;
    } else if (card.card.type === 'Plan') {
      content += `<div class="card-stats">Dur: ${card.currentDurability}</div>`;
    }

    cardEl.innerHTML = content;
    
    // Add tooltip
    cardEl.title = this.getCardTooltip(card);
    
    return cardEl;
  }

  private getCardTooltip(card: CardInstance): string {
    let tooltip = `${card.card.name}`;
    
    if ('cost' in card.card) {
      tooltip += ` (${card.card.cost})`;
    }
    
    tooltip += `\nType: ${card.card.type}\n`;
    
    if ('speed' in card.card) {
      tooltip += `Speed: ${card.card.speed}\n`;
    }
    
    if (card.card.type === 'Asset') {
      tooltip += `Power/Durability: ${card.currentPower}/${card.currentDurability}\n`;
    } else if (card.card.type === 'Spell') {
      tooltip += `Flux: ${card.currentFlux}\n`;
    } else if (card.card.type === 'Plan') {
      tooltip += `Durability: ${card.currentDurability}\n`;
    }
    
    if ('keywords' in card.card && card.card.keywords.length > 0) {
      tooltip += `Keywords: ${card.card.keywords.join(', ')}\n`;
    }
    
    if ('text' in card.card) {
      tooltip += `\n${card.card.text}`;
    }
    
    if (card.tapped) {
      tooltip += '\n\n[TAPPED]';
    }
    
    return tooltip;
  }

  private renderCenterArea(): HTMLElement {
    const center = document.createElement('div');
    center.className = 'center-area';

    // Priority indicator
    const currentPlayer = this.gameState.getCurrentPlayer();
    const priorityEl = document.createElement('div');
    priorityEl.className = 'priority-indicator';
    priorityEl.textContent = `Priority: ${currentPlayer?.name || 'Unknown'}`;
    center.appendChild(priorityEl);

    // Stack
    center.appendChild(this.renderStack());

    // Action buttons
    center.appendChild(this.renderActionButtons());

    // Game log
    this.logElement.className = 'game-log';
    center.appendChild(this.logElement);

    return center;
  }

  private renderStack(): HTMLElement {
    const stackEl = document.createElement('div');
    stackEl.className = 'stack';
    
    if (this.gameState.stack.length === 0) {
      stackEl.innerHTML = '<div class="empty-zone">Stack Empty</div>';
      return stackEl;
    }

    // Render in reverse order (top of stack first)
    [...this.gameState.stack].reverse().forEach((entry, index) => {
      const cardEl = this.renderCard(entry.card, entry.controller);
      cardEl.classList.add('stack-card');
      stackEl.appendChild(cardEl);
    });

    return stackEl;
  }

  private renderActionButtons(): HTMLElement {
    const buttons = document.createElement('div');
    buttons.className = 'action-buttons';

    const currentPlayer = this.gameState.getCurrentPlayer();
    if (!currentPlayer) return buttons;

    const isMyTurn = currentPlayer.playerId === this.localPlayerId;

    // Play Card button
    const playBtn = document.createElement('button');
    playBtn.textContent = 'Play Card';
    playBtn.className = 'btn-play';
    playBtn.onclick = () => this.startPlayingCard();
    playBtn.disabled = !isMyTurn;
    buttons.appendChild(playBtn);

    // Attack button
    const attackBtn = document.createElement('button');
    attackBtn.textContent = 'Declare Attack';
    attackBtn.className = 'btn-attack';
    attackBtn.onclick = () => this.startDeclareAttack();
    attackBtn.disabled = !isMyTurn || !currentPlayer.hasAttackToken;
    buttons.appendChild(attackBtn);

    // Pass button
    const passBtn = document.createElement('button');
    passBtn.textContent = 'Pass Priority';
    passBtn.className = 'btn-pass';
    passBtn.onclick = () => this.passPriority();
    passBtn.disabled = !isMyTurn;
    buttons.appendChild(passBtn);

    // Show waiting message if not your turn
    if (!isMyTurn) {
      const waitingMsg = document.createElement('div');
      waitingMsg.className = 'waiting-message';
      waitingMsg.textContent = `Waiting for ${currentPlayer.name}...`;
      waitingMsg.style.cssText = 'color: #f39c12; font-style: italic; text-align: center; padding: 10px;';
      buttons.appendChild(waitingMsg);
    }

    return buttons;
  }

  private attachEventListeners(): void {
    // Card click handlers
    const cards = this.container.querySelectorAll('.card');
    cards.forEach(cardEl => {
      cardEl.addEventListener('click', (e) => {
        const instanceId = (cardEl as HTMLElement).dataset.instanceId;
        if (instanceId) {
          this.handleCardClick(instanceId);
        }
      });
    });
  }

  private handleCardClick(instanceId: string): void {
    const currentPlayer = this.gameState.getCurrentPlayer();
    if (!currentPlayer) return;

    // Only allow actions if it's the local player's turn
    if (currentPlayer.playerId !== this.localPlayerId) {
      return;
    }

    // Find the card
    let card: CardInstance | null = null;
    let location: 'hand' | 'battlefield' | 'plans' | 'stack' | null = null;

    card = currentPlayer.hand.get(instanceId);
    if (card) location = 'hand';
    
    if (!card) {
      card = currentPlayer.battlefield.get(instanceId);
      if (card) location = 'battlefield';
    }

    if (!card) {
      card = currentPlayer.planLayers.get(instanceId);
      if (card) location = 'plans';
    }

    if (!card) {
      // Check stack
      const stackEntry = this.gameState.stack.find(e => e.card.instanceId === instanceId);
      if (stackEntry) {
        card = stackEntry.card;
        location = 'stack';
      }
    }

    if (!card) return;

    // Handle based on UI mode
    switch (this.uiState.mode) {
      case 'idle':
        if (location === 'hand') {
          this.uiState.selectedCard = card;
          this.log(`Selected ${card.card.name}`);
          this.render();
        }
        break;

      case 'selecting_card':
        if (location === 'hand') {
          this.playCard(card);
        }
        break;

      case 'declaring_attackers':
        if (location === 'battlefield') {
          this.toggleAttacker(instanceId);
        }
        break;
    }
  }

  private startPlayingCard(): void {
    this.uiState.mode = 'selecting_card';
    this.log('Click a card in your hand to play it');
    this.render();
  }

  private playCard(card: CardInstance): void {
    const currentPlayer = this.gameState.getCurrentPlayer();
    if (!currentPlayer) return;

    const result = ActionManager.playCard(this.gameState, currentPlayer.playerId, card.instanceId);
    
    if (result.success) {
      this.log(`✓ Played ${card.card.name}`);
      this.triggerStateChange();
    } else {
      this.log(`✗ ${result.message}`);
    }

    this.uiState.mode = 'idle';
    this.uiState.selectedCard = null;
    this.render();
  }

  private startDeclareAttack(): void {
    this.uiState.mode = 'declaring_attackers';
    this.uiState.selectedAttackers.clear();
    this.log('Click assets to declare as attackers, then click "Confirm Attack"');
    
    // Add confirm button
    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = 'Confirm Attack';
    confirmBtn.className = 'btn-confirm';
    confirmBtn.onclick = () => this.confirmAttack();
    
    const centerArea = this.container.querySelector('.action-buttons');
    if (centerArea) {
      centerArea.appendChild(confirmBtn);
    }
    
    this.render();
  }

  private toggleAttacker(instanceId: string): void {
    if (this.uiState.selectedAttackers.has(instanceId)) {
      this.uiState.selectedAttackers.delete(instanceId);
      this.log(`Removed attacker`);
    } else {
      this.uiState.selectedAttackers.add(instanceId);
      this.log(`Added attacker`);
    }
    this.render();
  }

  private confirmAttack(): void {
    const currentPlayer = this.gameState.getCurrentPlayer();
    if (!currentPlayer) return;

    if (this.uiState.selectedAttackers.size === 0) {
      this.log('No attackers selected');
      this.uiState.mode = 'idle';
      this.render();
      return;
    }

    // For now, all attackers target the front plan
    const opponent = this.gameState.getOpponent(currentPlayer.playerId);
    if (!opponent) return;

    const frontPlan = opponent.planLayers.getFront();
    const targetId = frontPlan?.instanceId || 'player';

    const attackers = Array.from(this.uiState.selectedAttackers);
    const result = ActionManager.declareAttack(
      this.gameState,
      currentPlayer.playerId,
      attackers,
      [targetId]
    );

    if (result.success) {
      this.log(`✓ Attack declared with ${attackers.length} attacker(s)`);
      this.triggerStateChange();
    } else {
      this.log(`✗ ${result.message}`);
    }

    this.uiState.mode = 'idle';
    this.uiState.selectedAttackers.clear();
    this.render();
  }

  private passPriority(): void {
    const currentPlayer = this.gameState.getCurrentPlayer();
    if (!currentPlayer) return;

    const result = ActionManager.pass(this.gameState, currentPlayer.playerId);
    
    if (result.success) {
      this.log(`✓ ${currentPlayer.name} passed priority`);
      const newPlayer = this.gameState.getCurrentPlayer();
      if (newPlayer) {
        this.log(`→ Priority: ${newPlayer.name}`);
      }
      this.triggerStateChange();
    } else {
      this.log(`✗ ${result.message}`);
    }

    this.render();
  }

  public log(message: string): void {
    const p = document.createElement('p');
    p.textContent = message;
    this.logElement.appendChild(p);
    this.logElement.scrollTop = this.logElement.scrollHeight;
  }

  public getLogElement(): HTMLElement {
    return this.logElement;
  }
}
