'use client'

import * as React from 'react'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import {
  Binary,
  Braces,
  CaseSensitive,
  FileText,
  Hash,
  ImageIcon,
  KeyRound,
  Link2,
  TextCursorInput,
  Wrench,
} from 'lucide-react'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from '@/components/ui/sidebar'

// Utility function for consistent sorting
const sortByTitle = <T extends { title: string }>(a: T, b: T) => a.title.localeCompare(b.title)

const data = {
  navMain: [
    {
      title: 'Base64',
      url: '/base64',
      icon: Binary,
      items: [
        {
          title: 'Decode',
          url: '/base64/decode',
        },
        {
          title: 'Encode',
          url: '/base64/encode',
        },
      ].sort(sortByTitle),
    },
    {
      title: 'Case Converter',
      url: '/convert-case',
      icon: CaseSensitive,
      description: 'Convert between different case styles',
    },
    {
      title: 'Character Counter',
      url: '/character-counter',
      icon: TextCursorInput,
      description: 'Count characters, words, lines, and more',
    },
    {
      title: 'Hash',
      url: '/hash',
      icon: Hash,
      items: [
        {
          title: 'MD5',
          url: '/hash/md5',
        },
        {
          title: 'SHA-1',
          url: '/hash/sha1',
        },
        {
          title: 'SHA-256',
          url: '/hash/sha256',
        },
        {
          title: 'SHA-512',
          url: '/hash/sha512',
        },
      ].sort(sortByTitle),
    },
    {
      title: 'Image Studio',
      url: '/image',
      icon: ImageIcon,
      description: 'Resize and reframe images for any aspect ratio',
    },
    {
      title: 'JSON',
      url: '/json',
      icon: Braces,
      items: [
        {
          title: 'Compare',
          url: '/json/compare',
        },
        {
          title: 'Format & Validate',
          url: '/json/format',
        },
        {
          title: 'Minify',
          url: '/json/minify',
        },
      ].sort(sortByTitle),
    },
    {
      title: 'Kubernetes',
      url: '/kubernetes',
      icon: KeyRound,
      items: [
        {
          title: 'Secret Converter',
          url: '/kubernetes-secret',
        },
      ],
    },
    {
      title: 'Markdown Editor',
      url: '/markdown',
      icon: FileText,
      description: 'Edit and preview markdown content in real-time',
    },
    {
      title: 'URL',
      url: '/url',
      icon: Link2,
      items: [
        {
          title: 'Decode',
          url: '/url/decode',
        },
        {
          title: 'Encode',
          url: '/url/encode',
        },
      ].sort(sortByTitle),
    },
  ].sort(sortByTitle),
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()

  return (
    <Sidebar {...props}>
      <SidebarHeader className="px-3 pt-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="h-14 rounded-xl">
              <Link href="/">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-9 items-center justify-center rounded-xl shadow-md">
                  <Wrench className="size-4" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none">
                  <span className="font-semibold tracking-tight">Swiss Army</span>
                  <span className="text-sidebar-foreground/55 text-xs">Developer toolkit</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent className="px-2 pt-5">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] tracking-[0.18em] uppercase">
            Utilities
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {data.navMain.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname === item.url || pathname.startsWith(`${item.url}/`)}
                    tooltip={item.title}
                    className="h-9 rounded-lg data-[active=true]:font-semibold"
                  >
                    <Link href={item.url} className="font-medium">
                      <item.icon className="size-4" />
                      {item.title}
                    </Link>
                  </SidebarMenuButton>
                  {item.items?.length ? (
                    <SidebarMenuSub>
                      {item.items.map((item) => (
                        <SidebarMenuSubItem key={item.title}>
                          <SidebarMenuSubButton asChild isActive={pathname === item.url}>
                            <Link href={item.url}>{item.title}</Link>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  ) : null}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
