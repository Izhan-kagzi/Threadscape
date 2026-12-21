import { Collection, ImageCategory, ImageColor, ImageOrientation, ImageStyle } from '../types';

export const ALL_CATEGORIES: Array<'All' | ImageCategory> = [
  'All',
  'Kurta Pajama',
  'Pathani',
  'Shawl',
  'Jodhpuri',
  'Open Jodhpuri',
  'Sherwani',
  'Blazer',
  'Double Breasted Blazer',
  'Stitched Pant Shirt',
  'Handwork',
  'Shacket',
  'Indo-Western',
];

export const FILTER_CATEGORIES: ImageCategory[] = [
  'Kurta Pajama',
  'Pathani',
  'Shawl',
  'Jodhpuri',
  'Open Jodhpuri',
  'Sherwani',
  'Blazer',
  'Double Breasted Blazer',
  'Stitched Pant Shirt',
  'Handwork',
  'Shacket',
  'Indo-Western',
];

export const ORIENTATIONS: ImageOrientation[] = ['Portrait', 'Landscape', 'Square'];

export const COLORS: ImageColor[] = ['Black', 'White', 'Blue', 'Red', 'Green', 'Beige', 'Multicolor'];

export const STYLES: ImageStyle[] = ['Minimal', 'Aesthetic', 'Modern', 'Luxury', 'Vintage', 'Abstract'];

export const COLOR_SWATCH_MAP: Record<ImageColor, string> = {
  Black: '#18181B',
  White: '#F5F5F4',
  Blue: '#1E40AF',
  Red: '#C82838',
  Green: '#2F684A',
  Beige: '#CFC0A9',
  Multicolor: 'linear-gradient(135deg, #1E40AF 0%, #C82838 50%, #D99B26 100%)',
};

export const TRENDING_SEARCHES = [
  'Ivory kurta pajama',
  'Black pathani suit',
  'Kashmiri mens shawl',
  'Navy jodhpuri suit',
  'Open jodhpuri jacket',
  'Gold zardozi sherwani',
  'Double breasted blazer',
  'Indo-Western draped suit',
];

export const QUICK_AI_PROMPTS = [
  'Show me ivory silk kurta pajama looks.',
  'Find sharp black pathani suits with shawls.',
  'Show me royal embroidered sherwani and handwork.',
  'Find navy jodhpuri and open jodhpuri jackets.',
  'Show me charcoal double breasted blazers.',
  'Discover modern shacket and indo-western outfits.',
];

export const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: 'kurta-and-pathani',
    name: 'Kurta Pajama & Pathani',
    description: 'Ivory raw silk kurta sets, matte black Pathani silhouettes, and effortless daily ethnic tailoring.',
    imageIds: ['1', '2', '13', '14', '25', '26'],
    createdAt: '2026-12-01',
    updatedAt: '2026-12-20',
  },
  {
    id: 'sherwani-and-handwork',
    name: 'Sherwani & Handwork',
    description: 'Champagne groom sherwanis, intricate zardozi embroidery, and regal velvet aari craftsmanship.',
    imageIds: ['6', '10', '18', '22', '30', '34'],
    createdAt: '2026-12-02',
    updatedAt: '2026-12-20',
  },
  {
    id: 'jodhpuri-edit',
    name: 'Jodhpuri & Open Jodhpuri',
    description: 'Structured bandhgala suits with brass buttons and sleek unbuttoned open Jodhpuri layering.',
    imageIds: ['4', '5', '16', '17', '28', '29'],
    createdAt: '2026-12-03',
    updatedAt: '2026-12-20',
  },
  {
    id: 'blazers-and-tailoring',
    name: 'Blazers & Double Breasted',
    description: 'Classic single-breasted blazers, peak-lapel double breasted suits, and sharp evening cuts.',
    imageIds: ['7', '8', '19', '20', '31', '32'],
    createdAt: '2026-12-04',
    updatedAt: '2026-12-20',
  },
  {
    id: 'shawls-and-pant-shirt',
    name: 'Shawls & Stitched Pant-Shirt',
    description: 'Heirloom Kashmiri Kani shawls alongside crisp bespoke stitched formal shirt and trouser pairings.',
    imageIds: ['3', '9', '15', '21', '27', '33'],
    createdAt: '2026-12-05',
    updatedAt: '2026-12-20',
  },
  {
    id: 'shacket-and-indowestern',
    name: 'Shacket & Indo-Western',
    description: 'Contemporary structured overshirts and asymmetrical draped fusion silhouettes for modern occasions.',
    imageIds: ['11', '12', '23', '24', '35', '36'],
    createdAt: '2026-12-06',
    updatedAt: '2026-12-20',
  },
];
