import type { Plant } from '../api/plants'

type Props = {
  plant: Plant
  onEdit: () => void
  onDelete: () => void
}

export default function PlantCard({ plant, onEdit, onDelete }: Props) {
  const hasTarget = plant.target_moisture_min !== null && plant.target_moisture_max !== null
  const isCustom = plant.moisture_min_override !== null

  return (
    <div className="rounded-xl bg-white p-4 shadow">
      <h3 className="text-lg font-semibold text-green-900">{plant.nickname}</h3>

      <p className="text-sm text-gray-600">
        {plant.species
          ? `${plant.species.common_name}${
              plant.species.scientific_name ? ` · ${plant.species.scientific_name}` : ''
            }`
          : 'No species chosen'}
      </p>

      {hasTarget ? (
        <p className="mt-2 text-sm text-gray-800">
          Target soil moisture:{' '}
          <span className="font-semibold">
            {plant.target_moisture_min}–{plant.target_moisture_max} %
          </span>{' '}
          <span className="text-xs text-gray-500">
            ({isCustom ? 'custom' : 'species estimate'})
          </span>
        </p>
      ) : (
        <p className="mt-2 rounded bg-amber-50 p-2 text-sm text-amber-800">
          No moisture range yet. Edit this plant to set your own.
        </p>
      )}

      {plant.planted_on && (
        <p className="mt-1 text-xs text-gray-500">Planted on {plant.planted_on}</p>
      )}
      {plant.notes && <p className="mt-2 text-sm text-gray-700">{plant.notes}</p>}

      <div className="mt-3 flex gap-3 text-sm">
        <button onClick={onEdit} className="text-green-700 underline">Edit</button>
        <button onClick={onDelete} className="text-red-600 underline">Delete</button>
      </div>
    </div>
  )
}