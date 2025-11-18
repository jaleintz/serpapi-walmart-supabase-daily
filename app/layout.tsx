import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Walmart Egg Prices',
  description: 'Get the latest egg prices from Walmart using SerpAPI',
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
