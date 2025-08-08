import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Holy Tracker - Seguimiento de Hábitos',
  description: 'Seguí tus hábitos y construí mejores rutinas. App de productividad personal para argentinos.',
  applicationName: 'Holy Tracker',
  keywords: ['seguimiento de hábitos', 'productividad', 'metas', 'rutina', 'hábitos saludables', 'app argentina'],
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
    title: 'Holy Tracker - Seguimiento de Hábitos',
    description: 'Seguí tus hábitos y construí mejores rutinas. La app de productividad personal hecha en Argentina.',
    url: 'https://holy-tracker.vercel.app',
    siteName: 'Holy Tracker',
    locale: 'es_AR',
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
import { ToastContainer } from '@/components/ui/toast'

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" suppressHydrationWarning className="dark">
      <body className={`${inter.className} ${inter.variable} dark bg-black`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <Providers>
            {children}
            <ToastContainer />
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  )
}