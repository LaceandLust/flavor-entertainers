export const metadata = {
  title: 'FLAVOR Entertainers - Premium Adult Entertainment Perth',
  description: 'Premium adult entertainment platform for Perth, Western Australia'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-primary text-primary-foreground">
        {children}
      </body>
    </html>
  )
}
