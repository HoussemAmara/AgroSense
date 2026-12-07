
import { useEffect, useMemo, useState } from 'react'
import MoistureChart, {
  type DashboardPlant,
} from '../components/MoistureChart'
import { listGardens } from '../api/gardens'
import { listPlants } from '../api/plants'
import { listPlantMoistureReadings } from '../api/plantMoistureReadings'

type Range = '24h' | '7d' | '30d'
type Status = 'ok' | 'dry' | 'wet' | 'none'

type GardenInfo = {
  id: number
  name: string
}

type DashboardPlantData = DashboardPlant & {
  gardenId: number
}

const ALERT_ORDER: Status[] = ['dry', 'none', 'wet', 'ok']

const RANGES: [Range, string][] = [
  ['24h', '24 heures'],
  ['7d', '7 jours'],
  ['30d', '30 jours'],
]

const STATUS: Record<
  Status,
  { label: string; text: string; hex: string; advice: string }
> = {
  ok: {
    label: '✓ Normal',
    text: 'text-emerald-700',
    hex: '#2E7D4F',
    advice: 'Aucune action nécessaire.',
  },
  dry: {
    label: '▼ Trop sec',
    text: 'text-red-700',
    hex: '#B4432B',
    advice: 'Arrosage conseillé aujourd’hui.',
  },
  wet: {
    label: '▲ Trop humide',
    text: 'text-sky-700',
    hex: '#2B78B0',
    advice: 'Laissez le sol sécher avant d’arroser.',
  },
  none: {
    label: '○ Sans données',
    text: 'text-gray-500',
    hex: '#6F7A74',
    advice: 'Vérifiez l’alimentation et la connexion du capteur.',
  },
}

function LeafIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M5 19c0-8 5-14 15-14 0 10-6 15-13 15-1 0-2 0-2-1z" />
    </svg>
  )
}

function DropletIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 22a7 7 0 0 0 7-7c0-4-7-13-7-13S5 11 5 15a7 7 0 0 0 7 7z" />
    </svg>
  )
}

function AlertIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M10.3 3.9 2.5 17.4A2 2 0 0 0 4.2 20h15.6a2 2 0 0 0 1.7-2.6L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4m0 3h.01" />
    </svg>
  )
}

function PlantIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 21v-9" />
      <path d="M12 15C5 15 4 10 4 5c5 0 9 2 8 10z" />
      <path d="M12 17c0-5 3-8 8-8 0 5-2 9-8 9" />
    </svg>
  )
}

function latestReading(plant: DashboardPlant) {
  return plant.readings.length
    ? plant.readings[plant.readings.length - 1]
    : null
}

function currentValue(plant: DashboardPlant): number | null {
  const latest = latestReading(plant)
  return latest ? Number(latest.moisture) : null
}

function silentHours(plant: DashboardPlant): number {
  const latest = latestReading(plant)

  if (!latest) return Infinity

  const timestamp = new Date(latest.recorded_at).getTime()

  if (!Number.isFinite(timestamp)) return Infinity

  return Math.max(0, (Date.now() - timestamp) / 3_600_000)
}

function statusOf(plant: DashboardPlant): Status {
  const current = currentValue(plant)

  if (current === null || silentHours(plant) >= 3) {
    return 'none'
  }

  if (plant.min !== null && current < plant.min) {
    return 'dry'
  }

  if (plant.max !== null && current > plant.max) {
    return 'wet'
  }

  return 'ok'
}

function formatMoisture(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(1)}%`
}

function alertText(plant: DashboardPlant): string {
  const current = currentValue(plant)

  switch (statusOf(plant)) {
    case 'dry':
      return `Humidité du sol à ${formatMoisture(current)}, sous la cible de ${plant.min} %.`

    case 'wet':
      return `Humidité du sol à ${formatMoisture(current)}, au-dessus de la cible de ${plant.max} %.`

    case 'none':
      return current === null
        ? 'Aucune mesure disponible pour cette plante.'
        : `Aucune nouvelle mesure depuis ${Math.floor(silentHours(plant))} h.`

    default:
      return 'Aucune action nécessaire.'
  }
}

function formatLastUpdate(timestamp: string | null): string {
  if (!timestamp) return 'No measurements recorded yet'

  const elapsed = Math.max(
    0,
    Math.floor((Date.now() - new Date(timestamp).getTime()) / 60_000),
  )

  if (elapsed < 1) return 'Last update just now'
  if (elapsed < 60) return `Last update ${elapsed} minutes ago`

  const hours = Math.floor(elapsed / 60)

  if (hours < 24) {
    return `Last update ${hours} hour${hours > 1 ? 's' : ''} ago`
  }

  const days = Math.floor(hours / 24)

  return `Last update ${days} day${days > 1 ? 's' : ''} ago`
}

export default function DashboardPage() {
  const [gardens, setGardens] = useState<GardenInfo[]>([])
  const [plants, setPlants] = useState<DashboardPlantData[]>([])

  const [garden, setGarden] = useState<string>('all')
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [range, setRange] = useState<Range>('24h')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load gardens, plants, and their real moisture readings.
  useEffect(() => {
    let cancelled = false

    async function loadDashboard() {
      try {
        setLoading(true)
        setError(null)

        const gardenList = await listGardens()

        const gardenResults = await Promise.all(
          gardenList.map(async (gardenItem) => ({
            garden: gardenItem,
            plants: await listPlants(gardenItem.id),
          })),
        )

        const plantResults = await Promise.all(
          gardenResults.flatMap(({ garden: gardenItem, plants: gardenPlants }) =>
            gardenPlants.map(async (plant) => {
              const readings = await listPlantMoistureReadings(plant.id)

              return {
                id: plant.id,
                gardenId: gardenItem.id,
                name: plant.nickname,
                species:
                  plant.species?.scientific_name ||
                  plant.species?.common_name ||
                  'Unknown species',
                garden: gardenItem.name,
                min: plant.target_moisture_min,
                max: plant.target_moisture_max,
                readings: [...readings].sort(
                  (a, b) =>
                    new Date(a.recorded_at).getTime() -
                    new Date(b.recorded_at).getTime(),
                ),
              } satisfies DashboardPlantData
            }),
          ),
        )

        if (cancelled) return

        setGardens(
          gardenList.map((item) => ({
            id: item.id,
            name: item.name,
          })),
        )

        setPlants(plantResults)

        setSelectedId((previous) => {
          if (
            previous !== null &&
            plantResults.some((plant) => plant.id === previous)
          ) {
            return previous
          }

          return plantResults[0]?.id ?? null
        })
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load dashboard data.',
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      cancelled = true
    }
  }, [])

  const visible = useMemo(
    () =>
      plants.filter(
        (plant) =>
          garden === 'all' || plant.gardenId === Number(garden),
      ),
    [plants, garden],
  )

  const selected =
    visible.find((plant) => plant.id === selectedId) ?? visible[0]

  const needAttention = visible.filter(
    (plant) => statusOf(plant) !== 'ok',
  )

  const alerts = [...needAttention].sort(
    (a, b) =>
      ALERT_ORDER.indexOf(statusOf(a)) -
      ALERT_ORDER.indexOf(statusOf(b)),
  )

  const selectedStatus = selected ? STATUS[statusOf(selected)] : null

  const selectedValues = selected
    ? selected.readings
        .map((reading) => Number(reading.moisture))
        .filter(Number.isFinite)
    : []

  const avg = selectedValues.length
    ? selectedValues.reduce((sum, value) => sum + value, 0) /
      selectedValues.length
    : null

  const minValue = selectedValues.length
    ? Math.min(...selectedValues)
    : null

  const maxValue = selectedValues.length
    ? Math.max(...selectedValues)
    : null

  const latestTimestamp = plants
    .flatMap((plant) => plant.readings)
    .map((reading) => reading.recorded_at)
    .sort(
      (a, b) =>
        new Date(b).getTime() - new Date(a).getTime(),
    )[0] ?? null

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
          <p className="mt-4 font-medium text-green-900">
            Loading your dashboard...
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Retrieving gardens, plants, and measurements.
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl p-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-bold text-red-900">
            Unable to load dashboard
          </h2>
          <p className="mt-2 text-sm text-red-700">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6">

      {/* Dashboard hero */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 text-white shadow-sm sm:p-8"
        style={{
          backgroundImage:
            'linear-gradient(120deg, #14352A, #2D6A4F 60%, #52B788)',
        }}
      >
        <LeafIcon className="absolute -bottom-16 -right-8 h-72 w-72 text-white/10" />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur">
              AgroSense dashboard
            </span>

            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-green-50">
              Live database data
            </span>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <DropletIcon className="h-7 w-7" />
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {plants.length === 0
                  ? 'Your garden starts here.'
                  : needAttention.length === 0
                    ? 'Everything looks healthy.'
                    : `${needAttention.length} plant${needAttention.length > 1 ? 's' : ''} need${needAttention.length === 1 ? 's' : ''} your attention.`}
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-green-50/90 sm:text-base">
                Monitor soil moisture, track your plants, and keep your garden
                in the right growing conditions.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur">
                <p className="text-xs text-green-100">Plants monitored</p>
                <p className="mt-1 text-3xl font-bold">{visible.length}</p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur">
                <p className="text-xs text-green-100">Need attention</p>
                <p className="mt-1 text-3xl font-bold">
                  {needAttention.length}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-green-100/90">
            <span className="h-2 w-2 rounded-full bg-green-300" />
            {formatLastUpdate(latestTimestamp)}
          </div>
        </div>
      </section>

      {/* Garden filters */}
      <section>
        <div className="mb-4">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Overview
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-green-950">
            Your gardens
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Select a garden to view its plants and moisture statistics.
          </p>
        </div>

        {gardens.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-6 text-sm text-gray-500">
            You haven't created any gardens yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { key: 'all', title: 'All gardens' },
              ...gardens.map((item) => ({
                key: String(item.id),
                title: item.name,
              })),
            ].map((item) => {
              const list = plants.filter(
                (plant) =>
                  item.key === 'all' ||
                  plant.gardenId === Number(item.key),
              )

              const alertCount = list.filter(
                (plant) => statusOf(plant) !== 'ok',
              ).length

              const values = list
                .map(currentValue)
                .filter((value): value is number => value !== null)

              const mean = values.length
                ? values.reduce((sum, value) => sum + value, 0) /
                  values.length
                : null

              const active = garden === item.key

              return (
                <button
                  key={item.key}
                  onClick={() => setGarden(item.key)}
                  aria-pressed={active}
                  className={`group rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                    active
                      ? 'border-green-700 ring-2 ring-green-700/10'
                      : 'border-gray-100 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700 transition group-hover:bg-green-100">
                      <LeafIcon className="h-6 w-6" />
                    </div>

                    {active && (
                      <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-800">
                        Selected
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-semibold text-green-950">
                    {item.title}
                  </h3>

                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      {list.length} {list.length === 1 ? 'plant' : 'plants'}
                    </span>
                    <span className="font-medium text-gray-700">
                      {alertCount} alerts
                    </span>
                  </div>

                  <div className="mt-4 border-t border-gray-100 pt-3">
                    <p className="text-xs text-gray-500">
                      Average soil moisture
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <DropletIcon className="h-4 w-4 text-green-600" />
                      <span className="text-xl font-bold text-green-900">
                        {mean === null ? '—' : `${mean.toFixed(1)}%`}
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* Alerts */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
              Notifications
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-green-950">
              Plant alerts
            </h2>
          </div>

          <span className="rounded-full bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700">
            {alerts.length} {alerts.length === 1 ? 'alert' : 'alerts'}
          </span>
        </div>

        {alerts.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-green-100 bg-green-50/70 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <LeafIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-green-900">
                All plants are doing well
              </p>
              <p className="text-sm text-green-700">
                No alerts require your attention right now.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            {alerts.map((plant) => {
              const status = STATUS[statusOf(plant)]

              return (
                <div
                  key={plant.id}
                  className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${status.hex}18`,
                        color: status.hex,
                      }}
                    >
                      <AlertIcon className="h-5 w-5" />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-gray-900">
                          {plant.name}
                        </p>
                        <span className="text-sm text-gray-400">
                          {plant.garden}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.text}`}
                          style={{ backgroundColor: `${status.hex}18` }}
                        >
                          {status.label}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-gray-600">
                        {alertText(plant)}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setGarden(String(plant.gardenId))
                      setSelectedId(plant.id)
                    }}
                    className="shrink-0 rounded-xl border border-green-200 px-4 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-50"
                  >
                    View chart →
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Plants and selected plant details */}
      <section>
        <div className="mb-4">
          <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
            Monitoring
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-green-950">
            Your plants
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Select a plant to inspect its moisture history and current status.
          </p>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center">
            <PlantIcon className="mx-auto h-10 w-10 text-green-700" />
            <p className="mt-3 font-semibold text-green-950">
              No plants in this garden
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Add a plant to start monitoring its soil moisture.
            </p>
          </div>
        ) : selected && selectedStatus ? (
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.2fr]">

            {/* Plant list */}
            <div className="space-y-3">
              {visible.map((plant) => {
                const status = STATUS[statusOf(plant)]
                const current = currentValue(plant)
                const active = plant.id === selected.id

                return (
                  <button
                    key={plant.id}
                    onClick={() => setSelectedId(plant.id)}
                    aria-pressed={active}
                    className={`w-full rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:shadow-md ${
                      active
                        ? 'border-green-700 ring-2 ring-green-700/10'
                        : 'border-gray-100 hover:border-green-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
                          <PlantIcon className="h-5 w-5" />
                        </div>

                        <div>
                          <p className="font-semibold leading-tight text-green-950">
                            {plant.name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {plant.species}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-xl font-bold text-gray-900">
                          {formatMoisture(current)}
                        </p>
                        <span className={`text-xs font-semibold ${status.text}`}>
                          {status.label}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      <div className="relative h-2.5 rounded-full bg-gray-100">
                        {plant.min !== null &&
                          plant.max !== null && (
                            <div
                              className="absolute inset-y-0 rounded-full bg-emerald-500/25"
                              style={{
                                left: `${plant.min}%`,
                                width: `${plant.max - plant.min}%`,
                              }}
                            />
                          )}

                        {current !== null && (
                          <div
                            className="absolute -top-1 h-[18px] w-1 -translate-x-1/2 rounded-full"
                            style={{
                              left: `${Math.max(0, Math.min(100, current))}%`,
                              backgroundColor: status.hex,
                            }}
                          />
                        )}
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                        <span>Target range</span>
                        <span className="font-medium text-gray-700">
                          {plant.min !== null && plant.max !== null
                            ? `${plant.min}% – ${plant.max}%`
                            : 'Not configured'}
                        </span>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Selected plant details */}
            <aside className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm lg:sticky lg:top-4">
              <div
                className="relative overflow-hidden px-5 py-5 text-white sm:px-6"
                style={{
                  backgroundImage:
                    'linear-gradient(120deg, #14352A, #2D6A4F 70%, #40916C)',
                }}
              >
                <LeafIcon className="absolute -right-5 -top-8 h-36 w-36 text-white/10" />

                <div className="relative flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="text-xs font-medium text-green-100">
                      Selected plant
                    </span>
                    <h3 className="mt-1 text-xl font-bold">
                      {selected.name}
                    </h3>
                    <p className="mt-1 text-sm text-green-100/90">
                      {selected.species} · {selected.garden}
                    </p>
                    <span className="mt-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                      {selectedStatus.label}
                    </span>
                  </div>

                  <div className="text-right">
                    <p className="text-4xl font-bold">
                      {formatMoisture(currentValue(selected))}
                    </p>
                    <p className="mt-1 text-xs text-green-100">
                      {currentValue(selected) === null
                        ? 'No measurements'
                        : silentHours(selected) >= 3
                          ? `No reading for ${Math.floor(silentHours(selected))}h`
                          : 'Current soil moisture'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 p-4 sm:p-6">
                {/* Chart controls */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-semibold text-green-950">
                      Moisture history
                    </h4>
                    <p className="text-xs text-gray-500">
                      Soil moisture over time
                    </p>
                  </div>

                  <div className="flex rounded-xl bg-gray-100 p-1">
                    {RANGES.map(([key, label]) => (
                      <button
                        key={key}
                        onClick={() => setRange(key)}
                        aria-pressed={range === key}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          range === key
                            ? 'bg-green-800 text-white shadow-sm'
                            : 'text-gray-600 hover:text-green-800'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <MoistureChart plant={selected} range={range} />

                <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-green-700" />
                    Measurements
                  </span>

                  {selected.min !== null && selected.max !== null && (
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-200" />
                      Target range: {selected.min}–{selected.max}%
                    </span>
                  )}
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">Minimum</p>
                    <p className="mt-1 text-xl font-bold text-gray-900">
                      {minValue === null ? '—' : `${minValue.toFixed(1)}%`}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-green-50 p-3">
                    <p className="text-xs text-green-700">Average</p>
                    <p className="mt-1 text-xl font-bold text-green-900">
                      {avg === null ? '—' : `${avg.toFixed(1)}%`}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-gray-50 p-3">
                    <p className="text-xs text-gray-500">Maximum</p>
                    <p className="mt-1 text-xl font-bold text-gray-900">
                      {maxValue === null ? '—' : `${maxValue.toFixed(1)}%`}
                    </p>
                  </div>
                </div>

                {/* Recommendation */}
                <div
                  className="rounded-2xl border-l-4 bg-green-50 px-4 py-3"
                  style={{ borderLeftColor: selectedStatus.hex }}
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-green-800">
                    Recommendation
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-green-950">
                    {selectedStatus.advice}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        ) : null}
      </section>
    </div>
  )
}