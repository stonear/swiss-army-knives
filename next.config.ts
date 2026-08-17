import { type NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactCompiler: true,
  output: 'export',
  basePath: '/swiss-army-knives',
  images: {
    unoptimized: true,
  },
}

export default nextConfig
