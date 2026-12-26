import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MotionPreference } from '@/components/layout/MotionPreference';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { RobotBuddy } from '@/components/robot/RobotBuddy';
import { site } from '@/data/site';
import 'lenis/dist/lenis.css';
import './globals.css';
import './demo.css';
import './film.css';

// The cinematic kit's two families, served from this site (SIL Open Font Licence; texts in ./fonts).
// DM Sans sets the body, labels and the first name; Fraunces Italic sets the surname and one word per title.
const sans = localFont({
  src: [
    { path: './fonts/dm-sans-400.woff', weight: '400', style: 'normal' },
    { path: './fonts/dm-sans-700.woff', weight: '700', style: 'normal' },
  ],
  variable: '--font-dm',
  display: 'swap',
});
const serif = localFont({
  src: [{ path: './fonts/fraunces-italic-400.woff', weight: '400', style: 'italic' }],
  variable: '--font-fraunces',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
});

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

export const viewport: Viewport = { themeColor: '#0a0c10', colorScheme: 'dark' };

// Person structured data with verified facts only.
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: site.url,
  email: `mailto:${site.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Khulna', addressCountry: 'BD' },
  affiliation: { '@type': 'CollegeOrUniversity', name: site.school },
  alumniOf: [
    { '@type': 'EducationalOrganization', name: 'City College Khulna' },
    { '@type': 'EducationalOrganization', name: 'Govt. Laboratory High School, Khulna' },
  ],
  knowsAbout: ['Software engineering', 'Web development', 'Mobile development', 'Retrieval-augmented generation security'],
  sameAs: [site.github, site.linkedin],
};

// Without JavaScript: reveal everything that animates in, list every project, and hide what needs scripts (the
// story's and the research explainer's controls, the "Show all" button; the explainer keeps its written steps).
const noscriptCss = '[data-reveal]{opacity:1!important;transform:none!important}.title-rise .tw>span,.head-row::after{transform:none!important}.project-grid>li{display:block!important}.needs-js{display:none!important}';

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // data-scroll-behavior: the CSS scrolls smoothly within the page; Next turns that off during route changes.
    <html lang="en" className={`${sans.variable} ${serif.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <noscript>
          <style>{noscriptCss}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd) }} />
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <MotionPreference>
          <Header />
          <main id="main" tabIndex={-1} className="site-main outline-none">{children}</main>
          <Footer />
          <RobotBuddy />
          <SmoothScroll />
        </MotionPreference>
      </body>
    </html>
  );
}
