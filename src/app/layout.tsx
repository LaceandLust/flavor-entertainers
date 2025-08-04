import './globals.css'
import AgeGateWrapper from '../components/AgeGateWrapper'

export const metadata = {
  title: '🍑 Flavor Entertainers - Premium Adult Entertainment (18+)',
  description: 'Professional adult entertainment booking platform across Australia. Must be 18+ to access.'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        <AgeGateWrapper>
          {children}
        </AgeGateWrapper>
      </body>
    </html>
  )
}
