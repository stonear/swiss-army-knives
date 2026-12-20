import { parseAllDocuments, stringify } from 'yaml'

export type EnvironmentFormat = 'shell' | 'dotenv'

export type SecretEntry = {
  key: string
  value: string
}

export type SecretConversionResult = {
  entries: SecretEntry[]
  secretName?: string
}

const INPUT_KEY = /^[A-Za-z_][A-Za-z0-9_.-]*$/

export function parseSecretYaml(source: string): SecretConversionResult {
  if (!source.trim()) throw new Error('Paste a Kubernetes Secret YAML manifest first.')

  const entries = new Map<string, string>()
  let secretName: string | undefined
  const documents = parseAllDocuments(source)

  for (const document of documents) {
    if (document.errors.length) throw new Error(document.errors[0].message)
    const resource = document.toJS() as unknown
    if (!resource || typeof resource !== 'object') continue

    const resources = getResources(resource as Record<string, unknown>)
    for (const secret of resources) {
      const kind = typeof secret.kind === 'string' ? secret.kind : ''
      if (kind && kind !== 'Secret' && kind !== 'SecretList') {
        throw new Error(`Expected a Kubernetes Secret, received kind "${kind}".`)
      }

      const metadata = asRecord(secret.metadata)
      if (!secretName && typeof metadata.name === 'string') secretName = metadata.name

      addEncodedData(entries, secret.data, 'data')
      addPlainData(entries, secret.stringData, 'stringData')
    }
  }

  if (!entries.size) throw new Error('No values found. Add a data or stringData map to the Secret.')
  return { entries: [...entries].map(([key, value]) => ({ key, value })), secretName }
}

function getResources(resource: Record<string, unknown>): Record<string, unknown>[] {
  if (resource.kind === 'SecretList' || Array.isArray(resource.items)) {
    return Array.isArray(resource.items) ? resource.items.filter(isRecord) : []
  }
  return [resource]
}

function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {}
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function addEncodedData(entries: Map<string, string>, value: unknown, field: string) {
  if (value === undefined) return
  if (!isRecord(value)) throw new Error(`${field} must be a map of keys to strings.`)
  for (const [key, encoded] of Object.entries(value)) {
    if (typeof encoded !== 'string') throw new Error(`${field}.${key} must be a base64 string.`)
    try {
      entries.set(key, decodeBase64(encoded, key))
    } catch (error) {
      throw new Error(
        error instanceof Error ? error.message : `Invalid base64 in ${field}.${key}.`,
        { cause: error }
      )
    }
  }
}

function addPlainData(entries: Map<string, string>, value: unknown, field: string) {
  if (value === undefined) return
  if (!isRecord(value)) throw new Error(`${field} must be a map of keys to strings.`)
  for (const [key, plain] of Object.entries(value)) {
    if (typeof plain !== 'string') throw new Error(`${field}.${key} must be a string.`)
    // Kubernetes merges stringData after data, so it intentionally wins here.
    entries.set(key, plain)
  }
}

function decodeBase64(value: string, key: string): string {
  const compact = value.replace(/\s/g, '')
  if (compact.length % 4 === 1 || !/^[A-Za-z0-9+/]*={0,2}$/.test(compact)) {
    throw new Error(`Invalid base64 in data.${key}.`)
  }
  const decoded = atob(compact)
  const bytes = Uint8Array.from(decoded, (character) => character.charCodeAt(0))
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
}

export function parseEnvironment(source: string): SecretEntry[] {
  if (!source.trim()) throw new Error('Paste a shell export file or .env file first.')
  const entries = new Map<string, string>()
  const lines = source.replace(/\r\n?/g, '\n').split('\n')

  for (let index = 0; index < lines.length; index += 1) {
    let line = lines[index].trim()
    if (!line || line.startsWith('#')) continue
    line = line.replace(/^export\s+/, '')
    const equals = line.indexOf('=')
    if (equals < 1) throw new Error(`Line ${index + 1} must contain KEY=VALUE.`)
    const key = line.slice(0, equals).trim()
    if (!INPUT_KEY.test(key))
      throw new Error(`Invalid environment variable name "${key}" on line ${index + 1}.`)
    let value = line.slice(equals + 1).trim()

    if (value.startsWith("'")) {
      let current = value
      let cursor = 1
      let result = ''
      while (true) {
        const end = current.indexOf("'", cursor)
        if (end === -1) {
          result += current.slice(cursor) + '\n'
          index += 1
          if (index >= lines.length) throw new Error(`Unclosed single quote for ${key}.`)
          current = lines[index]
          cursor = 0
          continue
        }
        result += current.slice(cursor, end)
        // POSIX shell escapes a single quote inside a single-quoted value as '\''.
        if (current.slice(end, end + 4) === "'\\''") {
          result += "'"
          cursor = end + 4
          continue
        }
        const trailing = current.slice(end + 1).trim()
        if (trailing) throw new Error(`Unexpected characters after ${key} on line ${index + 1}.`)
        value = result
        break
      }
    } else if (value.startsWith('"')) {
      const end = findClosingDoubleQuote(value)
      if (end === -1) throw new Error(`Unclosed double quote for ${key}.`)
      const trailing = value.slice(end + 1).trim()
      if (trailing && !trailing.startsWith('#'))
        throw new Error(`Unexpected characters after ${key}.`)
      value = decodeDoubleQuoted(value.slice(1, end))
    } else {
      const comment = value.search(/\s#/)
      if (comment >= 0) value = value.slice(0, comment).trimEnd()
    }
    entries.set(key, value)
  }

  if (!entries.size) throw new Error('No environment variables found.')
  return [...entries].map(([key, value]) => ({ key, value }))
}

function findClosingDoubleQuote(value: string): number {
  for (let index = 1; index < value.length; index += 1) {
    if (value[index] === '"' && value[index - 1] !== '\\') return index
  }
  return -1
}

function decodeDoubleQuoted(value: string): string {
  return value.replace(/\\([\\"'nrt])/g, (_, escaped: string) => {
    if (escaped === 'n') return '\n'
    if (escaped === 'r') return '\r'
    if (escaped === 't') return '\t'
    return escaped
  })
}

export function toEnvironment(entries: SecretEntry[], format: EnvironmentFormat): string {
  const used = new Set<string>()
  return (
    entries
      .map(({ key, value }) => {
        const envKey = toEnvironmentKey(key, used)
        return format === 'shell'
          ? `export ${envKey}=${quoteShell(value)}`
          : `${envKey}=${quoteDotenv(value)}`
      })
      .join('\n') + '\n'
  )
}

function toEnvironmentKey(key: string, used: Set<string>): string {
  let result = key.toUpperCase().replace(/[^A-Z0-9_]/g, '_')
  if (!result || /^[0-9]/.test(result)) result = `_${result}`
  const base = result
  let suffix = 2
  while (used.has(result)) result = `${base}_${suffix++}`
  used.add(result)
  return result
}

function quoteShell(value: string): string {
  return `'${value.replace(/'/g, "'\\''")}'`
}

function quoteDotenv(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t')}"`
}

export function toSecretYaml(entries: SecretEntry[], name = 'generated-secret'): string {
  const secretName = name.trim() || 'generated-secret'
  if (
    !/^[a-z0-9]([-a-z0-9]*[a-z0-9])?(\.[a-z0-9]([-a-z0-9]*[a-z0-9])?)*$/.test(secretName) ||
    secretName.length > 253
  ) {
    throw new Error(
      'Secret name must be a lowercase DNS name with letters, digits, hyphens, or dots.'
    )
  }
  const data: Record<string, string> = {}
  for (const { key, value } of entries) data[key] = encodeBase64(value)
  return stringify(
    {
      apiVersion: 'v1',
      kind: 'Secret',
      metadata: { name: secretName },
      type: 'Opaque',
      data,
    },
    { version: '1.2', lineWidth: 0 }
  )
}

function encodeBase64(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}
