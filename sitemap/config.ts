export type SitemapIndexItem = {
  path: string;
  lastmod?: string;
};

export const SITE_BASE_URL = 'https://cardora.ca';
export const CARDORA_POSTS_BASE_URL = 'https://blog.cardora.ca';

export const SITEMAP_INDEX: SitemapIndexItem[] = [
  {
    path: '/sitemap-posttype-post.2026.xml',
    lastmod: '2026-03-27T09:02:13+00:00',
  },
  {
    path: '/sitemap-posttype-page.xml',
    lastmod: '2026-06-03T13:37:25+00:00',
  },
  {
    path: '/website/sitemap',
  },
];

export const SITE_PAGES = [
  '/inventory/used-cars-brampton/',
  '/inventory/used-cars-mississauga/',
  '/inventory/used-cars-toronto/',
  '/inventory/used-cars-kitchener/',
  '/inventory/used-cars-barrie/',
  '/inventory/used-cars-hamilton/',
  '/trade-in-my-car-in-toronto',
  '/trade-in-my-car-in-brampton',
  '/trade-in-my-car-in-mississauga',
  '/trade-in-my-car-in-kitchener',
  '/trade-in-my-car-in-barrie',
  '/trade-in-my-car-in-hamilton',
  '/service/wheel-service/',
  '/service/tire-service/',
  '/service/brakes/',
  '/service/oil-change/',
  '/used-car-financing/',
  '/skip-the-dealership/',
  '/thank-you-trade-in/',
  '/schedule-an-appointment-with-expert/',
  '/trade-in-my-car/vehicle/',
  '/trade-in-my-car/vin/',
  '/thank-you-finance/',
  '/service/',
  '/contact-us/',
  '/protection-plans/',
  '/finance/',
  '/financing/',
  '/trade-in-my-car/',
  '/inventory/',
  '/thank-you/complete-verification/',
  '/thank-you/appointment/',
  '/thank-you/info/',
  '/blogs/',
  '/payment-calculator/',
  '/',
  '/about-us/',
  '/thank-you/',
  '/sitemap/',
  '/privacy-policy/',
  '/terms-conditions/',
  '/book-an-appointment/',
];

export const SITE_POSTS = [
  {
    title: 'How Inflation Affects the Used SUV Market',
    slug: 'how-inflation-affects-the-used-suv-market',
  },
  {
    title: 'Leasing vs. Buying a New Car',
    slug: 'leasing-vs-buying-a-new-car',
  },
];

export const INVENTORY_SITEMAP_API =
  'https://cardora.zopsoftware.com/api/website/sitemap';

export const INVENTORY_HOST_REWRITES = [
  'https://www.cardora.ca',
  'https://cardora.ca',
  'http://localhost:3000',
  'http://localhost:3001',
] as const;

export const SITEMAP_LOGO_SRC =
  'data:image/gif;base64,R0lGODlhUAAPAJEAAGZmZv////9mAImOeSwAAAAAUAAPAAACoISPqcvtD0+YtNqLs968myCE4kiW5jkGw8q27gvDwYfWdq3G+i7T9w/M8Ya7GQAUoiSTEyYSKYA2nSKhdXUdCIlaXzRVDVdB0+dS2lJZ1bkt0Sgti6NysvM5jbq2ai2WywJHYrZUaEhIWJXm99foNiRI9XUoV4g4GJjJyEgBGAkEivIIyPUZeppCqorlheo6ulr00UFba3uLEaG7y9urUAAAOw==';

export function formatSitemapLastmod(iso: string) {
  if (!iso) return '';
  return `${iso.slice(0, 10)} ${iso.slice(11, 19)} (${iso.slice(19, 25)})`;
}
