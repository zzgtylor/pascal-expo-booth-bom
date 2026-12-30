import { useMemo } from 'react'
import { buildQrSvgPathData, generateQrMatrix } from '../domain/qrSvgGenerator'

interface QrCodeSvgProps {
  url: string
  sizePx?: number
  darkColor?: string
  className?: string
}

export function QrCodeSvg({
  url,
  sizePx = 128,
  darkColor = '#000000',
  className = '',
}: QrCodeSvgProps) {
  const { viewBoxSize, pathData, moduleCount } = useMemo(() => {
    let matrix: boolean[][]
    try {
      matrix = generateQrMatrix(url)
    } catch {
      matrix = generateQrMatrix(url.split('?')[0] || 'https://zzgtylor.github.io/pascal-expo-booth-bom/')
    }
    const svg = buildQrSvgPathData(matrix, 4)
    return {
      viewBoxSize: svg.viewBoxSize,
      pathData: svg.pathData,
      moduleCount: matrix.length,
    }
  }, [url])

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR Code (${moduleCount}x${moduleCount})`}
      data-qr-modules={moduleCount}
      className={`rounded-md bg-white shadow-sm ${className}`}
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#ffffff" />
      <path d={pathData} fill={darkColor} />
    </svg>
  )
}
