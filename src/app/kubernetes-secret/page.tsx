'use client'

import { useMemo, useState } from 'react'

import { ArrowLeftRight, Check, Clipboard, Download, KeyRound, RotateCcw } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  type EnvironmentFormat,
  parseEnvironment,
  parseSecretYaml,
  toEnvironment,
  toSecretYaml,
} from '@/lib/secret-env'

type Direction = 'to-env' | 'to-yaml'

const secretExample = `apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
type: Opaque
data:
  database-url: cG9zdGdyZXM6Ly9sb2NhbGhvc3Q=
  api_key: c2VjcmV0LXZhbHVl
stringData:
  region: ap-southeast-1`

const envExample = `export DATABASE_URL='postgres://localhost'
API_KEY="secret-value"
REGION=ap-southeast-1`

export default function KubernetesSecretPage() {
  const [direction, setDirection] = useState<Direction>('to-env')
  const [format, setFormat] = useState<EnvironmentFormat>('shell')
  const [input, setInput] = useState('')
  const [secretName, setSecretName] = useState('generated-secret')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const output = useMemo(() => {
    if (!input.trim()) return ''
    try {
      if (direction === 'to-env') {
        const result = parseSecretYaml(input)
        return toEnvironment(result.entries, format)
      }
      return toSecretYaml(parseEnvironment(input), secretName)
    } catch (err) {
      return `__ERROR__${err instanceof Error ? err.message : 'Could not convert this input.'}`
    }
  }, [direction, format, input, secretName])

  const displayOutput = output.startsWith('__ERROR__') ? '' : output
  const outputError = output.startsWith('__ERROR__') ? output.slice('__ERROR__'.length) : error

  function updateInput(value: string) {
    setInput(value)
    setError('')
    setCopied(false)
  }

  function changeDirection(next: Direction) {
    setDirection(next)
    setInput('')
    setError('')
    setCopied(false)
  }

  async function copyOutput() {
    if (!displayOutput) return
    await navigator.clipboard.writeText(displayOutput)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1600)
  }

  function downloadOutput() {
    if (!displayOutput) return
    const extension = direction === 'to-yaml' ? 'yaml' : format === 'dotenv' ? 'env' : 'env.sh'
    const blob = new Blob([displayOutput], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download =
      direction === 'to-yaml' ? `${secretName || 'secret'}.${extension}` : `secrets.${extension}`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="mx-auto w-full max-w-6xl py-6 sm:py-10">
      <div className="mb-8 max-w-3xl">
        <div className="text-primary mb-3 flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase">
          <KeyRound className="size-4" /> Kubernetes utility
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Secret manifest converter
        </h1>
        <p className="text-muted-foreground mt-3 text-base leading-7">
          Decode Kubernetes Secret data into shell exports or a .env file, then turn environment
          variables back into a ready-to-apply Secret manifest.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        <Button
          variant={direction === 'to-env' ? 'default' : 'outline'}
          onClick={() => changeDirection('to-env')}
        >
          Secret YAML <ArrowLeftRight className="size-4" /> Environment
        </Button>
        <Button
          variant={direction === 'to-yaml' ? 'default' : 'outline'}
          onClick={() => changeDirection('to-yaml')}
        >
          Environment <ArrowLeftRight className="size-4" /> Secret YAML
        </Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>
              {direction === 'to-env' ? 'Kubernetes Secret YAML' : 'Shell exports or .env'}
            </CardTitle>
            <CardDescription>
              {direction === 'to-env'
                ? 'Values in data are Base64-decoded. stringData values take precedence.'
                : 'One variable per line. Both export KEY=value and KEY=value are accepted.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={input}
              onChange={(event) => updateInput(event.target.value)}
              placeholder={direction === 'to-env' ? secretExample : envExample}
              className="min-h-[360px] font-mono text-sm leading-6"
              spellCheck={false}
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => updateInput(direction === 'to-env' ? secretExample : envExample)}
              >
                <RotateCcw className="size-3.5" /> Use example
              </Button>
              <Button variant="ghost" size="sm" onClick={() => updateInput('')}>
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle>
                  {direction === 'to-env' ? 'Environment output' : 'Secret YAML output'}
                </CardTitle>
                <CardDescription>
                  {direction === 'to-env'
                    ? 'Keys are uppercased and characters outside letters, digits, and underscores become underscores.'
                    : 'Values are UTF-8 encoded and Base64-encoded for the data field.'}
                </CardDescription>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyOutput}
                  disabled={!displayOutput}
                  aria-label="Copy output"
                >
                  {copied ? <Check className="size-4" /> : <Clipboard className="size-4" />}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={downloadOutput}
                  disabled={!displayOutput}
                  aria-label="Download output"
                >
                  <Download className="size-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {direction === 'to-env' ? (
              <div className="space-y-2">
                <Label htmlFor="env-format">Output format</Label>
                <select
                  id="env-format"
                  value={format}
                  onChange={(event) => setFormat(event.target.value as EnvironmentFormat)}
                  className="border-input bg-background h-10 w-full rounded-xl border px-3 text-sm shadow-sm"
                >
                  <option value="shell">Shell script (export KEY='value')</option>
                  <option value="dotenv">.env file (KEY="value")</option>
                </select>
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="secret-name">Secret name</Label>
                <input
                  id="secret-name"
                  value={secretName}
                  onChange={(event) => setSecretName(event.target.value)}
                  className="border-input bg-background focus-visible:ring-primary/10 h-10 w-full rounded-xl border px-3 text-sm shadow-sm outline-none focus-visible:ring-4"
                />
              </div>
            )}
            <Textarea
              value={displayOutput}
              readOnly
              placeholder="Your converted output will appear here…"
              className="bg-muted/40 min-h-[286px] font-mono text-sm leading-6"
              spellCheck={false}
            />
            {outputError && (
              <p className="bg-destructive/10 text-destructive rounded-lg px-3 py-2 text-sm">
                {outputError}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <p className="text-muted-foreground mt-5 text-xs leading-5">
        Conversion happens locally in your browser. Kubernetes data values must be valid Base64
        text, and environment variable names are normalized for shell compatibility.
      </p>
    </main>
  )
}
