import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { listSpecies, type Plant, type PlantInput } from '../api/plants'

type Props = {
  initial?: Plant
  busy: boolean
  error: string | null
  onSubmit: (data: PlantInput) => void
  onCancel: () => void
}

function toNumber(value: string): number | null {
  return value.trim() === '' ? null : Number(value)
}

export default function PlantForm({ initial, busy, error, onSubmit, onCancel }: Props) {
  const [nickname, setNickname] = useState(initial?.nickname ?? '')
  const [speciesId, setSpeciesId] = useState<string>(
    initial?.species ? String(initial.species.id) : '',
  )
  const [plantedOn, setPlantedOn] = useState(initial?.planted_on ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [minOverride, setMinOverride] = useState(initial?.moisture_min_override?.toString() ?? '')
  const [maxOverride, setMaxOverride] = useState(initial?.moisture_max_override?.toString() ?? '')
  const [localError, setLocalError] = useState<string | null>(null)

  const { data: speciesList } = useQuery({
    queryKey: ['species', 'all'],
    queryFn: () => listSpecies('', 50),
  })

  const selected = speciesList?.find((s) => String(s.id) === speciesId)
  const speciesRange =
    selected?.moisture_min_pct != null && selected?.moisture_max_pct != null
      ? `${selected.moisture_min_pct}–${selected.moisture_max_pct} %`
      : null

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const min = toNumber(minOverride)
    const max = toNumber(maxOverride)

    if (Number.isNaN(min) || Number.isNaN(max)) {
      return setLocalError('Moisture values must be numbers')
    }
    if ((min === null) !== (max === null)) {
      return setLocalError('Set both the minimum and the maximum, or leave both empty')
    }
    if (min !== null && max !== null) {
      if (min < 0 || max > 100) return setLocalError('Moisture must be between 0 and 100')
      if (min >= max) return setLocalError('The minimum must be lower than the maximum')
    }

    setLocalError(null)
    onSubmit({
      nickname: nickname.trim(),
      species_id: speciesId ? Number(speciesId) : null,
      planted_on: plantedOn || null,
      notes: notes.trim() || null,
      moisture_min_override: min,
      moisture_max_override: max,
    })
  }

  const input = 'mt-1 w-full rounded border border-gray-300 p-2'

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl bg-white p-4 shadow">
      <h2 className="text-lg font-bold text-green-900">
        {initial ? 'Edit plant' : 'New plant'}
      </h2>

      <label className="block text-sm font-medium text-gray-700">
        Nickname
        <input required maxLength={100} value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Balcony lavender" className={input} />
      </label>

      <label className="block text-sm font-medium text-gray-700">
        Species (optional)
        <select value={speciesId} onChange={(e) => setSpeciesId(e.target.value)} className={input}>
          <option value="">— Not chosen —</option>
          {speciesList?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.common_name}
              {s.scientific_name ? ` (${s.scientific_name})` : ''}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium text-gray-700">
          Planted on (optional)
          <input type="date" value={plantedOn}
            onChange={(e) => setPlantedOn(e.target.value)} className={input} />
        </label>
      </div>

      <fieldset className="rounded border border-gray-200 p-3">
        <legend className="px-1 text-sm font-medium text-gray-700">
          Custom soil moisture range (optional)
        </legend>
        <div className="grid grid-cols-2 gap-3">
          <label className="block text-sm text-gray-700">
            Minimum %
            <input value={minOverride} onChange={(e) => setMinOverride(e.target.value)}
              placeholder="30" className={input} />
          </label>
          <label className="block text-sm text-gray-700">
            Maximum %
            <input value={maxOverride} onChange={(e) => setMaxOverride(e.target.value)}
              placeholder="50" className={input} />
          </label>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          {speciesRange
            ? `Leave empty to use the species estimate (${speciesRange}). It is a starting value, not a measured one.`
            : 'Leave empty if you do not know yet. Without a species range or a custom one, the plant has no target.'}
        </p>
      </fieldset>

      <label className="block text-sm font-medium text-gray-700">
        Notes (optional)
        <textarea rows={3} maxLength={2000} value={notes}
          onChange={(e) => setNotes(e.target.value)} className={input} />
      </label>

      {(localError || error) && (
        <p className="text-sm text-red-600">{localError ?? error}</p>
      )}

      <div className="flex gap-2">
        <button type="submit" disabled={busy}
          className="rounded bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800 disabled:opacity-50">
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button type="button" onClick={onCancel}
          className="rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100">
          Cancel
        </button>
      </div>
    </form>
  )
}