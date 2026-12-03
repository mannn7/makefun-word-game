// words.js — the word list and the ladder finder.
// One job: know which 3-letter words are real, and find a chain of words
// where each step changes exactly one letter (a word ladder).

// Curated list of common 3-letter English words. Small enough to ship, big
// enough that the word graph is richly connected: every ladder the game
// offers is built from these words only, so a "real word" ruling in the
// game always matches this list.
export const WORD_LIST = [
  'ace', 'act', 'add', 'age', 'ago', 'aid', 'aim', 'air', 'ale', 'all',
  'and', 'ant', 'ape', 'apt', 'arc', 'are', 'arm', 'art', 'ash', 'ask',
  'ate', 'awe', 'awl', 'axe',
  'bad', 'bag', 'ban', 'bar', 'bat', 'bay', 'bed', 'bee', 'beg', 'bet',
  'bid', 'big', 'bin', 'bit', 'bog', 'bow', 'box', 'boy', 'bud', 'bug',
  'bun', 'bus', 'but', 'buy',
  'cab', 'can', 'cap', 'car', 'cat', 'cod', 'cog', 'con', 'cop', 'cot',
  'cow', 'coy', 'cry', 'cub', 'cup', 'cut',
  'dad', 'dam', 'day', 'den', 'dew', 'did', 'die', 'dig', 'dim', 'din',
  'dip', 'dog', 'dot', 'dry', 'dub', 'due', 'dug',
  'ear', 'eat', 'eel', 'egg', 'ego', 'elf', 'elk', 'elm', 'end', 'era',
  'eve', 'eye',
  'fan', 'far', 'fat', 'fee', 'few', 'fig', 'fin', 'fir', 'fit', 'fix',
  'flu', 'fly', 'fog', 'for', 'fox', 'fun', 'fur',
  'gap', 'gas', 'gem', 'get', 'gig', 'gin', 'got', 'gum', 'gun', 'gut',
  'guy',
  'had', 'ham', 'has', 'hat', 'hay', 'hen', 'her', 'hey', 'hid', 'him',
  'hip', 'his', 'hit', 'hog', 'hop', 'hot', 'how', 'hub', 'hue', 'hut',
  'ice', 'ill', 'ink', 'inn', 'ion',
  'jam', 'jar', 'jaw', 'jet', 'job', 'jog', 'joy', 'jug', 'jut',
  'ken', 'key', 'kid', 'kin', 'kit',
  'lab', 'lad', 'lag', 'lap', 'law', 'lay', 'led', 'leg', 'let', 'lid',
  'lie', 'lip', 'lit', 'log', 'lot', 'low',
  'mad', 'man', 'map', 'mat', 'may', 'men', 'met', 'mix', 'mob', 'mom',
  'mop', 'mud', 'mug',
  'nap', 'net', 'new', 'nil', 'nod', 'nor', 'not', 'now', 'nut',
  'oak', 'oat', 'odd', 'off', 'oil', 'old', 'one', 'opt', 'orb', 'ore',
  'our', 'out', 'owl', 'own',
  'pad', 'pal', 'pan', 'pat', 'paw', 'pay', 'pea', 'pen', 'per', 'pet',
  'pie', 'pig', 'pin', 'pit', 'ply', 'pod', 'pop', 'pot', 'pro', 'pry',
  'pub', 'pun', 'pup', 'put',
  'rag', 'ram', 'ran', 'rat', 'raw', 'ray', 'red', 'rib', 'rid', 'rig',
  'rim', 'rip', 'rob', 'rod', 'rot', 'row', 'rub', 'rug', 'rum', 'run',
  'rut',
  'sad', 'sag', 'sap', 'sat', 'saw', 'say', 'sea', 'see', 'set', 'sew',
  'she', 'shy', 'sin', 'sip', 'sir', 'sit', 'six', 'ski', 'sky', 'sly',
  'sob', 'sod', 'son', 'sot', 'soy', 'spa', 'spy', 'sty', 'sub', 'sue',
  'sum', 'sun',
  'tab', 'tag', 'tan', 'tap', 'tar', 'tea', 'ten', 'the', 'tie', 'tin',
  'tip', 'toe', 'ton', 'top', 'tot', 'tow', 'toy', 'try', 'tub', 'tug',
  'two',
  'use',
  'van', 'vat', 'vet', 'via', 'vow',
  'wag', 'war', 'was', 'wax', 'way', 'web', 'wed', 'wet', 'who', 'why',
  'wig', 'win', 'wit', 'wok', 'won', 'wow',
  'yak', 'yam', 'yap', 'yaw', 'yes', 'yet', 'you',
  'zap', 'zip', 'zoo',
];

export const WORDS = new Set(WORD_LIST);

/** How many letters differ between two same-length words. */
export function hamming(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  return n;
}

/** Is this a real word in the game's dictionary? */
export function isWord(w) {
  return typeof w === 'string' && w.length === 3 && WORDS.has(w.toLowerCase());
}

/** All dictionary words exactly one letter away from `word`, sorted. */
export function neighbours(word) {
  const out = [];
  for (const w of WORD_LIST) {
    if (hamming(w, word) === 1) out.push(w);
  }
  return out;
}

// Deterministic seeded random (mulberry32) so a seed always builds the
// same tower — screenshots and replays are reproducible.
export function seededRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Find a word ladder with exactly `steps` edges (steps + 1 words), so the
 * tower has steps + 1 rungs. Breadth-first search from a seeded start word,
 * then pick a target at exactly the wanted distance. Returns the full
 * chain (start ... target) or null when no chain of that length exists.
 */
export function findLadder(steps, seed) {
  const rand = seededRandom(seed);
  for (let attempt = 0; attempt < 200; attempt++) {
    const start = WORD_LIST[Math.floor(rand() * WORD_LIST.length)];
    // BFS from start, remembering each word's parent.
    const parent = new Map([[start, null]]);
    const queue = [start];
    let found = null;
    while (queue.length > 0) {
      const cur = queue.shift();
      // Distance of cur from start.
      let d = 0;
      let p = cur;
      while (parent.get(p) !== null) {
        d++;
        p = parent.get(p);
      }
      if (d === steps) {
        found = cur;
        break;
      }
      if (d > steps) continue;
      for (const nb of neighbours(cur)) {
        if (!parent.has(nb)) {
          parent.set(nb, cur);
          queue.push(nb);
        }
      }
    }
    if (found === null) continue;
    // Rebuild the chain from target back to start.
    const chain = [];
    let node = found;
    while (node !== null) {
      chain.unshift(node);
      node = parent.get(node);
    }
    if (chain.length === steps + 1) return chain;
  }
  return null;
}

/** The showcase ladder used by the how-to panel and the screenshots. */
export const SHOWCASE_CHAIN = ['cat', 'cot', 'dot', 'dog', 'dig', 'dim', 'him'];
