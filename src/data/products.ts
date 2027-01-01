import bottleImage from '../assets/products/tyeso-bottle.png';
import originalBottleImage from '../assets/products/tyeso-600-original.png';
import blueImage from '../assets/products/tyeso-blue.webp';
import pastelImage from '../assets/products/tyeso-pastel.webp';
import sunshineImage from '../assets/products/tyeso-sunshine.webp';
import type {
  Product,
  ProductCategory,
  ProductVerification,
} from '../types/product';

/**
 * Illustrative catalogue data for the BottleWise MVP.
 *
 * Prices, capacities, materials and performance scores have NOT been
 * independently verified against manufacturer or retailer sources. Every
 * performance score is a 0–10 illustrative estimate; `null` means no estimate
 * is provided. Replace these entries with verified data when it is available.
 * Product images are reused from the existing BottleWise / TYESO asset set.
 */
export const PRODUCT_DATA_NOTICE =
  'Demo product information for academic project purposes. Illustrative starter data — prices, specifications and performance scores are unverified estimates. Confirm details with the seller before buying.';

export const PRODUCT_VERIFICATION: ProductVerification = {
  price: 'illustrative',
  specs: 'illustrative',
  performance: 'illustrative',
};

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  everyday: 'Everyday',
  travel: 'Travel',
  sport: 'Sport',
  lifestyle: 'Lifestyle',
};

export const products: Product[] = [
  {
    id: 'tyeso-600',
    brand: 'TYESO',
    name: 'TYESO Stainless Steel Insulated Bottle',
    shortName: 'TYESO 600 ml',
    tagline: 'Clean everyday carry · 600 ml',
    description:
      'A practical everyday insulated bottle with a clean TYESO silhouette and flip lid. A balanced starting point for daily routines, study sessions and desk-to-campus days.',
    category: 'everyday',
    designCategory: 'classic',
    priceValue: 30,
    priceLabel: 'Around RM30',
    budgetBand: '20-30',
    image: bottleImage,
    imageAlt: 'Light blue TYESO bottle with a flip lid on a transparent background',
    gallery: [
      {
        src: bottleImage,
        alt: 'Light blue TYESO bottle with a flip lid on a transparent background',
      },
      {
        src: originalBottleImage,
        alt: 'Light blue TYESO bottle photographed against a white background',
      },
    ],
    theme: 'sky',
    capacityMl: 600,
    specs: {
      capacity: '600 ml (illustrative)',
      material: 'Stainless steel (unverified)',
      insulation: 'Vacuum insulated (illustrative)',
      lid: 'Flip lid (unverified)',
      weight: 'Light (illustrative)',
      bestFor: 'Everyday carry, study and office',
    },
    priorities: {
      heat: {
        score: 8,
        summary:
          'Illustrative profile: positioned for warm drinks through classes, work and commutes.',
      },
      cold: {
        score: 7,
        summary:
          'Illustrative profile: suitable for cool water on everyday outings.',
      },
      leak: {
        score: 8,
        summary:
          'Illustrative profile: flip-lid format presented as a sealed everyday carry.',
      },
      capacity: {
        score: 6,
        summary: '600 ml illustrative capacity — an easy everyday size.',
      },
      material: {
        score: 8,
        summary: 'Listed as stainless steel in the starter dataset (unverified).',
      },
      appearance: {
        score: 8,
        summary: 'Clean light-blue TYESO silhouette with a flip lid.',
      },
      durability: {
        score: 8,
        summary: 'Illustrative durability estimate for a daily-carry bottle.',
      },
    },
    usageScores: {
      daily: 9,
      sports: 6,
      temperature: 8,
      work: 9,
      outdoor: 6,
    },
    designScores: {
      classic: 10,
      sport: 4,
      pastel: 5,
      modern: 4,
    },
    pros: [
      'Balanced 600 ml everyday size (illustrative)',
      'Clean TYESO silhouette with a practical flip lid',
      'Strong fit for study, office and daily routines',
    ],
    cons: [
      'Smaller capacity than the 750 ml options',
      'Not positioned as a dedicated sport or travel bottle',
      'Performance scores are illustrative and unverified',
    ],
    badge: 'Everyday pick',
    verification: PRODUCT_VERIFICATION,
  },
  {
    id: 'tyeso-750',
    brand: 'TYESO',
    name: 'TYESO 750 ml Insulated Bottle',
    shortName: 'TYESO 750 ml',
    tagline: 'Long trips · 750 ml',
    description:
      'A larger-capacity TYESO option for longer days, commutes and trips where one bottle needs to keep going longer between refills.',
    category: 'travel',
    designCategory: 'modern',
    priceValue: 35,
    priceLabel: 'Around RM35',
    budgetBand: '30-50',
    image: blueImage,
    imageAlt: 'Tall blue TYESO insulated bottle standing against a blue backdrop',
    gallery: [
      {
        src: blueImage,
        alt: 'Tall blue TYESO insulated bottle standing against a blue backdrop',
      },
    ],
    theme: 'blue',
    capacityMl: 750,
    specs: {
      capacity: '750 ml (illustrative)',
      material: 'Stainless steel (unverified)',
      insulation: 'Vacuum insulated (illustrative)',
      lid: 'Screw lid (unverified)',
      weight: 'Slightly heavier (illustrative)',
      bestFor: 'Long trips, full days and outdoor plans',
    },
    priorities: {
      heat: {
        score: 8,
        summary:
          'Illustrative profile: larger body positioned for temperature retention on long days.',
      },
      cold: {
        score: 9,
        summary:
          'Illustrative profile: strong cool-drink fit for long outings.',
      },
      leak: {
        score: 7,
        summary:
          'Illustrative profile: screw-lid format; sealing is not independently tested.',
      },
      capacity: {
        score: 10,
        summary: '750 ml illustrative capacity — largest in the starter catalogue.',
      },
      material: {
        score: 8,
        summary: 'Listed as stainless steel in the starter dataset (unverified).',
      },
      appearance: {
        score: 6,
        summary:
          'Bold blue travel finish; less understated than the classic option.',
      },
      durability: {
        score: 9,
        summary: 'Illustrative durability estimate for a travel-oriented bottle.',
      },
    },
    usageScores: {
      daily: 8,
      sports: 8,
      temperature: 8,
      work: 6,
      outdoor: 10,
    },
    designScores: {
      classic: 6,
      sport: 7,
      pastel: 3,
      modern: 10,
    },
    pros: [
      'Largest illustrative capacity in the starter catalogue',
      'Strong fit for outdoor days, trips and long commutes',
      'Good cool-drink positioning in the illustrative scores',
    ],
    cons: [
      'Slightly heavier and taller than the 600 ml options',
      'Starter data places it above the RM20–RM30 band',
      'Leak-proof performance is not independently verified',
    ],
    badge: 'Largest capacity',
    verification: PRODUCT_VERIFICATION,
  },
  {
    id: 'tyeso-sport',
    brand: 'TYESO',
    name: 'TYESO Sport Lid Insulated Bottle',
    shortName: 'TYESO Sport Lid',
    tagline: 'Sports · Active days',
    description:
      'A sport-leaning TYESO option for active days, gym sessions and outdoor plans, with a bright colourway and a lid designed around quick access and carrying.',
    category: 'sport',
    designCategory: 'sport',
    priceValue: 32,
    priceLabel: 'Around RM32',
    budgetBand: '30-50',
    image: sunshineImage,
    imageAlt: 'Yellow and peach TYESO bottle with a bright yellow sport lid',
    gallery: [
      {
        src: sunshineImage,
        alt: 'Yellow and peach TYESO bottle with a bright yellow sport lid',
      },
    ],
    theme: 'sunshine',
    capacityMl: 750,
    specs: {
      capacity: '750 ml (illustrative)',
      material: 'Stainless steel (unverified)',
      insulation: 'Vacuum insulated (illustrative)',
      lid: 'Sport lid with carry loop (illustrative)',
      weight: 'Light-to-medium (illustrative)',
      bestFor: 'Sports, gym sessions and outdoor activities',
    },
    priorities: {
      heat: {
        score: 7,
        summary:
          'Illustrative profile: moderate warm-drink suitability for active days.',
      },
      cold: {
        score: 8,
        summary:
          'Illustrative profile: good cool-drink fit for workouts and outdoor plans.',
      },
      leak: {
        score: 9,
        summary:
          'Illustrative profile: sport-lid format positioned for bags and gym commutes.',
      },
      capacity: {
        score: 8,
        summary: '750 ml illustrative capacity — generous for activity days.',
      },
      material: {
        score: 7,
        summary: 'Listed as stainless steel in the starter dataset (unverified).',
      },
      appearance: {
        score: 7,
        summary:
          'Bright yellow-peach colourway with sport-lid styling.',
      },
      durability: {
        score: 10,
        summary:
          'Illustrative durability estimate; described as the sport-oriented pick.',
      },
    },
    usageScores: {
      daily: 7,
      sports: 10,
      temperature: 7,
      work: 5,
      outdoor: 9,
    },
    designScores: {
      classic: 4,
      sport: 10,
      pastel: 5,
      modern: 7,
    },
    pros: [
      'Top illustrative fit for sports and gym sessions',
      'Generous 750 ml capacity with a sport-lid format',
      'Strong durability estimate in the starter dataset',
    ],
    cons: [
      'Less suited to formal office settings',
      'Warm-drink performance is a moderate illustrative estimate',
      'Specifications are unverified',
    ],
    badge: 'Sport pick',
    verification: PRODUCT_VERIFICATION,
  },
  {
    id: 'tyeso-pastel',
    brand: 'TYESO',
    name: 'TYESO Pastel Insulated Bottle',
    shortName: 'TYESO Pastel',
    tagline: 'Style-first · 600 ml',
    description:
      'A softer pastel TYESO look for people who want their everyday bottle to feel a little more personal while keeping a compact, simple bottle format.',
    category: 'lifestyle',
    designCategory: 'pastel',
    priceValue: 34,
    priceLabel: 'Around RM34',
    budgetBand: '30-50',
    image: pastelImage,
    imageAlt: 'Pastel pink and iridescent TYESO bottle against a soft pink backdrop',
    gallery: [
      {
        src: pastelImage,
        alt: 'Pastel pink and iridescent TYESO bottle against a soft pink backdrop',
      },
    ],
    theme: 'pastel',
    capacityMl: 600,
    specs: {
      capacity: '600 ml (illustrative)',
      material: 'Stainless steel (unverified)',
      insulation: 'Vacuum insulated (illustrative)',
      lid: 'Screw lid (unverified)',
      weight: 'Light (illustrative)',
      bestFor: 'Style-led everyday use, study and desk days',
    },
    priorities: {
      heat: {
        score: 7,
        summary:
          'Illustrative profile: moderate warm-drink suitability for desk days.',
      },
      cold: {
        score: 6,
        summary:
          'Illustrative profile: everyday cool-drink use; not positioned as a long-hold option.',
      },
      leak: {
        score: 7,
        summary:
          'Illustrative profile: screw-lid format; sealing is not independently tested.',
      },
      capacity: {
        score: 5,
        summary: '600 ml illustrative capacity — compact everyday volume.',
      },
      material: {
        score: 9,
        summary:
          'Illustrative material-quality estimate; listed as stainless steel (unverified).',
      },
      appearance: {
        score: 10,
        summary:
          'Soft pastel finish — the most style-led option in the starter catalogue.',
      },
      durability: {
        score: null,
        summary:
          'Durability is not provided in the illustrative starter profile for this finish.',
      },
    },
    usageScores: {
      daily: 9,
      sports: 5,
      temperature: 7,
      work: 8,
      outdoor: 5,
    },
    designScores: {
      classic: 6,
      sport: 3,
      pastel: 10,
      modern: 3,
    },
    pros: [
      'Most distinctive style-led finish in the starter catalogue',
      'Compact 600 ml format suited to daily and desk use',
      'High illustrative material-quality estimate',
    ],
    cons: [
      'Durability information is not provided in the illustrative data',
      'Lower sport and outdoor suitability than the 750 ml options',
      'Price and specifications are unverified',
    ],
    badge: 'Style pick',
    verification: PRODUCT_VERIFICATION,
  },
];

export function getProductById(id: string | undefined): Product | undefined {
  return products.find((product) => product.id === id);
}
