import type { Metadata, Viewport } from 'next';
import { Syne, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

/* ----------------------------------------------------------------------------
   FONTS — Syne (Display) + DM Sans (UI) + JetBrains Mono (Code)
   ---------------------------------------------------------------------------- */
const syne = Syne({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-ui',
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-mono',
  weight: ['400', '500', '600', '700'],
});

/* ----------------------------------------------------------------------------
   CONSTANTS
   ---------------------------------------------------------------------------- */
const SITE_URL = 'https://fazio-prod.bj';
const SITE_NAME = 'Fazio Prod';

/* ----------------------------------------------------------------------------
   METADATA — SEO & Social
   ---------------------------------------------------------------------------- */
export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} — Concours et Événements Culturels au Bénin`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    'Découvrez et participez aux concours artistiques et culturels au Bénin avec Fazio Prod. Votez pour vos talents préférés et vivez des événements uniques comme le Festival Voodoo et la Fête de la Gani.',
  keywords: [
    'Fazio Prod Bénin',
    'concours Bénin',
    'événements culturels Bénin',
    'vote en ligne Bénin',
    'Festival Voodoo',
    'Fête de la Gani',
    'talents béninois',
    'culture africaine',
    'Porto-Novo',
    'Ouidah',
    'Cotonou',
  ],
  authors: [{ name: 'Fazio Prod', url: SITE_URL }],
  creator: 'Fazio Prod',
  publisher: 'Fazio Prod',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Votre plateforme d'événements et concours au Bénin`,
    description:
      'Rejoignez Fazio Prod pour voter, découvrir des talents et participer à des concours culturels au Bénin, de Porto-Novo à Ouidah.',
    images: [
      {
        url: `${SITE_URL}/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — Concours et Événements au Bénin`,
        type: 'image/jpeg',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Concours et Événements au Bénin`,
    description:
      'Découvrez et participez aux concours artistiques et culturels au Bénin. Votez pour vos talents préférés !',
    images: [`${SITE_URL}/og-image.jpg`],
    creator: '@fazioprod',
    site: '@fazioprod',
  },
  verification: {
    google: 'google-site-verification-code',
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
    other: [
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        url: '/favicon-32x32.png',
      },
      {
        rel: 'manifest',
        url: '/site.webmanifest',
      },
    ],
  },
  manifest: '/site.webmanifest',
  themeColor: '#F97316',
  colorScheme: 'light dark',
};

/* ----------------------------------------------------------------------------
   VIEWPORT
   ---------------------------------------------------------------------------- */
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAFAF9' },
    { media: '(prefers-color-scheme: dark)', color: '#0A0A0B' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

/* ----------------------------------------------------------------------------
   JSON-LD STRUCTURED DATA
   ---------------------------------------------------------------------------- */
function StructuredData() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Fazio Prod',
    alternateName: 'Fazio Production',
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    description:
      'Fazio Prod est une plateforme au Bénin dédiée aux concours artistiques, événements culturels comme le Festival Voodoo et la Fête de la Gani, et au vote en ligne pour soutenir les talents locaux.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Rue des Artistes',
      addressLocality: 'Cotonou',
      addressRegion: 'Littoral',
      postalCode: '01 BP 1234',
      addressCountry: 'BJ',
    },
    telephone: '+229 12 34 56 78',
    email: 'contact@fazioprod.bj',
    sameAs: [
      'https://www.facebook.com/fazioprod',
      'https://www.instagram.com/fazioprod',
      'https://www.youtube.com/@fazioprod',
      'https://www.linkedin.com/company/fazioprod',
    ],
    knowsAbout: [
      'Concours artistiques',
      'Événements culturels',
      'Vote en ligne',
      'Festival Voodoo',
      'Fête de la Gani',
      'Talents béninois',
    ],
    areaServed: {
      '@type': 'Country',
      name: 'Bénin',
    },
    offers: {
      '@type': 'OfferCatalog',
      name: 'Services de Concours et Événements',
      itemListElement: [
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Concours Artistiques',
            description:
              'Organisation de concours pour révéler des talents en chant, danse, humour et arts traditionnels au Bénin.',
            category: 'Événementiel',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Événements Culturels',
            description:
              'Spectacles et festivals culturels, dont le Festival Voodoo et la Fête de la Gani, à Ouidah, Porto-Novo et Cotonou.',
            category: 'Festival',
          },
        },
        {
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: 'Vote en Ligne',
            description:
              'Plateforme pour voter en ligne et soutenir les artistes béninois.',
            category: 'Technologie',
          },
        },
      ],
    },
    foundingDate: '2024',
    legalName: 'Fazio Prod',
    vatID: 'BJ123456789',
    brand: {
      '@type': 'Brand',
      name: 'Fazio Prod',
      logo: `${SITE_URL}/logo.png`,
      slogan: 'Révélez les talents du Bénin',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/* ----------------------------------------------------------------------------
   ROOT LAYOUT (Server Component)
   ---------------------------------------------------------------------------- */
import { PublicLayout, Footer } from './layout-client';
import { SpeedInsights } from "@vercel/speed-insights/next";

const fontClass = `${syne.variable} ${dmSans.variable} ${jetbrainsMono.variable}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${fontClass} bg-paper text-ink antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="canonical" href={SITE_URL} />
        <link rel="dns-prefetch" href="https://fazio-prod-api.vercel.app" />
        <link rel="dns-prefetch" href="https://file.zekin-media.stream" />
      </head>
      <body className="min-h-screen flex flex-col">
        {/* Skip Link - Accessibility */}
        <a href="#main-content" className="skip-link">
          Aller au contenu principal
        </a>

        {/* JSON-LD Structured Data */}
        <StructuredData />

        {/* Public Layout (Header/Navbar) - Client Component */}
        <PublicLayout />

        {/* Main Content Area */}
        <main
          id="main-content"
          className="flex-grow"
          role="main"
        >
          {children}
        </main>

        {/* Global Footer */}
        <Footer />

        {/* Analytics & Performance */}
        <SpeedInsights />

        {/* Google Analytics 4 */}
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-GER8R5Y5SH"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-GER8R5Y5SH');
            `,
          }}
        />
      </body>
    </html>
  );
}