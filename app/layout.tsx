import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Album Ranker',
  description: 'Rank your favorite albums using ELO-based battles',
  themeColor: '#0a0a0a',
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
