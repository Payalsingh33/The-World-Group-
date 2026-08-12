import './globals.css'
import { Providers } from './providers'
import { ThemeProvider } from '@/components/theme-provider'

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'),
  title: {
    default: 'The World Group | A Multinational Conglomerate Since 1978',
    template: '%s | The World Group',
  },
  description:
    'The World Group is a multinational conglomerate operating eight industry-leading companies across mining, infrastructure, hospitality, consultancy, renewable energy, real estate, technology and healthcare in 34 countries.',
  keywords: [
    'The World Group',
    'multinational conglomerate',
    'infrastructure',
    'renewable energy',
    'mining',
    'ESG',
    'global business',
  ],
  authors: [{ name: 'The World Group' }],
  openGraph: {
    title: 'The World Group | Building a world that lasts',
    description:
      'Eight industries, thirty-four countries, one enduring standard. $46B group revenue, 128,000 colleagues.',
    type: 'website',
    siteName: 'The World Group',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The World Group',
    description: 'A multinational conglomerate building institutions that endure. Est. 1978.',
  },
  robots: { index: true, follow: true },
  icons: { icon: '/images/logo-crown.webp', shortcut: '/images/logo-crown.webp', apple: '/images/logo-crown.webp' },
}

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#081B33' },
  ],
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html:'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);'}} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Corporation',
              name: 'The World Group',
              foundingDate: '1978',
              description:
                'A multinational conglomerate operating eight industry-leading companies across 34 countries.',
              address: {
                '@type': 'PostalAddress',
                streetAddress: '1 Sovereign Court, Mayfair',
                addressLocality: 'London',
                addressCountry: 'GB',
              },
              numberOfEmployees: { '@type': 'QuantitativeValue', value: 128000 },
            }),
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}
