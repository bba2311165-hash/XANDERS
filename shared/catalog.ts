import type { DeliveryArea, MenuCategory, MenuItem } from './types.ts';

export const DISCOUNT_THRESHOLD_RS = 1500;
export const DISCOUNT_RATE = 0.1;

export const HERO_IMAGE_PATH = '/src/assets/images/hero_xanders_table_1797609134693.jpg';

export const MENU_CATEGORIES: readonly MenuCategory[] = [
  'Starters & Salads',
  'Handmade Pasta',
  'Wood-Fired Pizza',
  'Mains & Grills',
  'Desserts & Coffee',
];

export const DELIVERY_AREAS: readonly DeliveryArea[] = [
  { name: 'Clifton (Blocks 1–9)', fee: 200, eta: '30–40 min' },
  { name: 'Bath Island & Boat Basin', fee: 180, eta: '25–35 min' },
  { name: 'Zamzama Commercial', fee: 200, eta: '30–40 min' },
  { name: 'DHA (Phases 1–8)', fee: 220, eta: '35–45 min' },
  { name: 'PECHS & Bahadurabad', fee: 250, eta: '40–50 min' },
  { name: 'KDA Scheme 1 & Karsaz', fee: 280, eta: '45–55 min' },
  { name: 'Gulshan-e-Iqbal', fee: 320, eta: '50–65 min' },
  { name: 'North Nazimabad', fee: 350, eta: '55–70 min' },
];

export const MENU_ITEMS: readonly MenuItem[] = [
  {
    id: 'truffle-mushroom-tagliatelle',
    name: 'Truffle Mushroom Tagliatelle',
    category: 'Handmade Pasta',
    description:
      'House-rolled ribbon pasta tossed with sautéed wild cremini mushrooms, roasted garlic cream, aged Parmigiano-Reggiano, and fresh thyme.',
    price: 2150,
    image: '/src/assets/images/dish_truffle_pasta_1797609135185.jpg',
    featured: true,
    dietary: 'Vegetarian',
    prepTime: '20 min',
  },
  {
    id: 'wood-fired-margherita',
    name: 'Wood-Fired Margherita',
    category: 'Wood-Fired Pizza',
    description:
      'Slow-fermented 48-hour sourdough crust blistered in our stone oven with San Marzano tomato sauce, fresh buffalo mozzarella, and basil.',
    price: 1750,
    image: '/src/assets/images/dish_sourdough_pizza_1797609135304.jpg',
    featured: true,
    dietary: 'Vegetarian',
    prepTime: '18 min',
  },
  {
    id: 'prime-ribeye-steak',
    name: 'Prime Herb-Butter Ribeye',
    category: 'Mains & Grills',
    description:
      'Char-grilled 280g prime ribeye finished with garlic rosemary compound butter, crisp roasted baby potatoes, and charred broccolini.',
    price: 3850,
    image: '/src/assets/images/dish_ribeye_steak_1797609135991.jpg',
    featured: true,
    prepTime: '28 min',
  },
  {
    id: 'herb-chicken-harvest-bowl',
    name: 'Herb Chicken Harvest Bowl',
    category: 'Starters & Salads',
    description:
      'Roasted free-range chicken breast over tri-color quinoa, ripe avocado, blistered cherry tomatoes, toasted almonds, arugula, and lemon tahini dressing.',
    price: 1650,
    image: '/src/assets/images/dish_chicken_salad_1797609135602.jpg',
    featured: true,
    prepTime: '15 min',
  },
  {
    id: 'salted-caramel-chocolate-tart',
    name: 'Salted Caramel Chocolate Tart',
    category: 'Desserts & Coffee',
    description:
      'Bittersweet 70% dark chocolate ganache layered over slow-cooked salted caramel in a crisp cocoa shortcrust, finished with flaky sea salt.',
    price: 950,
    image: '/src/assets/images/dish_chocolate_tart_1797609135690.jpg',
    featured: true,
    dietary: 'Vegetarian',
    prepTime: '10 min',
  },
  {
    id: 'roasted-garlic-hummus-board',
    name: 'Whipped Hummus & Warm Pita',
    category: 'Starters & Salads',
    description:
      'Silky chickpea hummus drizzled with cold-pressed olive oil, toasted pine nuts, and za’atar alongside wood-fired sourdough pita.',
    price: 1150,
    dietary: 'Vegan',
    prepTime: '12 min',
  },
  {
    id: 'burrata-heirloom-tomato',
    name: 'Burrata & Heirloom Tomato',
    category: 'Starters & Salads',
    description:
      'Creamy artisanal burrata served with marinated heirloom tomatoes, aged balsamic reduction, flaky salt, and crisp sourdough crostini.',
    price: 1500,
    dietary: 'Vegetarian',
    prepTime: '10 min',
  },
  {
    id: 'roasted-red-pepper-penne',
    name: 'Smoky Pepper & Chicken Penne',
    category: 'Handmade Pasta',
    description:
      'Al dente bronze-cut penne in a charred red pepper and tomato cream sauce with grilled chicken, spinach, and cracked black pepper.',
    price: 1850,
    prepTime: '20 min',
  },
  {
    id: 'spicy-prawn-linguine',
    name: 'Garlic Chilli Prawn Linguine',
    category: 'Handmade Pasta',
    description:
      'Arabian Sea tiger prawns seared with garlic confit, Kashmiri chilli flakes, lemon zest, parsley, and extra-virgin olive oil.',
    price: 2450,
    prepTime: '22 min',
  },
  {
    id: 'smoked-turkey-truffle-pizza',
    name: 'Roast Mushroom & Thyme Pizza',
    category: 'Wood-Fired Pizza',
    description:
      'White-base sourdough pizza topped with caramelized shallots, wild mushrooms, smoked provolone, thyme oil, and fresh rocket.',
    price: 2050,
    dietary: 'Vegetarian',
    prepTime: '18 min',
  },
  {
    id: 'pepperoni-hot-honey-pizza',
    name: 'Beef Pepperoni & Hot Honey',
    category: 'Wood-Fired Pizza',
    description:
      'Crisp artisanal beef pepperoni, aged mozzarella, house tomato sauce, oregano, and a light drizzle of chilli-infused honey.',
    price: 2250,
    prepTime: '18 min',
  },
  {
    id: 'grilled-halloumi-flatbread',
    name: 'Grilled Halloumi Flatbread',
    category: 'Wood-Fired Pizza',
    description:
      'Warm folded sourdough flatbread with charred Cypriot halloumi, roasted zucchini, sun-dried tomatoes, and pesto.',
    price: 1500,
    dietary: 'Vegetarian',
    prepTime: '15 min',
  },
  {
    id: 'pan-seared-red-snapper',
    name: 'Pan-Seared Red Snapper',
    category: 'Mains & Grills',
    description:
      'Local crispy-skin red snapper over whipped olive-oil mash, sautéed green beans, and lemon caper beurre blanc.',
    price: 2950,
    prepTime: '25 min',
  },
  {
    id: 'tarragon-stuffed-chicken',
    name: 'Tarragon Roast Chicken',
    category: 'Mains & Grills',
    description:
      'Free-range chicken supreme with creamy tarragon jus, garlic butter green beans, and herbed roasted potato wedges.',
    price: 2250,
    prepTime: '24 min',
  },
  {
    id: 'classic-xanders-club',
    name: 'Xanders Toasted Club',
    category: 'Mains & Grills',
    description:
      'Triple-deck country white toast layered with grilled chicken, crisp beef bacon, fried egg, cheddar, and herb aioli with hand-cut fries.',
    price: 1450,
    prepTime: '16 min',
  },
  {
    id: 'san-sebastian-cheesecake',
    name: 'San Sebastian Cheesecake',
    category: 'Desserts & Coffee',
    description:
      'Caramelized Basque burnt cheesecake with a custard-soft center, served with warm Belgian dark chocolate pour-over.',
    price: 1250,
    dietary: 'Vegetarian',
    prepTime: '8 min',
  },
  {
    id: 'pistachio-tiramisu',
    name: 'Classic Espresso Tiramisu',
    category: 'Desserts & Coffee',
    description:
      'Savoiardi biscuits steeped in single-origin espresso with airy mascarpone cream and Dutch-processed cocoa dusting.',
    price: 1100,
    dietary: 'Vegetarian',
    prepTime: '8 min',
  },
  {
    id: 'iced-spanish-latte',
    name: 'Iced Spanish Latte',
    category: 'Desserts & Coffee',
    description:
      'Double ristretto shot pulled over chilled silky milk and lightly sweetened condensed cream.',
    price: 780,
    dietary: 'Vegetarian',
    prepTime: '5 min',
  },
  {
    id: 'mint-cucumber-cooler',
    name: 'Fresh Mint & Lime Cooler',
    category: 'Desserts & Coffee',
    description:
      'Cold-pressed garden mint, fresh Pakistani lime juice, raw cane syrup, and sparkling water over crushed ice.',
    price: 590,
    dietary: 'Vegan',
    prepTime: '5 min',
  },
];

export const MENU_ITEM_MAP = new Map<string, MenuItem>(
  MENU_ITEMS.map((item) => [item.id, item]),
);

export const DELIVERY_AREA_MAP = new Map<string, DeliveryArea>(
  DELIVERY_AREAS.map((area) => [area.name, area]),
);
