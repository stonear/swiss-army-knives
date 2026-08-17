import Link from 'next/link'

import {
  ArrowRight,
  Binary,
  Braces,
  CaseSensitive,
  FileText,
  Hash,
  ImageIcon,
  Link2,
  ShieldCheck,
  Sparkles,
  TextCursorInput,
  Zap,
} from 'lucide-react'

const tools = [
  {
    title: 'Base64',
    description: 'Encode and decode text without leaving your browser.',
    href: '/base64',
    icon: Binary,
    accent: 'text-emerald-700 dark:text-emerald-300',
    surface: 'bg-emerald-500/10',
    wash: 'from-emerald-500/10',
  },
  {
    title: 'Case Converter',
    description: 'Switch text between nine developer-friendly case styles.',
    href: '/convert-case',
    icon: CaseSensitive,
    accent: 'text-violet-700 dark:text-violet-300',
    surface: 'bg-violet-500/10',
    wash: 'from-violet-500/10',
  },
  {
    title: 'Character Counter',
    description: 'Measure words, lines, paragraphs, spaces, and characters.',
    href: '/character-counter',
    icon: TextCursorInput,
    accent: 'text-cyan-700 dark:text-cyan-300',
    surface: 'bg-cyan-500/10',
    wash: 'from-cyan-500/10',
  },
  {
    title: 'Hash Generator',
    description: 'Generate MD5, SHA-1, SHA-256, and SHA-512 digests.',
    href: '/hash',
    icon: Hash,
    accent: 'text-rose-700 dark:text-rose-300',
    surface: 'bg-rose-500/10',
    wash: 'from-rose-500/10',
  },
  {
    title: 'Image Studio',
    description: 'Resize, reframe, and export images for any aspect ratio.',
    href: '/image',
    icon: ImageIcon,
    accent: 'text-amber-700 dark:text-amber-300',
    surface: 'bg-amber-500/10',
    wash: 'from-amber-500/10',
  },
  {
    title: 'JSON Toolkit',
    description: 'Format, validate, minify, and compare structured data.',
    href: '/json',
    icon: Braces,
    accent: 'text-blue-700 dark:text-blue-300',
    surface: 'bg-blue-500/10',
    wash: 'from-blue-500/10',
  },
  {
    title: 'Markdown Editor',
    description: 'Write Markdown with a responsive live preview.',
    href: '/markdown',
    icon: FileText,
    accent: 'text-fuchsia-700 dark:text-fuchsia-300',
    surface: 'bg-fuchsia-500/10',
    wash: 'from-fuchsia-500/10',
  },
  {
    title: 'URL Tools',
    description: 'Safely encode or decode URLs and query values.',
    href: '/url',
    icon: Link2,
    accent: 'text-orange-700 dark:text-orange-300',
    surface: 'bg-orange-500/10',
    wash: 'from-orange-500/10',
  },
]

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl pb-12 pt-4 sm:pt-8">
      <section className="hero-grid relative overflow-hidden rounded-[2rem] border bg-card px-6 py-12 shadow-[0_32px_80px_-48px_hsl(var(--foreground)/0.4)] sm:px-10 sm:py-16 lg:px-16 lg:py-20">
        <div className="absolute -right-20 -top-20 size-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 size-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground shadow-sm backdrop-blur">
            <Sparkles className="size-3.5 text-primary" />
            Everyday developer utilities
          </div>
          <h1 className="text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.04em] sm:text-6xl lg:text-7xl">
            Small tools. <span className="text-muted-foreground">Sharp results.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
            A focused workspace for the tiny transformations that keep your day moving—fast,
            private, and right in your browser.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/json/format"
              className="group inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/15 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              Open JSON formatter
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="#toolbox"
              className="inline-flex h-11 items-center rounded-full border bg-background/60 px-5 text-sm font-semibold transition hover:bg-accent"
            >
              Browse all tools
            </Link>
          </div>
        </div>
        <div className="relative mt-12 grid max-w-2xl grid-cols-1 gap-3 border-t pt-6 text-sm text-muted-foreground sm:grid-cols-3">
          <div className="flex items-center gap-2.5">
            <Zap className="size-4 text-primary" /> Instant results
          </div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="size-4 text-primary" /> Browser-based
          </div>
          <div className="flex items-center gap-2.5">
            <Sparkles className="size-4 text-primary" /> Zero setup
          </div>
        </div>
      </section>

      <section id="toolbox" className="scroll-mt-24 pt-14">
        <div className="mb-6 flex items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Toolbox
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Pick up what you need
            </h2>
          </div>
          <p className="hidden whitespace-nowrap text-right text-sm text-muted-foreground lg:block">
            Tool not here yet? Don&apos;t worry—more are on the way.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {tools.map((tool) => {
            const Icon = tool.icon
            return (
              <Link
                key={tool.title}
                href={tool.href}
                className={`tool-card group flex min-h-52 flex-col rounded-2xl border bg-card bg-gradient-to-br ${tool.wash} via-card to-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl hover:shadow-foreground/5`}
              >
                <div
                  className={`flex size-11 items-center justify-center rounded-xl ${tool.surface} ${tool.accent}`}
                >
                  <Icon className="size-5" />
                </div>
                <div className="mt-7">
                  <h3 className="font-semibold tracking-tight">{tool.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{tool.description}</p>
                </div>
                <div className="mt-auto flex items-center gap-1 pt-5 text-sm font-medium text-primary">
                  Open tool{' '}
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </main>
  )
}
