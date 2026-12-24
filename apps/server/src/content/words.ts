import { randomInt } from 'node:crypto'
import { shuffle } from '../utils/random'

const EASY: readonly string[] = [
  'elephant', 'giraffe', 'kangaroo', 'butterfly', 'monkey', 'spider',
  'owl', 'snail', 'bat', 'lion', 'crocodile', 'frog', 'whale', 'bee',
  'snake', 'shark', 'panda', 'rabbit', 'crab', 'bear',
  'wolf', 'horse', 'cow', 'tiger', 'sheep', 'chicken', 'deer',

  'pizza', 'banana', 'pancake', 'popcorn', 'watermelon', 'burger', 'carrot',
  'pineapple', 'cheese', 'donut', 'tomato', 'apple', 'coconut', 'cake',
  'cupcake', 'ice cream', 'grapes', 'pumpkin', 'honey', 'chocolate', 'egg', 'bread',
  'cherry', 'soup', 'candy', 'potato', 'waffle',

  'umbrella', 'laptop', 'keyboard', 'ladder', 'bicycle', 'candle', 'mirror', 'scissors',
  'toothbrush', 'headphones', 'clock', 'broom', 'guitar', 'hammer', 'glasses', 'pillow',
  'phone', 'book', 'pencil', 'chair', 'kite',

  'rainbow', 'bridge', 'beach', 'forest', 'ocean', 'mountain',
  'helicopter', 'rocket', 'tractor', 'train', 'balloon', 'airplane', 'taxi', 'bus',

  'dragon', 'mermaid', 'wizard', 'dinosaur', 'robot', 'pirate', 'witch',
  'ghost', 'zombie', 'ninja', 'mummy', 'spaceship',

  'sofa', 'lamp', 'backpack', 'key', 'camera', 'doctor', 'chef', 'teacher', 'moon',

  'Ikea', 'Nike', 'Facebook', 'Lazada', 'Pepsi', 'Alfonso', 'Samsung',
  'Jollibee', 'Samgyupsal', 'CFMoto'
];

const MEDIUM: readonly string[] = [
  'octopus', 'jellyfish', 'camel', 'hedgehog', 'flamingo', 'squirrel',
  'peacock', 'koala', 'gorilla', 'parrot', 'eagle', 'seahorse',
  'moose', 'otter', 'beaver', 'raccoon',
  'lizard', 'scorpion', 'mosquito', 'pelican', 'lobster', 'starfish',

  'avocado', 'rice', 'sushi', 'lettuce', 'pretzel', 'broccoli', 'mango',
  'taco', 'noodles', 'lasagna', 'burrito', 'croissant',

  'necklace', 'scooter', 'compass', 'lantern', 'telescope', 'microscope',
  'wallet', 'radio', 'trophy', 'anchor',
  'wheelbarrow', 'microwave', 'satellite', 'drone',

  'island', 'cactus', 'mushroom', 'desert', 'jungle', 'canyon',

  'trampoline', 'sailboat', 'ambulance', 'hot air balloon',

  'treasure', 'vampire', 'knight', 'crystal ball', 'scarecrow',
  'angel', 'goblin', 'werewolf', 'phoenix',

  'toaster', 'refrigerator', 'curtain', 'fan', 'vacuum',
  'battery', 'magnet', 'thermometer', 'calculator', 'remote control',

  'magician', 'pilot', 'violin', 'trumpet', 'microphone',

  'comet', 'tornado', 'thunder', 'fog', 'galaxy',
  'museum', 'stadium', 'windmill', 'supermarket',

  'Yamaha', 'Bear Brand', 'Toblerone', 'Kawasaki', 'Xiaomi',
  'Colgate', 'Durex', 'Casio', 'Starbucks'
];

const HARD: readonly string[] = [
  'calamari', 'tofu', 'fondue', 'pomegranate', 'artichoke', 'cereal', 'butter',

  'platypus', 'armadillo', 'anteater', 'chameleon', 'narwhal', 'lemur',

  'kaleidoscope', 'periscope', 'stethoscope', 'gramophone', 'typewriter',
  'accordion', 'harmonica', 'saxophone', 'banjo', 'xylophone', 'tambourine',
  'chandelier', 'hammock', 'catapult', 'cannon', 'crossbow', 'chimney',

  'screwdriver', 'stapler', 'paperclip', 'padlock', 'bookmark', 'doorbell', 'zipper',

  'glacier', 'stalactite', 'geyser', 'avalanche', 'earthquake', 'tsunami',
  'quicksand', 'oasis', 'savanna', 'rainforest',
  'coral reef', 'escalator', 'theater', 'eclipse',

  'shadow', 'nightmare', 'goosebumps', 'fingerprint', 'belly button',
  'skull', 'beard', 'carnival', 'concert',

  'centaur', 'cyclops', 'sphinx', 'kraken', 'troll', 'ogre',

  'lawyer', 'judge', 'librarian', 'lifeguard', 'sailor', 'spy',
  'wrestling', 'javelin', 'gymnastics',

  'Disney', 'Netflix', 'Toyota', 'Ferrari', 'Nintendo'
];

const LEVELS = [EASY, MEDIUM, HARD]

export const WORDS: readonly string[] = [...EASY, ...MEDIUM, ...HARD]

export function pickWords(used: Set<string>, count = 3): string[] {
  const picked: string[] = []

  const take = (pool: readonly string[]) => {
    const open = pool.filter((w) => !picked.includes(w))
    if (open.length > 0) picked.push(open[randomInt(open.length)])
  }

  // One word per difficulty level, skipping words already used or offered
  for (const level of LEVELS) {
    if (picked.length >= count) break
    take(level.filter((w) => !used.has(w)))
  }
  // A level had nothing fresh: fill from any fresh word, then from anything
  while (picked.length < count) {
    const before = picked.length
    take(WORDS.filter((w) => !used.has(w)))
    if (picked.length === before) take(WORDS)
  }
  return shuffle(picked)
}