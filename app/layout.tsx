import type {Metadata} from 'next';
import {Red_Hat_Text, Instrument_Sans, Red_Hat_Mono} from 'next/font/google';
import './globals.css'; // Global styles

const redHatText = Red_Hat_Text({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-red-hat-text',
  display: 'swap',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

const redHatMono = Red_Hat_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-red-hat-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Local Market Radar — Market Search',
  description:
    'Explore public web search results for any business category and city to see what local competitors highlight online.',
  openGraph: {
    title: 'Local Market Radar — Market Search',
    description:
      'Explore public web search results for any business category and city to see what local competitors highlight online.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Local Market Radar — Market Search',
    description:
      'Explore public web search results for any business category and city to see what local competitors highlight online.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      className={`${redHatText.variable} ${instrumentSans.variable} ${redHatMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-light-surface text-light-on-surface font-body antialiased"
      >
        {children}
      </body>
    </html>
  );
}
