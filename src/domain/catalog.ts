import { ALIASES } from './aliases.js';

// Sample catalogue for "Sri Lakshmi Provisions", a kirana store in Bengaluru.
// Prices are MRP in rupees, GST-inclusive (as printed on Indian packs).
// Aliases cover English, Hindi/Hinglish and Kannada (romanised and script) names.

export type Unit = 'pack' | 'kg' | 'dozen' | 'litre' | 'piece';

export interface Product {
  sku: string;
  name: string;
  brand?: string;
  size: string; // what one unit is, e.g. "5 kg bag"
  unit: Unit; // how quantity is counted
  loose?: boolean; // sold by weight, fractional quantity allowed
  price: number; // ₹ per unit, GST-inclusive
  gst: 0 | 5 | 18;
  stock: number; // units on hand
  aliases: string[];
}

export const STORE = {
  name: 'Sri Lakshmi Provisions',
  address: '14, 3rd Cross, Jayanagar 4th Block, Bengaluru 560011',
  gstin: '29ABCDE1234F1Z5',
  phone: '+91 98450 12345',
  upi: 'srilakshmiprovisions@okaxis',
};

export const CATALOG: Product[] = [
  // Staples
  { sku: 'ATTA-LOOSE-1', name: 'Chakki Fresh Atta (loose)', size: '1 kg', unit: 'kg', loose: true, price: 48, gst: 0, stock: 60, aliases: ['atta', 'aata', 'chakki atta', 'loose atta', 'wheat flour', 'gehun ka atta', 'godhi hittu', 'ಗೋಧಿ ಹಿಟ್ಟು', 'आटा', 'गेहूं का आटा'] },
  { sku: 'ATTA-AASH-5', name: 'Aashirvaad Whole Wheat Atta', brand: 'Aashirvaad', size: '5 kg bag', unit: 'pack', price: 285, gst: 5, stock: 24, aliases: ['atta', 'aata', 'wheat flour', 'gehun ka atta', 'godhi hittu', 'ಗೋಧಿ ಹಿಟ್ಟು', 'chapati atta', 'आटा'] },
  { sku: 'ATTA-AASH-10', name: 'Aashirvaad Whole Wheat Atta', brand: 'Aashirvaad', size: '10 kg bag', unit: 'pack', price: 545, gst: 5, stock: 9, aliases: ['atta', 'aata', 'wheat flour', 'godhi hittu', 'ಗೋಧಿ ಹಿಟ್ಟು', 'आटा'] },
  { sku: 'RICE-SONA-1', name: 'Sona Masoori Rice', size: '1 kg', unit: 'kg', loose: true, price: 68, gst: 0, stock: 180, aliases: ['rice', 'chawal', 'akki', 'ಅಕ್ಕಿ', 'sona masoori', 'sona masuri', 'चावल'] },
  { sku: 'RICE-BASM-1', name: 'India Gate Basmati Rice', brand: 'India Gate', size: '1 kg pack', unit: 'pack', price: 165, gst: 5, stock: 30, aliases: ['basmati', 'basmati rice', 'basmati chawal', 'biryani rice'] },
  { sku: 'DAL-TOOR-1', name: 'Toor Dal', size: '1 kg', unit: 'kg', loose: true, price: 162, gst: 0, stock: 60, aliases: ['toor dal', 'tur dal', 'arhar dal', 'togari bele', 'ತೊಗರಿ ಬೇಳೆ', 'dal', 'daal', 'तूर दाल'] },
  { sku: 'DAL-MOONG-1', name: 'Moong Dal', size: '1 kg', unit: 'kg', loose: true, price: 128, gst: 0, stock: 40, aliases: ['moong dal', 'mung dal', 'hesaru bele', 'ಹೆಸರು ಬೇಳೆ', 'मूंग दाल'] },
  { sku: 'DAL-CHANA-1', name: 'Chana Dal', size: '1 kg', unit: 'kg', loose: true, price: 96, gst: 0, stock: 45, aliases: ['chana dal', 'kadale bele', 'ಕಡಲೆ ಬೇಳೆ', 'चना दाल'] },
  { sku: 'SUGAR-1', name: 'Sugar', size: '1 kg', unit: 'kg', loose: true, price: 48, gst: 5, stock: 120, aliases: ['sugar', 'cheeni', 'chini', 'shakkar', 'sakkare', 'ಸಕ್ಕರೆ', 'चीनी'] },
  { sku: 'SALT-TATA-1', name: 'Tata Salt', brand: 'Tata', size: '1 kg pack', unit: 'pack', price: 28, gst: 0, stock: 70, aliases: ['salt', 'namak', 'uppu', 'ಉಪ್ಪು', 'tata salt', 'नमक'] },
  { sku: 'RAVA-1', name: 'Bombay Rava (Sooji)', size: '1 kg', unit: 'kg', loose: true, price: 56, gst: 0, stock: 35, aliases: ['rava', 'sooji', 'suji', 'semolina', 'upma rava', 'ರವೆ'] },
  { sku: 'JAGGERY-1', name: 'Jaggery', size: '1 kg', unit: 'kg', loose: true, price: 72, gst: 0, stock: 25, aliases: ['jaggery', 'gud', 'bella', 'ಬೆಲ್ಲ', 'गुड़'] },

  // Oils and ghee
  { sku: 'OIL-SUN-1', name: 'Fortune Sunflower Oil', brand: 'Fortune', size: '1 litre pouch', unit: 'pack', price: 165, gst: 5, stock: 48, aliases: ['oil', 'sunflower oil', 'refined oil', 'fortune oil', 'tel', 'enne', 'ಎಣ್ಣೆ', 'तेल'] },
  { sku: 'OIL-SUN-5', name: 'Fortune Sunflower Oil', brand: 'Fortune', size: '5 litre can', unit: 'pack', price: 795, gst: 5, stock: 8, aliases: ['oil can', 'sunflower oil', 'refined oil', '5 litre oil', 'enne', 'ಎಣ್ಣೆ'] },
  { sku: 'OIL-GN-1', name: 'Groundnut Oil', size: '1 litre pouch', unit: 'pack', price: 210, gst: 5, stock: 20, aliases: ['groundnut oil', 'peanut oil', 'kadlekai enne', 'ಕಡಲೆಕಾಯಿ ಎಣ್ಣೆ', 'mungfali tel'] },
  { sku: 'GHEE-NAND-500', name: 'Nandini Ghee', brand: 'Nandini', size: '500 ml', unit: 'pack', price: 340, gst: 5, stock: 18, aliases: ['ghee', 'tuppa', 'ತುಪ್ಪ', 'घी', 'nandini ghee'] },

  // Dairy and eggs
  { sku: 'MILK-NAND-500', name: 'Nandini Toned Milk', brand: 'Nandini', size: '500 ml packet', unit: 'pack', price: 26, gst: 0, stock: 90, aliases: ['milk', 'doodh', 'haalu', 'ಹಾಲು', 'दूध', 'nandini milk', 'milk packet'] },
  { sku: 'CURD-NAND-500', name: 'Nandini Curd', brand: 'Nandini', size: '500 g packet', unit: 'pack', price: 30, gst: 5, stock: 40, aliases: ['curd', 'dahi', 'mosaru', 'ಮೊಸರು', 'दही'] },
  { sku: 'PANEER-200', name: 'Nandini Paneer', brand: 'Nandini', size: '200 g', unit: 'pack', price: 95, gst: 0, stock: 15, aliases: ['paneer', 'cottage cheese', 'पनीर'] },
  { sku: 'BUTTER-AMUL-100', name: 'Amul Butter', brand: 'Amul', size: '100 g', unit: 'pack', price: 58, gst: 5, stock: 30, aliases: ['butter', 'makhan', 'benne', 'ಬೆಣ್ಣೆ', 'amul butter'] },
  { sku: 'EGG-12', name: 'Farm Eggs', size: '1 dozen (12)', unit: 'dozen', price: 84, gst: 0, stock: 25, aliases: ['eggs', 'egg', 'anda', 'ande', 'motte', 'ಮೊಟ್ಟೆ', 'अंडे'] },
  { sku: 'BREAD-MOD', name: 'Modern White Bread', brand: 'Modern', size: '400 g loaf', unit: 'pack', price: 45, gst: 0, stock: 20, aliases: ['bread', 'bread packet', 'pav', 'double roti', 'ಬ್ರೆಡ್'] },

  // Vegetables (loose)
  { sku: 'VEG-ONION', name: 'Onion', size: '1 kg', unit: 'kg', loose: true, price: 42, gst: 0, stock: 150, aliases: ['onion', 'pyaz', 'pyaaz', 'kanda', 'eerulli', 'ಈರುಳ್ಳಿ', 'प्याज'] },
  { sku: 'VEG-TOMATO', name: 'Tomato', size: '1 kg', unit: 'kg', loose: true, price: 38, gst: 0, stock: 80, aliases: ['tomato', 'tamatar', 'tomatoes', 'ಟೊಮೆಟೊ', 'टमाटर'] },
  { sku: 'VEG-POTATO', name: 'Potato', size: '1 kg', unit: 'kg', loose: true, price: 36, gst: 0, stock: 120, aliases: ['potato', 'aloo', 'alu', 'aalugadde', 'ಆಲೂಗಡ್ಡೆ', 'आलू'] },

  // Packaged food and beverages
  { sku: 'TEA-TATA-250', name: 'Tata Tea Premium', brand: 'Tata', size: '250 g', unit: 'pack', price: 135, gst: 5, stock: 26, aliases: ['tea', 'chai', 'chai patti', 'tea powder', 'tata tea', 'ಟೀ ಪುಡಿ', 'चाय पत्ती'] },
  { sku: 'COFFEE-BRU-200', name: 'Bru Instant Coffee', brand: 'Bru', size: '200 g jar', unit: 'pack', price: 330, gst: 5, stock: 12, aliases: ['coffee', 'bru', 'instant coffee', 'kaapi', 'ಕಾಫಿ'] },
  { sku: 'COFFEE-FILTER-500', name: 'Filter Coffee Powder', size: '500 g', unit: 'pack', price: 290, gst: 5, stock: 14, aliases: ['filter coffee', 'coffee powder', 'kaapi pudi', 'ಕಾಫಿ ಪುಡಿ'] },
  { sku: 'MAGGI-4', name: 'Maggi 2-Minute Noodles', brand: 'Maggi', size: '4-pack (280 g)', unit: 'pack', price: 56, gst: 5, stock: 40, aliases: ['maggi', 'noodles', 'maggie', 'मैगी'] },
  { sku: 'BISC-PARLEG', name: 'Parle-G Biscuits', brand: 'Parle', size: '250 g', unit: 'pack', price: 25, gst: 5, stock: 100, aliases: ['parle g', 'parle-g', 'biscuit', 'biscuits', 'ಬಿಸ್ಕತ್'] },
  { sku: 'BISC-GOOD', name: 'Good Day Cashew Cookies', brand: 'Britannia', size: '200 g', unit: 'pack', price: 40, gst: 5, stock: 50, aliases: ['good day', 'goodday', 'cookies'] },

  // Home and personal care
  { sku: 'DET-SURF-1', name: 'Surf Excel Easy Wash Detergent', brand: 'Surf Excel', size: '1 kg', unit: 'pack', price: 140, gst: 18, stock: 22, aliases: ['surf', 'surf excel', 'detergent', 'washing powder', 'sabun powder'] },
  { sku: 'SOAP-LIFE-4', name: 'Lifebuoy Soap', brand: 'Lifebuoy', size: '4 x 100 g', unit: 'pack', price: 150, gst: 5, stock: 20, aliases: ['soap', 'lifebuoy', 'sabun', 'bathing soap', 'ಸೋಪು'] },
  { sku: 'DISH-VIM-500', name: 'Vim Dishwash Bar', brand: 'Vim', size: '500 g', unit: 'pack', price: 45, gst: 18, stock: 35, aliases: ['vim', 'vim bar', 'dishwash', 'bartan sabun'] },
  { sku: 'TOOTH-COL-200', name: 'Colgate Strong Teeth Toothpaste', brand: 'Colgate', size: '200 g', unit: 'pack', price: 115, gst: 5, stock: 0, aliases: ['colgate', 'toothpaste', 'paste'] },
  { sku: 'TOOTH-CLOSE-150', name: 'Closeup Red Hot Gel Toothpaste', brand: 'Closeup', size: '150 g', unit: 'pack', price: 105, gst: 5, stock: 16, aliases: ['closeup', 'close up', 'toothpaste', 'gel paste'] },
];

// Add Telugu, Tamil, Malayalam, Marathi, Bengali, Gujarati, Punjabi and Odia names.
for (const p of CATALOG) {
  const extra = ALIASES[p.sku];
  if (extra) p.aliases.push(...Object.values(extra).flat().filter((a) => !p.aliases.includes(a)));
}

export const bySku = new Map(CATALOG.map((p) => [p.sku, p]));
