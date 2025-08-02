// app/layout.tsx

import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Flavor Entertainers',
  description: 'Adult entertainer booking system — secure, real-time, and WA compliant.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans bg-gray-950 text-white">
        {children}
      </body>
    </html>
  )
}