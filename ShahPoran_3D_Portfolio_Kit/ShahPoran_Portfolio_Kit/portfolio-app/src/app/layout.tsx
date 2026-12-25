import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MotionPreference, motionInitScript } from '@/components/layout/MotionPreference';
import { RobotBuddy } from '@/components/robot/RobotBuddy';
import { site } from '@/data/site';
import './globals.css';
import './demo.css';

// next/font downloads these at build time and serves them from this site, so visitors never hit Google.
const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap' });
const body = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const code = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

const description = `${site.name}, ${site.department} at ${site.schoolShort}. ${site.lede}`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, software engineer and AI security researcher`, template: `%s | ${site.name}` },
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'profile', title: site.name, description, url: '/', siteName: site.name },
  twitter: { card: 'summary_large_image', title: site.name, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: '#080a0e', colorScheme: 'dark' };

// Person structured data with verified facts only.
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: site.url,
  email: `mailto:${site.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Khulna', addressCountry: 'BD' },
  affiliation: { '@type': 'CollegeOrUniversity', name: site.school },
  knowsAbout: ['Software engineering', 'Web development', 'Mobile development', 'Retrieval-augmented generation security'],
  sameAs: [site.github, site.linkedin],
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${code.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionInitScript }} />
        <noscript>
          <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <MotionPreference>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
          <RobotBuddy />
        </MotionPreference>
      </body>
    </html>
  );
}
