import { Product } from '../data/catalog';

function stemWord(word: string): string {
  const w = word.toLowerCase();
  if (w.length <= 2) return w;
  if (w === 'dresses') return 'dress';
  if (w === 'watches' || w === 'smartwatches') return w.slice(0, -2);
  if (w.endsWith('ies') && w.length > 4) return `${w.slice(0, -3)}y`;
  if (w.endsWith('es') && (w.endsWith('shes') || w.endsWith('ches') || w.endsWith('xes') || w.endsWith('zes') || w.endsWith('sses'))) {
    return w.slice(0, -2);
  }
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) {
    return w.slice(0, -1);
  }
  return w;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

// Synonym groups where a stemmed query token expands to related stemmed terms
// Deliberately keeps 'phone' separate from 'headphone' so searching "phones" never returns headphones.
const SYNONYM_MAP: Record<string, string[]> = {
  phone: ['phone', 'smartphone', 'mobile', 'iphone', 'cellphone', '5g', 'galaxy', 'pixel', 'oneplus'],
  mobile: ['mobile', 'smartphone', 'phone', 'iphone', '5g'],
  smartphone: ['smartphone', 'phone', 'mobile', 'iphone'],
  headphone: ['headphone', 'earphone', 'earbud', 'anc', 'audio'],
  laptop: ['laptop', 'macbook', 'notebook', 'ultrabook'],
  desktop: ['desktop', 'pc', 'computer', 'workstation', 'tower', 'monitor'],
  computer: ['computer', 'desktop', 'pc', 'laptop', 'macbook'],
  pc: ['pc', 'desktop', 'computer', 'tower'],
  dress: ['dress', 'gown', 'midi', 'maxi', 'anarkali', 'kurti', 'frock', 'kurta', 'sherwani', 'suit', 'blazer', 'sundress', 'cocktail', 'satin', 'chambray'],
  men: ['men', 'menswear', 'male'],
  menswear: ['men', 'menswear', 'kurta', 'sherwani', 'suit', 'blazer', 'shirt', 'polo', 'jacket'],
  suit: ['suit', 'blazer', 'formal', 'trouser', 'raymond', 'louis philippe'],
  blazer: ['blazer', 'suit', 'formal', 'jacket'],
  sherwani: ['sherwani', 'bandhgala', 'ethnic', 'wedding', 'kurta', 'manyavar', 'tasva'],
  kurta: ['kurta', 'kurti', 'pajama', 'nehru', 'anarkali', 'ethnic', 'manyavar', 'sojanya'],
  jacket: ['jacket', 'denim', 'nehru', 'modi', 'blazer', 'levis'],
  polo: ['polo', 'chinos', 'tshirt', 'casual'],
  chinos: ['chinos', 'trouser', 'pants', 'polo'],
  gown: ['gown', 'dress', 'anarkali', 'evening', 'party'],
  kurti: ['kurti', 'kurta', 'anarkali', 'ethnic', 'dress'],
  anarkali: ['anarkali', 'dress', 'ethnic', 'festive', 'gown'],
  denim: ['denim', 'chambray', 'indigo', 'dress', 'jacket'],
  clothe: ['dress', 'shirt', 'fashion', 'apparel', 'wear', 'clothing', 'suit', 'kurta'],
  clothing: ['dress', 'shirt', 'fashion', 'apparel', 'wear', 'suit', 'kurta'],
  outfit: ['dress', 'shirt', 'fashion', 'apparel', 'suit', 'kurta', 'polo', 'jacket'],
  shirt: ['shirt', 'menswear', 'top', 'oxford', 'formal'],
  shoe: ['shoe', 'sneaker', 'footwear', 'running', 'nike', 'asics'],
  bag: ['bag', 'backpack', 'handbag', 'tote', 'purse', 'rucksack'],
  handbag: ['handbag', 'tote', 'purse', 'bag', 'lavie', 'caprese'],
  purse: ['purse', 'handbag', 'tote', 'bag'],
  tote: ['tote', 'handbag', 'purse', 'bag'],
  backpack: ['backpack', 'bag'],
  camera: ['camera', 'mirrorless', 'dslr', 'vlog', 'photography', 'fujifilm', 'sony', 'lens'],
  dslr: ['dslr', 'camera', 'mirrorless', 'photography'],
  gaming: ['gaming', 'console', 'playstation', 'ps5', 'rog', 'rtx', 'controller'],
  console: ['console', 'playstation', 'ps5', 'gaming', 'controller'],
  playstation: ['playstation', 'ps5', 'console', 'gaming'],
  ps5: ['ps5', 'playstation', 'console', 'gaming'],
  tv: ['tv', 'television', 'qled', 'oled', 'uhd'],
  television: ['television', 'tv', 'qled', 'oled'],
  tablet: ['tablet', 'ipad', 'tab'],
  watch: ['watch', 'smartwatch', 'wearable'],
  speaker: ['speaker', 'alexa', 'echo'],
  chair: ['chair', 'furniture', 'ergonomic', 'seating'],
  furniture: ['furniture', 'chair', 'desk', 'office'],
  coffee: ['coffee', 'espresso', 'cappuccino', 'latte'],
  book: ['book', 'hardcover', 'novel', 'reading', 'atomic'],
  beauty: ['beauty', 'skincare', 'serum', 'moisturizer', 'cosmetic'],
  skincare: ['skincare', 'serum', 'moisturizer', 'beauty', 'cream'],
  kitchen: ['kitchen', 'fryer', 'mixer', 'grinder', 'coffee', 'appliance'],
  appliance: ['appliance', 'fryer', 'mixer', 'grinder', 'coffee', 'tv'],
};

function expandToken(token: string): string[] {
  const stemmed = stemWord(token);
  const group = SYNONYM_MAP[stemmed];
  if (group) {
    return Array.from(new Set([stemmed, ...group.map(stemWord)]));
  }
  return [stemmed];
}

function tokenMatchesWordList(queryVariants: string[], targetWords: string[]): boolean {
  for (const variant of queryVariants) {
    for (const rawWord of targetWords) {
      const targetStem = stemWord(rawWord);
      if (targetStem === variant || rawWord === variant) {
        return true;
      }
      // Allow prefix matching only for 3+ character tokens (never suffix matching like "head" + "phone")
      if (variant.length >= 3 && (targetStem.startsWith(variant) || rawWord.startsWith(variant))) {
        return true;
      }
    }
  }
  return false;
}

export function searchCatalogProducts(
  products: Product[],
  rawQuery: string,
  department = 'All'
): Product[] {
  const deptFiltered = products.filter((p) => {
    if (!department || department === 'All') return true;
    return p.category === department;
  });

  const cleanQuery = rawQuery.trim();
  if (!cleanQuery) {
    return deptFiltered;
  }

  const queryTokens = tokenize(cleanQuery);
  if (queryTokens.length === 0) {
    return deptFiltered;
  }

  const expandedGroups = queryTokens.map((tok) => expandToken(tok));

  const scored: { product: Product; score: number; matchedCount: number }[] = [];

  for (const p of deptFiltered) {
    const titleWords = tokenize(p.title);
    const brandWords = tokenize(p.brand);
    const categoryWords = tokenize(`${p.category} ${p.subCategory} ${p.breadcrumbs.join(' ')}`);
    const keywordWords = p.keywords.flatMap((kw) => tokenize(kw));

    let score = 0;
    let matchedCount = 0;

    for (const variants of expandedGroups) {
      let tokenScore = 0;

      if (tokenMatchesWordList(variants, categoryWords)) tokenScore += 18;
      if (tokenMatchesWordList(variants, keywordWords)) tokenScore += 15;
      if (tokenMatchesWordList(variants, titleWords)) tokenScore += 12;
      if (tokenMatchesWordList(variants, brandWords)) tokenScore += 14;

      if (tokenScore > 0) {
        matchedCount += 1;
        score += tokenScore;
      }
    }

    if (matchedCount > 0) {
      // Bonus when the primary stemmed token directly matches the product's subCategory or brand
      const primaryStem = stemWord(queryTokens[0]);
      if (categoryWords.some((w) => stemWord(w) === primaryStem)) score += 25;
      if (brandWords.some((w) => stemWord(w) === primaryStem)) score += 20;
      scored.push({ product: p, score, matchedCount });
    }
  }

  // Prefer products matching ALL tokens in multi-word searches (e.g. "gaming laptop", "floral dress")
  const fullMatches = scored.filter((item) => item.matchedCount === expandedGroups.length);
  const finalPool = fullMatches.length > 0 ? fullMatches : scored;

  finalPool.sort((a, b) => {
    if (b.matchedCount !== a.matchedCount) return b.matchedCount - a.matchedCount;
    if (b.score !== a.score) return b.score - a.score;
    return b.product.reviewCount - a.product.reviewCount;
  });

  return finalPool.map((item) => item.product);
}
