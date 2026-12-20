import type { Metadata } from 'next'

import AppBreadcrumb from '@/components/app-breadcrumb'
import { AppSidebar } from '@/components/app-sidebar'
import { ThemeProvider } from '@/components/theme-provider'
import { ThemeToggle } from '@/components/theme-toggle'
import { Separator } from '@/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'

import './globals.css'

export const metadata: Metadata = {
  title: 'Swiss Army Knives',
  description: 'A collection of tools to help you with your work',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider defaultTheme="system">
          <SidebarProvider>
            <AppSidebar collapsible="offcanvas" />
            <SidebarInset className="min-w-0 bg-transparent">
              <header className="bg-background/80 sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b backdrop-blur-xl transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
                <div className="flex items-center gap-2 px-4">
                  <SidebarTrigger className="-ml-1" />
                  <Separator orientation="vertical" className="mr-2 h-4" />
                  <AppBreadcrumb />
                </div>
                <div className="mr-4 ml-auto">
                  <ThemeToggle />
                </div>
              </header>
              <div className="flex flex-1 flex-col gap-4 px-4 sm:px-6 lg:px-8">{children}</div>
            </SidebarInset>
          </SidebarProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
