import { YugiohCardData } from './types';

export const INITIAL_CARDS: YugiohCardData[] = [
  {
    id: '14558127',
    name: 'Ash Blossom & Joyous Spring',
    type: 'Tuner Monster',
    desc: 'When a card or effect is activated that includes any of these effects (Quick Effect): You can discard this card; negate that effect.\n● Add a card from the Deck to the hand.\n● Special Summon from the Deck.\n● Send a card from the Deck to the GY.\nYou can only use this effect of "Ash Blossom & Joyous Spring" once per turn.',
    atk: 0,
    def: 1800,
    level: 3,
    race: 'Zombie',
    attribute: 'FIRE',
    imageUrl: 'https://images.ygoprodeck.com/images/cards/14558127.jpg',
    rarity: 'Ghost Rare'
  },
  {
    id: '46986414',
    name: 'Dark Magician',
    type: 'Normal Monster',
    desc: 'The ultimate wizard in terms of attack and defense.',
    atk: 2500,
    def: 2100,
    level: 7,
    race: 'Spellcaster',
    attribute: 'DARK',
    imageUrl: 'https://images.ygoprodeck.com/images/cards/46986414.jpg',
    rarity: 'Ultra Rare'
  },
  {
    id: '89631139',
    name: 'Blue-Eyes White Dragon',
    type: 'Normal Monster',
    desc: 'This legendary dragon is a powerful engine of destruction. Virtually invincible, very few have faced this awesome creature and lived to tell the tale.',
    atk: 3000,
    def: 2500,
    level: 8,
    race: 'Dragon',
    attribute: 'LIGHT',
    imageUrl: 'https://images.ygoprodeck.com/images/cards/89631139.jpg',
    rarity: 'Secret Rare'
  },
  {
    id: '10000000',
    name: 'Slifer the Sky Dragon',
    type: 'Effect Monster',
    desc: 'Requires 3 Tributes to Normal Summon (cannot be Normal Set). This card\'s Normal Summon cannot be negated. When Normal Summoned, cards and effects cannot be activated. Once per turn, during the End Phase, if this card was Special Summoned: Send it to the GY. Gains 1000 ATK/DEF for each card in your hand. If a monster(s) is Normal or Special Summoned to your opponent\'s field in Attack Position: That monster loses 2000 ATK, then if its ATK has been reduced to 0 as a result, destroy it.',
    atk: -1, 
    def: -1, 
    level: 10,
    race: 'Divine-Beast',
    attribute: 'DIVINE',
    imageUrl: 'https://images.ygoprodeck.com/images/cards/10000020.jpg',
    rarity: 'Secret Rare'
  }
];
