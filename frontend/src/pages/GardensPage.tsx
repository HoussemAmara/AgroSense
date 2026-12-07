
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  createGarden,
  deleteGarden,
  listGardens,
  updateGarden,
  type Garden,
  type GardenInput,
} from '../api/gardens'
import GardenForm from '../components/GardenForm'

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

const PinIcon = ({ className }: IconProps) => (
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
    <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
)

const ClockIcon = ({ className }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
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

// Each garden gets one of these banners, chosen from its id.
const PALETTES = [
  ['#1B4332', '#40916C'],
  ['#2D6A4F', '#74C69D'],
  ['#14532D', '#4D9078'],
  ['#1F5F5B', '#6BB8A5'],
  ['#3A5A40', '#A3B18A'],
]

function GardenCard({
  garden,
  onEdit,
  onDelete,
}: {
  garden: Garden
  onEdit: () => void
  onDelete: () => void
}) {
  const [from, to] = PALETTES[garden.id % PALETTES.length]
  const hasLocation =
    garden.latitude !== null && garden.longitude !== null

  const created = new Date(garden.created_at).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

  const iconButton =
    'relative z-10 flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 text-white backdrop-blur transition hover:bg-white/35 focus-visible:outline-2 focus-visible:outline-white'

  return (
    <article className="group relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-green-900/10 transition hover:shadow-lg motion-safe:hover:-translate-y-1 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-green-600">
      <div
        className="relative h-28"
        style={{
          backgroundImage: `linear-gradient(135deg, ${from}, ${to})`,
        }}
      >
        <LeafIcon className="absolute -right-5 -top-6 h-36 w-36 text-white/15" />

        <div className="absolute bottom-3 left-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white backdrop-blur">
          <LeafIcon className="h-5 w-5" />
        </div>

        <div className="absolute right-3 top-3 flex gap-1.5">
          <button
            onClick={onEdit}
            className={iconButton}
            aria-label={`Edit ${garden.name}`}
            title="Edit"
          >
            <PencilIcon className="h-4 w-4" />
          </button>

          <button
            onClick={onDelete}
            className={iconButton}
            aria-label={`Delete ${garden.name}`}
            title="Delete"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="p-4">
        <h2 className="text-lg font-semibold text-green-950">
          <Link
            to={`/gardens/${garden.id}`}
            className="outline-none after:absolute after:inset-0"
          >
            {garden.name}
          </Link>
        </h2>

        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-green-900">
            <PinIcon className="h-3.5 w-3.5" />
            {hasLocation
              ? `${garden.latitude!.toFixed(2)}, ${garden.longitude!.toFixed(2)}`
              : 'No location set'}
          </span>

          {garden.timezone && (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 text-sky-900">
              <ClockIcon className="h-3.5 w-3.5" />
              {garden.timezone}
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-gray-500">Created {created}</span>

          <span className="font-semibold text-green-800 transition motion-safe:group-hover:translate-x-0.5">
            Open garden →
          </span>
        </div>
      </div>
    </article>
  )
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-green-900/10 motion-safe:animate-pulse">
      <div className="h-28 bg-green-100" />

      <div className="space-y-3 p-4">
        <div className="h-5 w-2/3 rounded bg-gray-200" />
        <div className="h-4 w-1/2 rounded bg-gray-100" />
        <div className="h-4 w-1/3 rounded bg-gray-100" />
      </div>
    </div>
  )
}

export default function GardensPage() {
  const queryClient = useQueryClient()

  const [editing, setEditing] = useState<Garden | 'new' | null>(null)

  const {
    data: gardens,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['gardens'],
    queryFn: listGardens,
  })

  const save = useMutation({
    mutationFn: (input: GardenInput) =>
      editing !== null && editing !== 'new'
        ? updateGarden(editing.id, input)
        : createGarden(input),

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gardens'] })
      setEditing(null)
    },
  })

  const remove = useMutation({
    mutationFn: deleteGarden,

    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['gardens'] }),
  })

  function open(target: Garden | 'new') {
    save.reset()
    setEditing(target)
  }

  function confirmDelete(garden: Garden) {
    if (window.confirm(`Delete "${garden.name}" and all its plants?`)) {
      remove.mutate(garden.id)
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6">

      {/* Garden hero */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 text-white sm:p-8"
        style={{
          backgroundImage:
            'linear-gradient(120deg, #14352A, #2D6A4F 60%, #52B788)',
        }}
      >
        <LeafIcon className="absolute -bottom-14 -right-10 h-64 w-64 text-white/10" />

        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            {gardens && (
              <span className="mb-3 inline-block rounded-full bg-white/15 px-3 py-1 text-sm backdrop-blur">
                {gardens.length} {gardens.length === 1 ? 'garden' : 'gardens'}
              </span>
            )}

            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              My gardens
            </h1>

            <p className="mt-2 max-w-md text-green-50/90">
              Organize your gardens, then add the plants you want to monitor.
            </p>
          </div>

          {editing === null && (
            <button
              onClick={() => open('new')}
              className="rounded-xl bg-white px-5 py-2.5 font-semibold text-green-900 shadow transition hover:bg-green-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              + New garden
            </button>
          )}
        </div>
      </section>

      {/* Garden form - displayed directly below the hero */}
      {editing !== null && (
        <GardenForm
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? undefined : editing}
          busy={save.isPending}
          error={save.error?.message ?? null}
          onSubmit={(data) => save.mutate(data)}
          onCancel={() => setEditing(null)}
        />
      )}

      {/* Error messages */}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
        >
          Could not load gardens: {error.message}
        </p>
      )}

      {remove.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"
        >
          {remove.error.message}
        </p>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {gardens?.length === 0 && editing === null && (
        <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-green-300 bg-white/60 px-6 py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
            <LeafIcon className="h-8 w-8" />
          </div>

          <h2 className="mt-4 text-xl font-semibold text-green-950">
            No gardens yet
          </h2>

          <p className="mt-1 max-w-sm text-gray-600">
            Create your first garden to start adding plants and tracking their
            moisture.
          </p>

          <button
            onClick={() => open('new')}
            className="mt-5 rounded-xl bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800"
          >
            Create a garden
          </button>
        </div>
      )}

      {/* Garden cards */}
      {gardens && gardens.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gardens.map((garden) => (
            <GardenCard
              key={garden.id}
              garden={garden}
              onEdit={() => open(garden)}
              onDelete={() => confirmDelete(garden)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
