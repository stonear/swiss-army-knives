'use client'

import * as React from 'react'

import {
  Check,
  Download,
  ImageIcon,
  Maximize2,
  Move,
  RefreshCcw,
  ScanLine,
  Sparkles,
  Upload,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

type FillMode = 'cover' | 'contain' | 'edge' | 'blur' | 'stretch'
type OutputFormat = 'image/jpeg' | 'image/png' | 'image/webp'

const aspectPresets = [
  { label: 'Story', ratio: '9:16', width: 1080, height: 1920 },
  { label: 'Square', ratio: '1:1', width: 1080, height: 1080 },
  { label: 'Portrait', ratio: '4:5', width: 1080, height: 1350 },
  { label: 'Landscape', ratio: '16:9', width: 1920, height: 1080 },
]

const fillModes: Array<{
  id: FillMode
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}> = [
  {
    id: 'cover',
    title: 'Crop to fill',
    description: 'Fills the frame and trims overflow',
    icon: Maximize2,
  },
  {
    id: 'contain',
    title: 'Fit with color',
    description: 'Keeps the whole image visible',
    icon: ImageIcon,
  },
  {
    id: 'blur',
    title: 'Blurred backdrop',
    description: 'Fills empty space with a soft copy',
    icon: Sparkles,
  },
  {
    id: 'edge',
    title: 'Extend edges',
    description: 'Stretches neighboring edge pixels',
    icon: ScanLine,
  },
  {
    id: 'stretch',
    title: 'Stretch',
    description: 'Fits exactly, with possible distortion',
    icon: Move,
  },
]

const clampDimension = (value: number) => Math.min(8000, Math.max(1, value || 1))

function drawCover(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  focusX: number,
  focusY: number,
  overscan = 1
) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight) * overscan
  const drawWidth = image.naturalWidth * scale
  const drawHeight = image.naturalHeight * scale
  const x = (width - drawWidth) * (focusX / 100)
  const y = (height - drawHeight) * (focusY / 100)
  context.drawImage(image, x, y, drawWidth, drawHeight)
}

function drawContain(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number
) {
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight)
  const drawWidth = image.naturalWidth * scale
  const drawHeight = image.naturalHeight * scale
  context.drawImage(
    image,
    (width - drawWidth) / 2,
    (height - drawHeight) / 2,
    drawWidth,
    drawHeight
  )
}

function drawExtendedEdges(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number
) {
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight)
  const drawWidth = image.naturalWidth * scale
  const drawHeight = image.naturalHeight * scale
  const x = (width - drawWidth) / 2
  const y = (height - drawHeight) / 2

  if (y > 0) {
    // Stretch the first and last pixel rows into the top and bottom padding.
    context.drawImage(image, 0, 0, image.naturalWidth, 1, 0, 0, width, Math.ceil(y) + 1)
    context.drawImage(
      image,
      0,
      image.naturalHeight - 1,
      image.naturalWidth,
      1,
      0,
      Math.floor(y + drawHeight) - 1,
      width,
      height - Math.floor(y + drawHeight) + 1
    )
  } else if (x > 0) {
    // Stretch the first and last pixel columns into the left and right padding.
    context.drawImage(image, 0, 0, 1, image.naturalHeight, 0, 0, Math.ceil(x) + 1, height)
    context.drawImage(
      image,
      image.naturalWidth - 1,
      0,
      1,
      image.naturalHeight,
      Math.floor(x + drawWidth) - 1,
      0,
      width - Math.floor(x + drawWidth) + 1,
      height
    )
  }

  context.drawImage(image, x, y, drawWidth, drawHeight)
}

export default function ImageStudioPage() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)
  const [image, setImage] = React.useState<HTMLImageElement | null>(null)
  const [fileName, setFileName] = React.useState('')
  const [width, setWidth] = React.useState(1080)
  const [height, setHeight] = React.useState(1920)
  const [fillMode, setFillMode] = React.useState<FillMode>('cover')
  const [background, setBackground] = React.useState('#f1f1f1')
  const [focusX, setFocusX] = React.useState(50)
  const [focusY, setFocusY] = React.useState(50)
  const [format, setFormat] = React.useState<OutputFormat>('image/jpeg')
  const [quality, setQuality] = React.useState(92)
  const [isDragging, setIsDragging] = React.useState(false)
  const [error, setError] = React.useState('')

  const activePreset = aspectPresets.find(
    (preset) => Math.abs(width / height - preset.width / preset.height) < 0.001
  )

  const renderCanvas = React.useCallback(() => {
    if (!image || !canvasRef.current) return

    const canvas = canvasRef.current
    const outputWidth = clampDimension(width)
    const outputHeight = clampDimension(height)
    canvas.width = outputWidth
    canvas.height = outputHeight

    const context = canvas.getContext('2d')
    if (!context) return

    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.clearRect(0, 0, outputWidth, outputHeight)

    if (fillMode === 'stretch') {
      context.drawImage(image, 0, 0, outputWidth, outputHeight)
      return
    }

    if (fillMode === 'contain') {
      context.fillStyle = background
      context.fillRect(0, 0, outputWidth, outputHeight)
      drawContain(context, image, outputWidth, outputHeight)
      return
    }

    if (fillMode === 'edge') {
      drawExtendedEdges(context, image, outputWidth, outputHeight)
      return
    }

    if (fillMode === 'blur') {
      context.save()
      context.filter = `blur(${Math.max(outputWidth, outputHeight) * 0.025}px)`
      drawCover(context, image, outputWidth, outputHeight, focusX, focusY, 1.1)
      context.restore()
      context.fillStyle = 'rgba(0, 0, 0, 0.12)'
      context.fillRect(0, 0, outputWidth, outputHeight)
      drawContain(context, image, outputWidth, outputHeight)
      return
    }

    drawCover(context, image, outputWidth, outputHeight, focusX, focusY)
  }, [background, fillMode, focusX, focusY, height, image, width])

  React.useEffect(() => {
    renderCanvas()
  }, [renderCanvas])

  const loadFile = React.useCallback((file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please choose a valid image file.')
      return
    }

    setError('')
    const objectUrl = URL.createObjectURL(file)
    const nextImage = new Image()
    nextImage.onload = () => {
      setImage(nextImage)
      setFileName(file.name)
      URL.revokeObjectURL(objectUrl)
    }
    nextImage.onerror = () => {
      setError('This image could not be opened. Try a PNG, JPEG, or WebP file.')
      URL.revokeObjectURL(objectUrl)
    }
    nextImage.src = objectUrl
  }, [])

  const downloadImage = () => {
    const canvas = canvasRef.current
    if (!canvas || !image) return

    const extension = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg'
    const baseName = fileName.replace(/\.[^.]+$/, '') || 'image'
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${baseName}-${width}x${height}.${extension}`
        link.click()
        URL.revokeObjectURL(url)
      },
      format,
      quality / 100
    )
  }

  const reset = () => {
    setWidth(1080)
    setHeight(1920)
    setFillMode('cover')
    setBackground('#f1f1f1')
    setFocusX(50)
    setFocusY(50)
    setQuality(92)
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-5 pt-2 pb-8">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="text-muted-foreground mb-2 flex items-center gap-2 text-sm font-medium">
            <div className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-md">
              <ImageIcon className="size-3.5" />
            </div>
            Image tools
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Image Studio</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Reframe any image for stories, posts, thumbnails, or a custom canvas.
          </p>
        </div>
        {image && (
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload /> Replace image
          </Button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => loadFile(event.target.files?.[0])}
      />

      {!image ? (
        <Card className="overflow-hidden border-dashed shadow-sm">
          <button
            type="button"
            className={cn(
              'group flex min-h-[520px] w-full flex-col items-center justify-center px-6 text-center transition-colors',
              isDragging ? 'bg-primary/5' : 'hover:bg-muted/40'
            )}
            onClick={() => fileInputRef.current?.click()}
            onDragEnter={(event) => {
              event.preventDefault()
              setIsDragging(true)
            }}
            onDragOver={(event) => event.preventDefault()}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setIsDragging(false)
              loadFile(event.dataTransfer.files?.[0])
            }}
          >
            <div className="bg-background mb-5 flex size-16 items-center justify-center rounded-2xl border shadow-sm transition-transform group-hover:-translate-y-1">
              <Upload className="size-6" />
            </div>
            <h2 className="text-xl font-semibold">Drop an image here</h2>
            <p className="text-muted-foreground mt-2 max-w-sm text-sm">
              Or click to browse. Your image stays on this device and is never uploaded.
            </p>
            <span className="bg-background text-muted-foreground mt-5 rounded-full border px-3 py-1 text-xs">
              PNG, JPEG, WebP, GIF
            </span>
            {error && <p className="text-destructive mt-4 text-sm">{error}</p>}
          </button>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <Card className="overflow-hidden shadow-sm">
            <CardHeader className="flex-row items-center justify-between space-y-0 border-b py-4">
              <div className="min-w-0">
                <CardTitle className="truncate text-sm">{fileName}</CardTitle>
                <CardDescription className="mt-1">
                  {image.naturalWidth} × {image.naturalHeight} source
                </CardDescription>
              </div>
              <div className="bg-muted/50 text-muted-foreground rounded-md border px-2.5 py-1 font-mono text-xs">
                {width} × {height}
              </div>
            </CardHeader>
            <CardContent className="bg-muted/40 flex min-h-[620px] items-center justify-center p-6 sm:p-10">
              <div
                className="flex max-h-[680px] max-w-full items-center justify-center overflow-hidden rounded-md shadow-2xl ring-1 ring-black/10"
                style={{ aspectRatio: `${width} / ${height}` }}
              >
                <canvas
                  ref={canvasRef}
                  className="block h-auto max-h-[680px] max-w-full bg-white object-contain"
                  style={{ aspectRatio: `${width} / ${height}` }}
                />
              </div>
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Canvas</CardTitle>
                <CardDescription>Choose a preset or enter exact pixels.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  {aspectPresets.map((preset) => {
                    const isActive = activePreset?.ratio === preset.ratio
                    return (
                      <button
                        key={preset.ratio}
                        type="button"
                        onClick={() => {
                          setWidth(preset.width)
                          setHeight(preset.height)
                        }}
                        className={cn(
                          'hover:bg-muted relative rounded-lg border px-1 py-2.5 text-center transition-colors',
                          isActive &&
                            'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
                        )}
                      >
                        {isActive && <Check className="absolute top-1 right-1 size-3" />}
                        <span className="block text-xs font-semibold">{preset.ratio}</span>
                        <span
                          className={cn(
                            'mt-0.5 block text-[10px]',
                            isActive ? 'text-primary-foreground/70' : 'text-muted-foreground'
                          )}
                        >
                          {preset.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="canvas-width" className="text-muted-foreground text-xs">
                      Width
                    </Label>
                    <Input
                      id="canvas-width"
                      type="number"
                      min={1}
                      max={8000}
                      value={width}
                      onChange={(event) => setWidth(clampDimension(Number(event.target.value)))}
                    />
                  </div>
                  <span className="text-muted-foreground pb-2 text-xs">×</span>
                  <div className="space-y-1.5">
                    <Label htmlFor="canvas-height" className="text-muted-foreground text-xs">
                      Height
                    </Label>
                    <Input
                      id="canvas-height"
                      type="number"
                      min={1}
                      max={8000}
                      value={height}
                      onChange={(event) => setHeight(clampDimension(Number(event.target.value)))}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-base">Fill method</CardTitle>
                <CardDescription>How should the image fill the new ratio?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {fillModes.map((mode) => {
                  const Icon = mode.icon
                  const isActive = fillMode === mode.id
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setFillMode(mode.id)}
                      className={cn(
                        'hover:bg-muted/60 flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors',
                        isActive && 'border-primary bg-muted/60 ring-primary ring-1'
                      )}
                    >
                      <span className="bg-background ring-border flex size-9 shrink-0 items-center justify-center rounded-md shadow-sm ring-1">
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">{mode.title}</span>
                        <span className="text-muted-foreground block truncate text-xs">
                          {mode.description}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'flex size-4 items-center justify-center rounded-full border',
                          isActive && 'border-primary bg-primary text-primary-foreground'
                        )}
                      >
                        {isActive && <Check className="size-2.5" />}
                      </span>
                    </button>
                  )
                })}

                {fillMode === 'contain' && (
                  <div className="flex items-center justify-between pt-2">
                    <Label htmlFor="background-color" className="text-sm">
                      Background color
                    </Label>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-mono text-xs uppercase">
                        {background}
                      </span>
                      <input
                        id="background-color"
                        type="color"
                        value={background}
                        onChange={(event) => setBackground(event.target.value)}
                        className="size-8 cursor-pointer rounded border bg-transparent p-0.5"
                      />
                    </div>
                  </div>
                )}

                {(fillMode === 'cover' || fillMode === 'blur') && (
                  <div className="space-y-3 pt-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="horizontal-focus" className="text-muted-foreground text-xs">
                        Horizontal focus
                      </Label>
                      <span className="font-mono text-xs">{focusX}%</span>
                    </div>
                    <input
                      id="horizontal-focus"
                      type="range"
                      min={0}
                      max={100}
                      value={focusX}
                      onChange={(event) => setFocusX(Number(event.target.value))}
                      className="accent-foreground w-full"
                    />
                    <div className="flex items-center justify-between">
                      <Label htmlFor="vertical-focus" className="text-muted-foreground text-xs">
                        Vertical focus
                      </Label>
                      <span className="font-mono text-xs">{focusY}%</span>
                    </div>
                    <input
                      id="vertical-focus"
                      type="range"
                      min={0}
                      max={100}
                      value={focusY}
                      onChange={(event) => setFocusY(Number(event.target.value))}
                      className="accent-foreground w-full"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardContent className="space-y-4 pt-6">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="format" className="text-muted-foreground text-xs">
                      Format
                    </Label>
                    <select
                      id="format"
                      value={format}
                      onChange={(event) => setFormat(event.target.value as OutputFormat)}
                      className="border-input focus:ring-ring flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm outline-none focus:ring-1"
                    >
                      <option value="image/jpeg">JPEG</option>
                      <option value="image/png">PNG</option>
                      <option value="image/webp">WebP</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <Label htmlFor="quality" className="text-muted-foreground text-xs">
                        Quality
                      </Label>
                      <span className="text-muted-foreground text-xs">{quality}%</span>
                    </div>
                    <input
                      id="quality"
                      type="range"
                      min={20}
                      max={100}
                      value={quality}
                      disabled={format === 'image/png'}
                      onChange={(event) => setQuality(Number(event.target.value))}
                      className="accent-foreground h-9 w-full disabled:opacity-40"
                    />
                  </div>
                </div>
                <Button className="w-full" size="lg" onClick={downloadImage}>
                  <Download /> Export image
                </Button>
                <Button variant="ghost" className="w-full" size="sm" onClick={reset}>
                  <RefreshCcw /> Reset settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
