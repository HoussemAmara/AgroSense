
import type { Plant } from '../api/plants'

type Props = {
  plant: Plant
  onEdit: () => void
  onDelete: () => void
}

type IconProps = { className?: string }

const LeafIcon = ({ className }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M5 19c0-8 5-14 15-14 0 10-6 15-13 15-1 0-2 0-2-1z" />
  </svg>
)

const CalendarIcon = ({ className }: IconProps) => (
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
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 11h18" />
  </svg>
)

const DropletIcon = ({ className }: IconProps) => (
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
    <path d="M12 3C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-12z" />
  </svg>
)

const PencilIcon = ({ className }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 20h4L19 9l-4-4L4 16v4z" />
    <path d="M13.5 6.5l4 4" />
  </svg>
)

const TrashIcon = ({ className }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
  </svg>
)

export default function PlantCard({ plant, onEdit, onDelete }: Props) {
  const hasTarget =
    plant.target_moisture_min !== null &&
    plant.target_moisture_max !== null

  const isCustom = plant.moisture_min_override !== null

  const plantedDate = plant.planted_on
    ? new Date(`${plant.planted_on}T00:00:00`).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : null

  return (
    <article className="group relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-green-900/10 transition duration-300 hover:-translate-y-1 hover:shadow-lg">

      {/* Decorative header */}
      <div
        className="relative h-28 overflow-hidden"
        style={{
          backgroundImage: 'linear-gradient(135deg, #1B4332, #40916C)',
        }}
      >
        <LeafIcon className="absolute -right-5 -top-7 h-36 w-36 text-white/15 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" />

        <div className="absolute bottom-3 left-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur">
          <LeafIcon className="h-6 w-6" />
        </div>

        <div className="absolute right-3 top-3">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {hasTarget ? 'Moisture configured' : 'Setup needed'}
          </span>
        </div>
      </div>

      {/* Plant information */}
      <div className="p-5">

        {/* Name and species */}
        <div className="min-w-0">
          <h3 className="truncate text-xl font-bold tracking-tight text-green-950">
            {plant.nickname}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {plant.species
              ? (
                <>
                  <span className="font-medium text-green-800">
                    {plant.species.common_name}
                  </span>
                  {plant.species.scientific_name && (
                    <span className="italic text-gray-400">
                      {' · '}{plant.species.scientific_name}
                    </span>
                  )}
                </>
              )
              : 'No species selected'}
          </p>
        </div>

        {/* Moisture range */}
        <div className="mt-5 rounded-xl border border-green-100 bg-green-50/70 p-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-100 text-green-700">
              <DropletIcon className="h-4 w-4" />
            </div>

            <div>
              <p className="text-xs font-medium text-green-800">
                Target soil moisture
              </p>

              {hasTarget ? (
                <p className="mt-0.5 text-lg font-bold text-green-950">
                  {plant.target_moisture_min}–{plant.target_moisture_max}
                  <span className="ml-1 text-sm font-semibold">%</span>
                </p>
              ) : (
                <p className="mt-0.5 text-sm font-semibold text-amber-800">
                  Not configured
                </p>
              )}
            </div>
          </div>

          {hasTarget ? (
            <p className="mt-2 border-t border-green-200/70 pt-2 text-xs text-gray-500">
              {isCustom ? 'Custom moisture range' : 'Estimated from species'}
            </p>
          ) : (
            <p className="mt-2 text-xs leading-relaxed text-amber-800">
              Edit this plant to define its ideal moisture range.
            </p>
          )}
        </div>

        {/* Additional details */}
        {plantedDate && (
          <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
            <CalendarIcon className="h-4 w-4 text-green-700" />
            <span>Planted on {plantedDate}</span>
          </div>
        )}

        {plant.notes && (
          <div className="mt-4 rounded-lg bg-gray-50 p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              Notes
            </p>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-gray-700">
              {plant.notes}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4">
          <button
            onClick={onEdit}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
          >
            <PencilIcon className="h-4 w-4" />
            Edit plant
          </button>

          <button
            onClick={onDelete}
            aria-label={`Delete ${plant.nickname}`}
            title="Delete plant"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-600 transition hover:border-red-200 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>

      </div>
    </article>
  )
}
