import heroArchitectureImg from '../assets/images/hero_luxury_multiparking_1798826543028.jpg';
import stackParkImg from '../assets/images/system_stackpark_1798723017750.jpg';
import gridParkImg from '../assets/images/system_gridpark_1798723018216.jpg';
import parkingTowerImg from '../assets/images/system_parkingtower_1798723018368.jpg';
import engineeringFacilityImg from '../assets/images/about_precision_engineering_1798723017566.jpg';
import tangentLogoImg from '../assets/images/tangentlogo.png';

export type RouteId = 'home' | 'products-services' | 'solutions' | 'how-it-works' | 'about' | 'contact';

export interface ParkingSystem {
  id: 'stackpark' | 'gridpark' | 'parkingtower';
  index: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  capacityLabel: string;
  idealFor: string;
  keyPoints: string[];
  image: string;
  imageAlt: string;
  walkthroughSteps: {
    title: string;
    detail: string;
  }[];
}

export interface ClientReview {
  id: string;
  quote: string;
  author: string;
  organization?: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const MEDIA = {
  logo: tangentLogoImg,
  logoAlt: 'Tangent Multiparking',
  hero: heroArchitectureImg,
  heroAlt: 'Minimalist multi-level dark steel automated parking pavilion illuminated by warm recessed architectural edge lighting at dusk',
  facility: engineeringFacilityImg,
  facilityAlt: 'Structural steel fabrication workshop assembling parking platforms',
};

export const COMPANY = {
  name: 'Tangent Multiparking',
  shortName: 'Tangent Parking',
  domain: 'tangentparking.com',
  tagline: 'Save space, save energy, save time.',
  positioning: 'Custom Solutions. Quality Focused. Service Oriented.',
  heroSubline: 'We help in amplifying your parking space with custom-engineered multiparking systems designed for your site plan.',
  scaleNote: '1000+ clients using our product every day within Thane.',
  phoneDisplay: '+91 720 834 2728',
  phoneHref: 'tel:+917208342728',
  email: 'info@tangentparking.com',
  emailHref: 'mailto:info@tangentparking.com',
  hours: {
    openDays: 'Mon – Sunday: 9:00 AM – 5:00 PM',
    closedDay: 'Friday: Closed',
  },
  officeAddress: '2-Basement, Ravi Co-Operative Housing Society, Amrut Nagar, Mumbra, Thane – 400612',
  factoryAddress: 'Plot No. 3, Ahad Industrial Estate, Bholenath Nagar, Near Bharat Gears Ltd., P.O. Dawla, Kausa, Mumbra, Thane – 400612',
  ceo: {
    name: 'Wasi Azmi',
    title: 'Company CEO',
  },
  quote: {
    text: 'The automobile as an object has been our industrial civilization’s most significant product. Its side effects in terms of mass consumption are enormous.',
    author: 'Vittorio Gregotti',
    year: '1978',
  },
};

export const PARKING_SYSTEMS: ParkingSystem[] = [
  {
    id: 'stackpark',
    index: '01',
    name: 'StackPark',
    category: 'Dependent two-level system',
    summary: 'Dependent parking for two vehicles stacked one above another.',
    description:
      'StackPark doubles single-bay capacity by vertically stacking two vehicles inside one ground footprint. Tailored to the site plan, it gives residential developments practical vertical storage without expanding driveway area.',
    capacityLabel: '2 vehicles per single bay',
    idealFor: 'Residential basements and compact stilt layouts',
    keyPoints: [
      'Provides dependent parking for two vehicles one above another',
      'Customised to match the exact site plan and clearance',
      'Reduces ground-level footprint per parked vehicle',
      'Engineered and supported locally from Mumbra, Thane',
    ],
    image: stackParkImg,
    imageAlt: 'Two-level StackPark steel vehicle lift system inside a concrete basement garage',
    walkthroughSteps: [
      {
        title: 'Drive onto upper platform',
        detail: 'When lowered to ground level, the top vehicle enters the upper platform directly.',
      },
      {
        title: 'Raise upper deck',
        detail: 'The steel platform lifts cleanly along vertical columns, clearing the ground bay below.',
      },
      {
        title: 'Park second vehicle underneath',
        detail: 'The lower vehicle parks on the ground bay beneath the suspended upper platform.',
      },
    ],
  },
  {
    id: 'gridpark',
    index: '02',
    name: 'GridPark',
    category: 'High-density puzzle layout',
    summary: 'Accommodates 8 vehicles in the space of 3 and 14 vehicles in the space of 5.',
    description:
      'GridPark combines horizontal shifting with vertical lifting across a multi-bay matrix. It maximizes constrained urban plots by fitting high vehicle counts cleanly into narrow residential footprints.',
    capacityLabel: '8 in 3 or 14 in 5 bays',
    idealFor: 'High-density residential buildings and tight site plans',
    keyPoints: [
      'Accommodates 8 vehicles in the space of 3',
      'Accommodates 14 vehicles in the space of 5',
      'Configured directly to your building grid and column spacing',
      'End-to-end delivery aligned with TMC Occupancy Certificate schedules',
    ],
    image: gridParkImg,
    imageAlt: 'Multi-tier GridPark puzzle parking matrix with dark steel sliding platforms',
    walkthroughSteps: [
      {
        title: 'Open transfer space shifts',
        detail: 'Lower-level platforms slide laterally to clear the column directly beneath the requested bay.',
      },
      {
        title: 'Selected platform lowers',
        detail: 'The targeted vehicle platform descends vertically into the cleared ground-level bay.',
      },
      {
        title: 'Drive directly in or out',
        detail: 'Drivers retrieve or park their vehicle at ground level with no manual ramp maneuvering.',
      },
    ],
  },
  {
    id: 'parkingtower',
    index: '03',
    name: 'ParkingTower',
    category: 'Vertical residential solution',
    summary: 'Complete parking solution for your residential needs.',
    description:
      'ParkingTower vertically stacks residential parking within a slender architectural core. Designed to fit site-specific height and entry requirements, it keeps street-level courtyards open while maximizing capacity.',
    capacityLabel: 'Multi-level vertical core',
    idealFor: 'Residential complexes with limited horizontal plot area',
    keyPoints: [
      'Complete vertical parking solution tailored for residential developments',
      'Conserves ground space for building access and open areas',
      'Customised entry configuration based on your architectural plan',
      'Executed end-to-end from our Thane office and Kausa fabrication unit',
    ],
    image: parkingTowerImg,
    imageAlt: 'Vertical automated residential ParkingTower with slatted dark steel louvers and glazed entry bay',
    walkthroughSteps: [
      {
        title: 'Enter ground transfer bay',
        detail: 'The driver pulls into the ground-level transfer bay and exits before the lift activates.',
      },
      {
        title: 'Vertical lift transports vehicle',
        detail: 'The central elevator carries the vehicle smoothly upward to an available residential deck.',
      },
      {
        title: 'Automated deck stowage',
        detail: 'The platform seats the vehicle securely at height, freeing the entry bay for the next arrival.',
      },
    ],
  },
];

export const PILLARS = [
  {
    index: '01',
    title: 'The Design',
    description: 'Our focus remains on precise design and impeccable execution.',
  },
  {
    index: '02',
    title: 'Custom Solutions',
    description: 'Every parking system is customised based on the needs of the customer, making it fit perfectly.',
  },
  {
    index: '03',
    title: 'End-to-End Execution',
    description: 'From site-plan alignment to timely installation, delivery is coordinated for Occupancy Certificate readiness with TMC.',
  },
];

export const PROCESS_STEPS = [
  {
    index: '01',
    title: 'Share your site plan',
    description: 'Send your plot layout, parking requirement, and residential building type to our Mumbra office team.',
  },
  {
    index: '02',
    title: 'Custom system design',
    description: 'We configure StackPark, GridPark, or ParkingTower specifically around your dimensions and vehicle count.',
  },
  {
    index: '03',
    title: 'In-house fabrication',
    description: 'Platforms and structural steel components are fabricated at our facility in Ahad Industrial Estate, Kausa, Thane.',
  },
  {
    index: '04',
    title: 'Installation & TMC OC support',
    description: 'Timely on-site installation and end-to-end handover tailored to support your Occupancy Certificate process from TMC.',
  },
];

export const CLIENT_REVIEWS: ClientReview[] = [
  {
    id: 'mandar',
    quote: 'The parking solutions are as per our site plan. The custom solutions help us maximize our parking.',
    author: 'Mandar',
  },
  {
    id: 'shamim',
    quote: 'Service provided by Tangent parking is really helpful for our customers.',
    author: 'Shamim Khan',
    organization: 'NICE City',
  },
  {
    id: 'ehtesham',
    quote: 'The end-to-end project execution and timely delivery by Tangent Parking is on spot and helps us in getting the Occupancy Certificate from TMC.',
    author: 'Ehtesham Khan',
    organization: 'Noble Construction',
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 'systems-offered',
    question: 'Which multiparking systems does Tangent Multiparking offer?',
    answer:
      'We design and execute three core systems: StackPark (dependent parking for two vehicles one above another), GridPark (puzzle layout accommodating 8 vehicles in the space of 3 or 14 vehicles in the space of 5), and ParkingTower (a complete vertical parking solution for residential buildings).',
  },
  {
    id: 'pricing',
    question: 'How is pricing calculated for a parking system?',
    answer:
      'Every parking system is customised based on your exact site plan, required vehicle capacity, and building configuration. Because there is no single fixed layout, we prepare a tailored quote after reviewing your project details—call +91 720 834 2728 or email info@tangentparking.com.',
  },
  {
    id: 'tmc-oc',
    question: 'Can Tangent Multiparking help align delivery with TMC Occupancy Certificate timelines?',
    answer:
      'Yes. Builders such as Noble Construction rely on our end-to-end project execution and timely delivery specifically to support obtaining the Occupancy Certificate from TMC (Thane Municipal Corporation).',
  },
  {
    id: 'locations',
    question: 'Where are your office and factory located?',
    answer:
      'Our office is at 2-Basement, Ravi Co-Operative Housing Society, Amrut Nagar, Mumbra, Thane – 400612. Our factory is at Plot No. 3, Ahad Industrial Estate, Bholenath Nagar, Near Bharat Gears Ltd., P.O. Dawla, Kausa, Mumbra, Thane – 400612.',
  },
  {
    id: 'hours',
    question: 'What are your working hours?',
    answer:
      'We operate Monday through Sunday from 9:00 AM to 5:00 PM. We are closed on Friday.',
  },
  {
    id: 'stackpark-vs-gridpark',
    question: 'What is the difference between StackPark and GridPark?',
    answer:
      'StackPark stacks two vehicles vertically in a single bay for dependent parking, making it ideal where you need to double individual slots. GridPark uses a multi-bay matrix to fit 8 vehicles in the space of 3 or 14 vehicles in the space of 5.',
  },
];

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'custom-site-plan-design',
    title: 'Custom Site-Plan Design',
    description:
      'Every parking system is customised based on your exact site plan, clearance requirements, and vehicle count so it fits your building cleanly.',
  },
  {
    id: 'in-house-fabrication',
    title: 'In-House Fabrication',
    description:
      'Platforms and structural steel components are fabricated at our facility in Ahad Industrial Estate, Kausa, Mumbra, Thane.',
  },
  {
    id: 'end-to-end-execution',
    title: 'End-to-End Project Execution',
    description:
      'Timely on-site installation and coordinated delivery aligned with obtaining your Occupancy Certificate from TMC.',
  },
  {
    id: 'local-support-service',
    title: 'Local Service & Support',
    description:
      'Dedicated service-oriented support from our Mumbra, Thane office during working hours (Mon – Sunday, 9:00 AM – 5:00 PM; Friday closed).',
  },
];

export const PRICING_GUIDE_ITEMS = [
  {
    systemId: 'stackpark' as const,
    name: 'StackPark',
    basis: '2 vehicles per bay · Dependent stacker',
    scope: 'Best when doubling existing single slots inside residential basements or stilts. Custom-quoted per bay count and clearance height.',
  },
  {
    systemId: 'gridpark' as const,
    name: 'GridPark',
    basis: '8 in 3 or 14 in 5 bays · Puzzle grid',
    scope: 'Best for maximizing density across multi-bay residential layouts. Custom-quoted based on grid size and structural framing.',
  },
  {
    systemId: 'parkingtower' as const,
    name: 'ParkingTower',
    basis: 'Vertical core · Residential tower',
    scope: 'Best for full residential developments requiring high vertical capacity on compact plots. Custom-quoted per tower levels and site plan.',
  },
];
