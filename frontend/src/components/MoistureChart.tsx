
import { useMemo, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { Range } from '../mock/dashboard'

export type DashboardPlant = {
  id: number
  name: string
  species: string
  garden: string
  min: number | null
  max: number | null
  readings: {
    id: number
    moisture: number
    recorded_at: string
  }[]
}

type ChartPoint = {
  timestamp: number
  value: number
}

const W = 760
const H = 300
const ML = 42
const MR = 14
const MT = 12
const MB = 34

export default function MoistureChart({
  plant,
  range,
}: {
  plant: DashboardPlant
  range: Range
}) {
  const ref = useRef<SVGSVGElement>(null)
  const [hover, setHover] = useState<number | null>(null)

  const points = useMemo<ChartPoint[]>(() => {
    const now = Date.now()

    const duration =
      range === '24h'
        ? 24 * 60 * 60 * 1000
        : range === '7d'
          ? 7 * 24 * 60 * 60 * 1000
          : 30 * 24 * 60 * 60 * 1000

    const start = now - duration

    const filtered = plant.readings
      .map((reading) => ({
        timestamp: new Date(reading.recorded_at).getTime(),
        value: Number(reading.moisture),
      }))
      .filter(
        (point) =>
          Number.isFinite(point.timestamp) &&
          Number.isFinite(point.value) &&
          point.timestamp >= start &&
          point.timestamp <= now,
      )
      .sort((a, b) => a.timestamp - b.timestamp)

    if (range !== '30d') {
      return filtered
    }

    // Group the 30-day view into daily averages.
    const days = new Map<string, { sum: number; count: number }>()

    filtered.forEach((point) => {
      const date = new Date(point.timestamp)
      const key = [
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
      ].join('-')

      const current = days.get(key) ?? { sum: 0, count: 0 }

      current.sum += point.value
      current.count += 1

      days.set(key, current)
    })

    return Array.from(days.entries())
      .map(([key, value]) => {
        const [year, month, day] = key.split('-').map(Number)

        return {
          timestamp: new Date(year, month, day).getTime(),
          value: Math.round((value.sum / value.count) * 10) / 10,
        }
      })
      .sort((a, b) => a.timestamp - b.timestamp)
  }, [plant.readings, range])

  const n = points.length

  const x = (i: number) =>
    n <= 1
      ? (W + ML - MR) / 2
      : ML + ((W - ML - MR) * i) / (n - 1)

  const y = (value: number) =>
    MT + (H - MT - MB) * (1 - value / 100)

  const path = points
    .map(
      (point, i) =>
        `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(point.value).toFixed(1)}`,
    )
    .join(' ')

  const tickCount = Math.min(6, n)

  const ticks = Array.from({ length: tickCount }, (_, i) =>
    tickCount === 1
      ? 0
      : Math.round((i * (n - 1)) / (tickCount - 1)),
  )

  function formatDate(timestamp: number) {
    const date = new Date(timestamp)

    if (range === '24h') {
      return date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    }

    return date.toLocaleDateString([], {
      day: '2-digit',
      month: '2-digit',
    })
  }

  function onMove(e: PointerEvent<SVGSVGElement>) {
    if (n === 0 || !ref.current) return

    const box = ref.current.getBoundingClientRect()
    const px = ((e.clientX - box.left) / box.width) * W

    const index =
      n === 1
        ? 0
        : Math.max(
            0,
            Math.min(
              n - 1,
              Math.round(((px - ML) / (W - ML - MR)) * (n - 1)),
            ),
          )

    setHover(index)
  }

  const hoveredPoint =
    hover !== null ? points[hover] : null

  return (
    <div className="relative">
      {n === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-2xl bg-gray-50 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 22a7 7 0 0 0 7-7c0-4-7-13-7-13S5 11 5 15a7 7 0 0 0 7 7z" />
            </svg>
          </div>

          <p className="mt-3 font-semibold text-gray-800">
            No measurements available
          </p>

          <p className="mt-1 text-sm text-gray-500">
            No readings were recorded during this period.
          </p>
        </div>
      ) : (
        <>
          <svg
            ref={ref}
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full"
            role="img"
            aria-label={`Soil moisture history for ${plant.name}`}
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          >
            {[0, 25, 50, 75, 100].map((value) => (
              <g key={value}>
                <line
                  x1={ML}
                  x2={W - MR}
                  y1={y(value)}
                  y2={y(value)}
                  stroke="#D3DCD1"
                />

                <text
                  x={ML - 8}
                  y={y(value) + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="#5B6F64"
                >
                  {value}
                </text>
              </g>
            ))}

            {plant.min !== null &&
              plant.max !== null && (
                <rect
                  x={ML}
                  y={y(plant.max)}
                  width={W - ML - MR}
                  height={y(plant.min) - y(plant.max)}
                  fill="rgba(46,125,79,.15)"
                  stroke="#2E7D4F"
                  strokeOpacity=".6"
                  strokeDasharray="3 3"
                />
              )}

            {ticks.map((i) => (
              <text
                key={i}
                x={x(i)}
                y={H - 8}
                textAnchor="middle"
                fontSize="11"
                fill="#5B6F64"
              >
                {formatDate(points[i].timestamp)}
              </text>
            ))}

            <path
              d={path}
              fill="none"
              stroke="#16342A"
              strokeWidth="2.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {points.map((point, i) => (
              <circle
                key={`${point.timestamp}-${i}`}
                cx={x(i)}
                cy={y(point.value)}
                r={n < 30 ? 3.5 : 2}
                fill="#16342A"
              />
            ))}

            {hoveredPoint && hover !== null && (
              <g>
                <line
                  x1={x(hover)}
                  x2={x(hover)}
                  y1={MT}
                  y2={H - MB}
                  stroke="#5B6F64"
                  strokeDasharray="4 3"
                />

                <circle
                  cx={x(hover)}
                  cy={y(hoveredPoint.value)}
                  r="5"
                  fill="#16342A"
                />
              </g>
            )}
          </svg>

          {hoveredPoint && hover !== null && (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-green-900 px-3 py-2 text-xs text-white shadow-lg"
              style={{
                left: `${(x(hover) / W) * 100}%`,
                top: `${(y(hoveredPoint.value) / H) * 100}%`,
              }}
            >
              <p className="font-bold">{hoveredPoint.value.toFixed(1)}%</p>
              <p className="text-green-100">
                {new Date(hoveredPoint.timestamp).toLocaleString()}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
