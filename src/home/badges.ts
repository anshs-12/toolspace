/**
 * "Featured on" badges shown on the home page, all drawn in the same style.
 * To add one: save the site's logo (from its own favicon or app icon) as
 * public/badges/<id>.png, around 128px square, and append an entry here.
 * Logos are served from this site, so the page loads nothing from elsewhere.
 */
export interface Badge {
  /** The site's name, as it writes it. */
  name: string;
  /** Our page on that site. */
  href: string;
  /** Logo file in public/badges/. */
  logo: string;
  /** Shown behind the "More" button: listings that are live and checked. */
  more?: boolean;
  /** A wide wordmark rather than a square icon, drawn in place of the icon and name. */
  wordmark?: boolean;
}

export const BADGES: Badge[] = [
  { name: 'CodeHype', href: 'https://www.codehype.ai/product/toolspace?utm_source=codehype_badge', logo: '/badges/codehype.png' },
  { name: 'ScrollLaunch', href: 'https://www.scrolllaunch.com/products/toolspace?ref=badge', logo: '/badges/scrolllaunch.png' },
  { name: 'DevHunt', href: 'https://devhunt.org/tool/toolspace', logo: '/badges/devhunt.png' },
  { name: 'FindAlternate', href: 'https://www.findalternate.com/toolspace', logo: '/badges/findalternate.png' },
  { name: 'Startup Benchmarks', href: 'https://startupbenchmarks.com/product/toolspace', logo: '/badges/startupbenchmarks.png' },
  { name: 'Million Dot Homepage', href: 'https://milliondothomepage.com/product/toolspace', logo: '/badges/milliondothomepage.png' },
  { name: 'ShinyLaunch', href: 'https://shinylaunch.com/product/toolspace', logo: '/badges/shinylaunch.png' },
  { name: 'LaunchClash', href: 'https://launchclash.com/product/toolspace', logo: '/badges/launchclash.png' },
  { name: 'What\'s New Today', href: 'https://whatisnew.today/p/toolspace?ref=badge', logo: '/badges/whatisnewtoday.svg' },
  { name: 'Post Your Build Ideas', href: 'https://postyourbuildideas.com/launches/toolspace-7295', logo: '/badges/postyourbuildideas.svg', more: true },
  { name: 'TechTools Launchpad', href: 'https://techtools.cz/tools/launchpad/?tool=12519', logo: '/badges/techtools.svg', more: true },
  { name: 'MCP Shelf', href: 'https://mcpshelf.co/community/toolspace', logo: '/badges/mcpshelf.png', more: true },
  { name: 'Peerlist', href: 'https://peerlist.io/asyncneuron/project/toolspace', logo: '/badges/peerlist.png', more: true },
  { name: 'AllMCPs', href: 'https://allmcps.com/mcp/toolspace', logo: '/badges/allmcps.png', more: true },
  { name: 'Twelve Tools', href: 'https://www.twelve.tools/toolspace-tech', logo: '/badges/twelvetools.png', more: true },
  { name: 'ShowMySites', href: 'https://www.showmysites.com/anshtoolspace/toolspace/', logo: '/badges/showmysites.png', more: true },
  { name: 'neeed', href: 'https://neeed.directory/products/toolspace', logo: '/badges/neeed.svg', more: true, wordmark: true },
  { name: 'SaaSHub', href: 'https://www.saashub.com/toolspace-tech', logo: '/badges/saashub.png', more: true },
  { name: 'MCP Rush', href: 'https://mcprush.com/toolspace/toolspace-mcp', logo: '/badges/mcprush.png', more: true },
];
