import GoogleAnalytics from '@/components/analytics/google-analytics'
import UmamiAnalytics from '@/components/analytics/umami-analytics'
import { setUpLayoutConfig } from '@/lib/auth'
import ReactQueryProviders from '@/lib/provider/QueryClientProvider'
import { THEME_COOKIE } from '@/lib/theme'
import { cn } from '@/lib/utils'
import '@puckeditor/core/no-external.css'
import { Toaster } from '@nuvui/react'
import '@nuvui/react/styles.css'
import '@nuvui/table/styles.css'
import '@nuvui/backgrounds/styles.css'
import type { Metadata } from 'next'
import { Bricolage_Grotesque, Geist, Geist_Mono } from 'next/font/google'
import { cookies } from 'next/headers'
import React from 'react'
import './globals.css'

await setUpLayoutConfig()

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage' })

export const metadata: Metadata = {
  title: 'ABP React',
  description: 'The best way to build ABP apps',
}

/**
 * RootLayout sets up the HTML shell: fonts, the theme (`data-theme`, read from a cookie,
 * dark unless the visitor chose light), the toast region and the analytics scripts.
 */
export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const theme = (await cookies()).get(THEME_COOKIE)?.value === 'light' ? 'light' : 'dark'

  return (
    <html
      lang="en"
      data-theme={theme}
      className={cn(geist.variable, geistMono.variable, bricolage.variable)}
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <title>Abp React</title>
        {process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL && process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID && (
          <UmamiAnalytics
            scriptUrl={process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL}
            websiteId={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID}
          />
        )}
        {process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_TRACKING_ID && (
          <GoogleAnalytics trackingId={process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_TRACKING_ID} />
        )}
      </head>
      <body>
        <ReactQueryProviders>{children}</ReactQueryProviders>
        <Toaster position="bottom-end" />
      </body>
    </html>
  )
}
