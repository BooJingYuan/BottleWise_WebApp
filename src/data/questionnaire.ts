import bottleImage from '../assets/products/tyeso-bottle.png';
import blueImage from '../assets/products/tyeso-blue.webp';
import pastelImage from '../assets/products/tyeso-pastel.webp';
import sunshineImage from '../assets/products/tyeso-sunshine.webp';
import type {
  BudgetBand,
  DesignPreference,
  Priority,
  Usage,
} from '../types/product';
import type { QuestionDefinition } from '../types/questionnaire';

export const BUDGET_LABELS: Record<BudgetBand, string> = {
  'under-20': 'Under RM20',
  '20-30': 'RM20–RM30',
  '30-50': 'RM30–RM50',
  'above-50': 'Above RM50',
};

export const DESIGN_LABELS: Record<DesignPreference, string> = {
  classic: 'TYESO classic insulated silhouette',
  pastel: 'Pastel lifestyle finish',
  sport: 'Sporty active colourway',
  travel: 'Large-capacity travel format',
};

export const USAGE_LABELS: Record<Usage, string> = {
  daily: 'Daily use',
  sports: 'Sports',
  temperature: 'Keeping drinks hot or cold',
  work: 'University or office',
  outdoor: 'Outdoor activities',
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  heat: 'Heat retention',
  cold: 'Cold retention',
  leak: 'Leak-proof design',
  capacity: 'Capacity',
  material: 'Material quality',
  appearance: 'Appearance and design',
  durability: 'Durability',
};

export const BUDGET_ORDER: BudgetBand[] = [
  'under-20',
  '20-30',
  '30-50',
  'above-50',
];

export const DESIGN_ORDER: DesignPreference[] = [
  'classic',
  'pastel',
  'sport',
  'travel',
];

export const USAGE_ORDER: Usage[] = [
  'daily',
  'sports',
  'temperature',
  'work',
  'outdoor',
];

export const PRIORITY_ORDER: Priority[] = [
  'heat',
  'cold',
  'leak',
  'capacity',
  'material',
  'appearance',
  'durability',
];

export const questions: QuestionDefinition[] = [
  {
    id: 'budget',
    step: 1,
    title: "What's your budget?",
    helper: 'Select one option. Prices in BottleWise are illustrative until verified.',
    type: 'single',
    options: [
      {
        value: 'under-20',
        label: BUDGET_LABELS['under-20'],
        description: 'Best-value focus',
      },
      {
        value: '20-30',
        label: BUDGET_LABELS['20-30'],
        description: 'Everyday spending range',
      },
      {
        value: '30-50',
        label: BUDGET_LABELS['30-50'],
        description: 'Flexible mid-range',
      },
      {
        value: 'above-50',
        label: BUDGET_LABELS['above-50'],
        description: 'Premium budget ceiling',
      },
    ],
  },
  {
    id: 'design',
    step: 2,
    title: 'Which bottle design do you prefer?',
    helper: 'Select one design family. Each option is illustrated with a TYESO bottle from the starter catalogue.',
    type: 'single',
    options: [
      {
        value: 'classic',
        label: DESIGN_LABELS.classic,
        description: 'Clean, understated everyday shape with a flip lid.',
        image: bottleImage,
        imageAlt: 'Light blue TYESO classic bottle with a flip lid',
      },
      {
        value: 'pastel',
        label: DESIGN_LABELS.pastel,
        description: 'Softer colour and a more style-led look.',
        image: pastelImage,
        imageAlt: 'Pastel pink TYESO bottle',
      },
      {
        value: 'sport',
        label: DESIGN_LABELS.sport,
        description: 'Bright active colourway with sport-lid character.',
        image: sunshineImage,
        imageAlt: 'Yellow and peach TYESO bottle with a sport lid',
      },
      {
        value: 'travel',
        label: DESIGN_LABELS.travel,
        description: 'Taller bottle format for longer days out.',
        image: blueImage,
        imageAlt: 'Tall blue TYESO travel bottle',
      },
    ],
  },
  {
    id: 'usage',
    step: 3,
    title: 'What will you use it for?',
    helper: 'Select all that apply. Choose at least one.',
    type: 'multi',
    options: [
      {
        value: 'daily',
        label: USAGE_LABELS.daily,
        description: 'Carry it through a normal day',
      },
      {
        value: 'sports',
        label: USAGE_LABELS.sports,
        description: 'Gym, workouts and active sessions',
      },
      {
        value: 'temperature',
        label: USAGE_LABELS.temperature,
        description: 'Warm or cool drinks on the move',
      },
      {
        value: 'work',
        label: USAGE_LABELS.work,
        description: 'Lectures, library or desk days',
      },
      {
        value: 'outdoor',
        label: USAGE_LABELS.outdoor,
        description: 'Trips, hikes and days outside',
      },
    ],
  },
  {
    id: 'priorities',
    step: 4,
    title: 'What is most important to you?',
    helper: 'Select all that apply. Choose at least one.',
    type: 'multi',
    options: [
      {
        value: 'heat',
        label: PRIORITY_LABELS.heat,
        description: 'Keep warm drinks warm',
      },
      {
        value: 'cold',
        label: PRIORITY_LABELS.cold,
        description: 'Keep cool drinks refreshed',
      },
      {
        value: 'leak',
        label: PRIORITY_LABELS.leak,
        description: 'Confidence when carried in a bag',
      },
      {
        value: 'capacity',
        label: PRIORITY_LABELS.capacity,
        description: 'More volume between refills',
      },
      {
        value: 'material',
        label: PRIORITY_LABELS.material,
        description: 'Bottle material and build',
      },
      {
        value: 'appearance',
        label: PRIORITY_LABELS.appearance,
        description: 'Look and finish of the bottle',
      },
      {
        value: 'durability',
        label: PRIORITY_LABELS.durability,
        description: 'Long-lasting daily use',
      },
    ],
  },
];
