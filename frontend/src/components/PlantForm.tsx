
import { useState, type FormEvent } from 'react'
import type { Plant, PlantInput, Species } from '../api/plants'
import SpeciesPicker from './SpeciesPicker'

type Props = {
  initial?: Plant
  busy: boolean
  error: string | null
  onSubmit: (data: PlantInput) => void
  onCancel: () => void
}

type IconProps = { className?: string }

const LeafIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor"
    className={className} aria-hidden="true">
    <path d="M5 19c0-8 5-14 15-14 0 10-6 15-13 15-1 0-2 0-2-1z" />
  </svg>
)

const DropletIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} aria-hidden="true">
    <path d="M12 3C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-12z" />
  </svg>
)

const CalendarIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} aria-hidden="true">
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 11h18" />
  </svg>
)

const NotesIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6M8 13h8M8 17h8" />
  </svg>
)

function toNumber(value: string): number | null {
  return value.trim() === '' ? null : Number(value)
}

export default function PlantForm({
  initial,
  busy,
  error,
  onSubmit,
  onCancel,
}: Props) {
  const [nickname, setNickname] = useState(initial?.nickname ?? '')
  const [species, setSpecies] = useState<Species | null>(initial?.species ?? null)
  const [plantedOn, setPlantedOn] = useState(initial?.planted_on ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [minOverride, setMinOverride] = useState(
    initial?.moisture_min_override?.toString() ?? ''
  )
  const [maxOverride, setMaxOverride] = useState(
    initial?.moisture_max_override?.toString() ?? ''
  )
  const [localError, setLocalError] = useState<string | null>(null)

  const speciesRange =
    species?.moisture_min_pct != null &&
    species?.moisture_max_pct != null
      ? `${species.moisture_min_pct}–${species.moisture_max_pct}%`
      : null

  function handleSubmit(event: FormEvent) {
    event.preventDefault()

    const min = toNumber(minOverride)
    const max = toNumber(maxOverride)

    if (Number.isNaN(min) || Number.isNaN(max)) {
      return setLocalError('Moisture values must be numbers')
    }

    if ((min === null) !== (max === null)) {
      return setLocalError(
        'Set both the minimum and the maximum, or leave both empty'
      )
    }

    if (min !== null && max !== null) {
      if (min < 0 || max > 100) {
        return setLocalError('Moisture must be between 0 and 100')
      }

      if (min >= max) {
        return setLocalError(
          'The minimum must be lower than the maximum'
        )
      }
    }

    setLocalError(null)

    onSubmit({
      nickname: nickname.trim(),
      species_id: species?.id ?? null,
      planted_on: plantedOn || null,
      notes: notes.trim() || null,
      moisture_min_override: min,
      moisture_max_override: max,
    })
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-green-300 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10'

  const labelClass = 'block text-sm font-semibold text-gray-700'

  return (
    <form onSubmit={handleSubmit} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-green-900/10">

      {/* Header */}
      <div
        className="relative overflow-hidden px-5 py-5 text-white sm:px-7"
        style={{
          backgroundImage: 'linear-gradient(120deg, #14352A, #2D6A4F 65%, #40916C)',
        }}
      >
        <LeafIcon className="absolute -right-5 -top-8 h-36 w-36 text-white/10" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <LeafIcon className="h-6 w-6" />
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-green-100">
              Plant management
            </p>
            <h2 className="mt-0.5 text-xl font-bold">
              {initial ? 'Edit plant' : 'Add a new plant'}
            </h2>
          </div>
        </div>

        <p className="relative mt-3 max-w-lg text-sm text-green-50/80">
          {initial
            ? 'Update your plant information and growing preferences.'
            : 'Add a plant to your garden and configure its growing preferences.'}
        </p>
      </div>

      {/* Form body */}
      <div className="space-y-7 p-5 sm:p-7">

        {/* Basic information */}
        <section>
          <div className="mb-4">
            <h3 className="font-bold text-green-950">
              Basic information
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Tell us a little about your plant.
            </p>
          </div>

          <div className="space-y-5">
            <label className={labelClass}>
              Plant nickname
              <input
                required
                maxLength={100}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="e.g. Balcony lavender"
                className={inputClass}
              />
            </label>

            <div>
              <label className={labelClass}>
                Species <span className="font-normal text-gray-400">(optional)</span>
              </label>

              <div className="mt-2">
                <SpeciesPicker value={species} onChange={setSpecies} />
              </div>
            </div>

            <label className={labelClass}>
              <span className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-green-700" />
                Planted on <span className="font-normal text-gray-400">(optional)</span>
              </span>

              <input
                type="date"
                value={plantedOn}
                onChange={(e) => setPlantedOn(e.target.value)}
                className={inputClass}
              />
            </label>
          </div>
        </section>

        <div className="border-t border-gray-100" />

        {/* Moisture settings */}
        <section>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-800">
              <DropletIcon className="h-5 w-5" />
            </div>

            <div>
              <h3 className="font-bold text-green-950">
                Soil moisture preferences
              </h3>
              <p className="text-sm text-gray-500">
                Define the ideal moisture range for this plant.
              </p>
            </div>
          </div>

          <fieldset className="rounded-2xl border border-green-100 bg-green-50/60 p-4 sm:p-5">
            <legend className="sr-only">Custom soil moisture range</legend>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-green-950">
                Custom moisture range
              </span>

              <span className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-green-800 ring-1 ring-green-200">
                Optional
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={labelClass}>
                Minimum moisture
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={minOverride}
                    onChange={(e) => setMinOverride(e.target.value)}
                    placeholder="e.g. 30"
                    className={`${inputClass} pr-10`}
                  />
                  <span className="absolute right-4 top-1/2 mt-1 -translate-y-1/2 text-sm text-gray-400">
                    %
                  </span>
                </div>
              </label>

              <label className={labelClass}>
                Maximum moisture
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={maxOverride}
                    onChange={(e) => setMaxOverride(e.target.value)}
                    placeholder="e.g. 50"
                    className={`${inputClass} pr-10`}
                  />
                  <span className="absolute right-4 top-1/2 mt-1 -translate-y-1/2 text-sm text-gray-400">
                    %
                  </span>
                </div>
              </label>
            </div>

            <div className="mt-4 flex gap-2 rounded-xl bg-white/80 p-3">
              <div className="mt-0.5 text-green-700">
                <DropletIcon className="h-4 w-4" />
              </div>

              <p className="text-xs leading-relaxed text-gray-600">
                {speciesRange
                  ? `Leave both fields empty to use the species estimate (${speciesRange}). This is a starting value, not a measured reading.`
                  : 'Leave both fields empty if you do not know the ideal range yet. Without a species estimate or custom range, this plant will have no moisture target.'}
              </p>
            </div>
          </fieldset>
        </section>

        <div className="border-t border-gray-100" />

        {/* Notes */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <NotesIcon className="h-5 w-5 text-green-700" />
            <h3 className="font-bold text-green-950">
              Additional notes
              <span className="ml-2 text-sm font-normal text-gray-400">
                (optional)
              </span>
            </h3>
          </div>

          <textarea
            rows={4}
            maxLength={2000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add details about your plant, its location, watering habits, or anything worth remembering..."
            className={`${inputClass} resize-y`}
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {notes.length}/2000 characters
          </p>
        </section>

        {/* Errors */}
        {(localError || error) && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {localError ?? error}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-green-900 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {busy ? 'Saving…' : initial ? 'Save changes' : 'Create plant'}
            {!busy && <span aria-hidden="true">→</span>}
          </button>
        </div>

      </div>
    </form>
  )
}
