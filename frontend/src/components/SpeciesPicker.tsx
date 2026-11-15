import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { listSpecies, type Species } from '../api/plants'
import { useDebounce } from '../hooks/useDebounce'

type Props = {
  value: Species | null
  onChange: (species: Species | null) => void
}

function rangeLabel(species: Species): string {
  return species.moisture_min_pct != null && species.moisture_max_pct != null
    ? `${species.moisture_min_pct}–${species.moisture_max_pct} %`
    : 'no moisture range'
}

export default function SpeciesPicker({ value, onChange }: Props) {
  const [text, setText] = useState('')
  const search = useDebounce(text.trim(), 300)

  const { data: results, isFetching, isError } = useQuery({
    queryKey: ['species', 'search', search],
    queryFn: () => listSpecies(search, 10),
    enabled: !value && search.length >= 2,
    placeholderData: keepPreviousData,
  })

  const waiting = text.trim() !== search
  const showResults = !value && text.trim().length >= 2

  if (value) {
    return (
      <div className="mt-1 flex items-center justify-between rounded border border-green-300 bg-green-50 p-2">
        <div className="text-sm">
          <p className="font-medium text-green-900">{value.common_name}</p>
          <p className="text-gray-600">
            {value.scientific_name ?? 'no scientific name'} · {rangeLabel(value)}
          </p>
        </div>
        <div className="flex gap-3 text-sm">
          <button type="button" onClick={() => { onChange(null); setText('') }}
            className="text-green-700 underline">
            Change
          </button>
          <button type="button" onClick={() => onChange(null)}
            className="text-red-600 underline">
            Remove
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-1">
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type at least 2 letters, e.g. lav or Ocimum"
        className="w-full rounded border border-gray-300 p-2"
      />

      {showResults && (
        <ul className="mt-1 max-h-60 overflow-auto rounded border border-gray-200 bg-white">
          {(waiting || isFetching) && !results && (
            <li className="p-2 text-sm text-gray-500">Searching…</li>
          )}
          {isError && (
            <li className="p-2 text-sm text-red-600">Search failed. Try again.</li>
          )}
          {!waiting && !isFetching && !isError && results?.length === 0 && (
            <li className="p-2 text-sm text-gray-600">
              No species found. You can leave the species empty and set your own moisture range.
            </li>
          )}
          {results?.map((species) => (
            <li key={species.id}>
              <button
                type="button"
                onClick={() => { onChange(species); setText('') }}
                className="block w-full p-2 text-left hover:bg-green-50"
              >
                <span className="font-medium text-gray-900">{species.common_name}</span>
                <span className="block text-xs text-gray-600">
                  {species.scientific_name ?? 'no scientific name'} · {rangeLabel(species)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}