
import { useState, type FormEvent } from 'react'
import type { Garden, GardenInput } from '../api/gardens'

type Props = {
  initial?: Garden
  busy: boolean
  error: string | null
  onSubmit: (data: GardenInput) => void
  onCancel: () => void
}

function toNumber(value: string): number | null {
  return value.trim() === '' ? null : Number(value)
}

const inputClass =
  'mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-4 focus:ring-green-600/10'

function LeafIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 19c0-8 5-14 15-14 0 10-6 15-13 15-1 0-2 0-2-1z" />
    </svg>
  )
}

function PinIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}

function ClockIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  )
}

export default function GardenForm({
  initial,
  busy,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const [name, setName] = useState(initial?.name ?? '')
  const [latitude, setLatitude] = useState(initial?.latitude?.toString() ?? '')
  const [longitude, setLongitude] = useState(initial?.longitude?.toString() ?? '')
  const [timezone, setTimezone] = useState(initial?.timezone ?? '')
  const [localError, setLocalError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const lat = toNumber(latitude)
    const lon = toNumber(longitude)

    if (Number.isNaN(lat) || Number.isNaN(lon)) {
      setLocalError('Latitude and longitude must be numbers')
      return
    }

    setLocalError(null)

    onSubmit({
      name: name.trim(),
      latitude: lat,
      longitude: lon,
      timezone: timezone.trim() || null,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-green-900/10"
    >
      {/* Form header */}
      <div
        className="relative overflow-hidden px-6 py-6 text-white sm:px-8"
        style={{
          backgroundImage:
            'linear-gradient(120deg, #14352A, #2D6A4F 60%, #52B788)',
        }}
      >
        <LeafIcon className="absolute -right-5 -top-10 h-44 w-44 text-white/10" />

        <div className="relative flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
            <LeafIcon className="h-7 w-7" />
          </div>

          <div>
            <span className="text-sm font-medium text-green-100">
              Garden settings
            </span>
            <h2 className="mt-0.5 text-2xl font-bold tracking-tight">
              {initial ? 'Edit garden' : 'Create a new garden'}
            </h2>
            <p className="mt-1 text-sm text-green-50/90">
              {initial
                ? 'Update your garden information.'
                : 'Set up a space for your plants to grow.'}
            </p>
          </div>
        </div>
      </div>

      {/* Form fields */}
      <div className="space-y-7 p-5 sm:p-8">
        {/* Basic information */}
        <section>
          <div className="mb-4">
            <h3 className="font-semibold text-green-950">
              Basic information
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Give your garden a name so you can easily identify it.
            </p>
          </div>

          <label className="block text-sm font-medium text-gray-700">
            Garden name <span className="text-red-500">*</span>
            <input
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My home garden"
              className={inputClass}
            />
          </label>
        </section>

        <div className="border-t border-gray-100" />

        {/* Location */}
        <section>
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <PinIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-green-950">
                Garden location
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Optional coordinates for location-based weather information.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-gray-700">
              Latitude
              <input
                type="number"
                step="any"
                min="-90"
                max="90"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="e.g. 36.8"
                className={inputClass}
              />
              <span className="mt-1 block text-xs text-gray-400">
                Range: -90 to 90
              </span>
            </label>

            <label className="block text-sm font-medium text-gray-700">
              Longitude
              <input
                type="number"
                step="any"
                min="-180"
                max="180"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="e.g. 10.18"
                className={inputClass}
              />
              <span className="mt-1 block text-xs text-gray-400">
                Range: -180 to 180
              </span>
            </label>
          </div>
        </section>

        <div className="border-t border-gray-100" />

        {/* Timezone */}
        <section>
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-700">
              <ClockIcon className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-semibold text-green-950">
                Timezone
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Set the local timezone for your garden.
              </p>
            </div>
          </div>

          <label className="block text-sm font-medium text-gray-700">
            Timezone
            <input
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="e.g. Africa/Tunis"
              className={inputClass}
            />
          </label>
          <p className="mt-2 text-xs text-gray-500">
            Use an IANA timezone identifier, such as Africa/Tunis.
          </p>
        </section>

        {/* Error messages */}
        {(localError || error) && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {localError ?? error}
          </p>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Create garden'}
          </button>
        </div>
      </div>
    </form>
  )
}
