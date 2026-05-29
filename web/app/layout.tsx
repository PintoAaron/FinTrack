import { Manrope } from 'next/font/google'
import './globals.css'
import { AppProvider } from '@/utils/contexts/appContext'
import QueryProvider from '@/utils/providers/QueryProvider'
import { Toaster } from 'sonner'
import { Metadata } from 'next'
import { SessionProvider } from 'next-auth/react'
import { auth } from '@/auth'

const manrope = Manrope({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ScaledUP ERP',
  description: 'Created by kowordatech',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  return (
    <html lang="en">
      <head>
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon/favicon-32x32.svg"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon/favicon-16x16.svg"
        />
      </head>
      <body className={manrope.className}>
        <QueryProvider>
          <AppProvider>
            <SessionProvider
              session={session}
              refetchInterval={0}
              refetchOnWindowFocus={false}
              refetchWhenOffline={false}
            >
              <Toaster richColors position="top-right" />
              {children}
            </SessionProvider>
          </AppProvider>
        </QueryProvider>
      </body>
    </html>
  )
}
