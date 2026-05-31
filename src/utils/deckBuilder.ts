/**
 * Deck building utilities
 */

import { CardInstance } from '../models/CardInstance';
import { PlayerState } from '../models/PlayerState';
import { AnyCard } from '../models/types';
import { SAMPLE_CARDS } from '../data/sampleCards';

/**
 * Build a deck from a deck list
 * Deck list format: { card_id: count }
 */
export function buildDeck(deckList: Record<string, number>): CardInstance[] {
  const deck: CardInstance[] = [];
  
  for (const [cardId, count] of Object.entries(deckList)) {
    const card = SAMPLE_CARDS[cardId as keyof typeof SAMPLE_CARDS];
    if (!card) {
      console.warn(`Card not found: ${cardId}`);
      continue;
    }
    
    for (let i = 0; i < count; i++) {
      deck.push(new CardInstance(card));
    }
  }
  
  return deck;
}

/**
 * Initialize a player's deck and starting hand
 */
export function initializePlayerDeck(player: PlayerState, deckList: Record<string, number>): void {
  const deck = buildDeck(deckList);
  
  // Shuffle the deck
  shuffleArray(deck);
  
  // Add all cards to deck zone
  for (const card of deck) {
    player.deck.add(card);
  }
  
  // Draw starting hand (5 cards)
  player.drawCards(5);
}

/**
 * Fisher-Yates shuffle algorithm
 */
function shuffleArray<T>(array: T[]): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}
