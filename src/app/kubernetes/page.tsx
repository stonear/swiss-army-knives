import Link from 'next/link'

import { ArrowRight, KeyRound } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function KubernetesPage() {
  return (
    <main className="mx-auto w-full max-w-5xl py-6 sm:py-10">
      <div className="mb-8 max-w-2xl">
        <p className="text-primary text-xs font-semibold tracking-[0.18em] uppercase">
          Kubernetes tools
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Kubernetes</h1>
        <p className="text-muted-foreground mt-3 leading-7">
          Utilities for working with Kubernetes configuration and deployment data.
        </p>
      </div>
      <Card className="max-w-xl transition hover:-translate-y-0.5 hover:shadow-lg">
        <CardHeader>
          <div className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-xl">
            <KeyRound className="size-5" />
          </div>
          <CardTitle className="pt-2">Secret Converter</CardTitle>
          <CardDescription>
            Convert Secret manifests to shell exports or .env files, and convert them back to YAML.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/kubernetes-secret"
            className="text-primary inline-flex items-center gap-2 text-sm font-semibold hover:underline"
          >
            Open converter <ArrowRight className="size-4" />
          </Link>
        </CardContent>
      </Card>
    </main>
  )
}
