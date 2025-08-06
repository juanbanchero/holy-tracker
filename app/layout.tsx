import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Holy Tracker - Habit Tracking App',
  description: 'Track your habits and build better routines',
  applicationName: 'Holy Tracker',
  keywords: ['habit tracker', 'productivity', 'goals', 'routine'],
  authors: [{ name: 'Juan Banchero' }],
  creator: 'Juan Banchero',
  publisher: 'Juan Banchero',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://holy-tracker.vercel.app'),
  openGraph: {
    title: 'Holy Tracker',
    description: 'Track your habits and build better routines',
    url: 'https://holy-tracker.vercel.app',
    siteName: 'Holy Tracker',
    locale: 'en_US',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/icon.svg',
    shortcut: '/icon.svg',
    apple: '/icon.svg',
  },
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

import { ThemeProvider } from '@/components/theme-provider'
import { Providers } from '@/components/providers'
import { Toaster } from 'sonner'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Providers>
            {children}
            <Toaster 
              position="bottom-right"
              richColors
              closeButton
            />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}