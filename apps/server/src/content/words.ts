import { randomInt } from 'node:crypto'

export const WORDS = [
  // animals 
  'penguin', 'elephant', 'giraffe', 'kangaroo', 'octopus', 'jellyfish',
  'butterfly', 'dolphin', 'monkey', 'spider', 'owl', 'camel', 'snail',
  'bat', 'lion', 'crocodile', 'frog', 'whale', 'bee', 'snake',

  // food 
  'pizza', 'avocado', 'banana', 'pancake', 'spaghetti', 'rice',
  'popcorn', 'watermelon', 'cookie', 'burger', 'carrot', 'pineapple',
  'cheese', 'donut', 'strawberry', 'tomato', 'lemon', 'apple',
  'sushi', 'coconut', 'lettuce', 'calamari', 'cake', 'soya', 'tofu',

  // everyday objects
  'umbrella', 'laptop', 'keyboard', 'ladder', 'necklace', 'scooter',
  'bicycle', 'compass', 'lantern', 'telescope', 'microscope', 'candle',
  'mirror', 'scissors', 'toothbrush', 'headphones', 'clock', 'broom',
  'guitar', 'hammer', 'glasses', 'wallet', 'pillow', 'knife', 'bulb',

  // places and nature 
  'volcano', 'waterfall', 'island', 'glacier', 'cactus', 'mushroom',
  'rainbow', 'lighthouse', 'pyramid', 'castle', 'bridge', 'desert',
  'beach', 'forest', 'cave', 'farm', 'jungle',

  // vehicles and things that move
  'helicopter', 'submarine', 'rocket', 'parachute', 'trampoline',
  'escalator', 'sailboat', 'tractor', 'train', 'balloon',
  'airplane', 'motorcycle', 'ambulance', 'skateboard', 'taxi',
  'tricycle',

  // fun and fantasy
  'dragon', 'unicorn', 'mermaid', 'wizard', 'white lady', 'skeleton',
  'campfire', 'fireworks', 'dinosaur', 'snowman', 'treasure', 'robot',
  'afterlife', 'pirate', 'vampire', 'witch', 'knight',
] as const

export function pickWords(used: Set<string>, count = 3): string[] {
  const fresh = WORDS.filter((w) => !used.has(w))
  const pool: readonly string[] = fresh.length >= count ? fresh : WORDS
  const picked: string[] = []
  while (picked.length < count) {
    const w = pool[randomInt(pool.length)]
    if (!picked.includes(w)) picked.push(w)
  }
  return picked
}

