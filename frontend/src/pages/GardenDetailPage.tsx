
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createPlant, deletePlant, getGarden, listPlants, updatePlant,
  type Plant, type PlantInput,
} from '../api/plants'
import PlantCard from '../components/PlantCard'
import PlantForm from '../components/PlantForm'

type IconProps = { className?: string }

const LeafIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M5 19c0-8 5-14 15-14 0 10-6 15-13 15-1 0-2 0-2-1z" />
  </svg>
)

const PinIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
    className={className} aria-hidden="true">
    <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
)

const PlantIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
    className={className} aria-hidden="true">
    <path d="M12 21v-9" />
    <path d="M12 15C5 15 4 10 4 5c5 0 9 2 8 10z" />
    <path d="M12 17c0-5 3-8 8-8 0 5-2 9-8 9" />
  </svg>
)

function PlantSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-green-900/10 animate-pulse">
      <div className="h-28 bg-green-100" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-2/3 rounded bg-gray-200" />
        <div className="h-4 w-1/2 rounded bg-gray-100" />
        <div className="h-4 w-1/3 rounded bg-gray-100" />
      </div>
    </div>
  )
}

export default function GardenDetailPage() {
  const params = useParams()
  const gardenId = Number(params.gardenId)
  const validId = Number.isInteger(gardenId) && gardenId > 0

  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<Plant | 'new' | null>(null)

  const gardenQuery = useQuery({
    queryKey: ['garden', gardenId],
    queryFn: () => getGarden(gardenId),
    enabled: validId,
    retry: false,
  })

  const plantsQuery = useQuery({
    queryKey: ['plants', gardenId],
    queryFn: () => listPlants(gardenId),
    enabled: validId && gardenQuery.isSuccess,
  })

  const save = useMutation({
    mutationFn: (input: PlantInput) =>
      editing !== null && editing !== 'new'
        ? updatePlant(editing.id, input)
        : createPlant(gardenId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['plants', gardenId] })
      setEditing(null)
    },
  })

  const remove = useMutation({
    mutationFn: deletePlant,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['plants', gardenId] }),
  })

  function open(target: Plant | 'new') {
    save.reset()
    setEditing(target)
  }

  function confirmDelete(plant: Plant) {
    if (window.confirm(`Delete "${plant.nickname}"?`)) {
      remove.mutate(plant.id)
    }
  }

  if (!validId || gardenQuery.isError) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <div className="rounded-2xl border border-red-100 bg-white p-8 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900">
            Garden not found
          </h2>
          <p className="mt-2 text-gray-600">
            This garden doesn't exist or could not be loaded.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex font-semibold text-green-700 hover:text-green-900"
          >
            ← Back to my gardens
          </Link>
        </div>
      </div>
    )
  }

  if (gardenQuery.isLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
        <div className="h-48 animate-pulse rounded-3xl bg-green-100" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map(i => <PlantSkeleton key={i} />)}
        </div>
      </div>
    )
  }

  const garden = gardenQuery.data!
  const plants = plantsQuery.data ?? []
  const hasLocation =
    garden.latitude !== null && garden.longitude !== null

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6">

      {/* Breadcrumb */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-green-700 transition hover:text-green-900"
      >
        <span aria-hidden="true">←</span>
        My gardens
      </Link>

      {/* Garden hero */}
      <section
        className="relative overflow-hidden rounded-3xl p-6 text-white shadow-sm sm:p-8"
        style={{
          backgroundImage: 'linear-gradient(120deg, #14352A, #2D6A4F 60%, #52B788)',
        }}
      >
        <LeafIcon className="absolute -bottom-16 -right-8 h-72 w-72 text-white/10" />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-sm backdrop-blur">
              Garden overview
            </span>

            <span className="rounded-full bg-white/15 px-3 py-1 text-sm backdrop-blur">
              {plantsQuery.isSuccess
                ? `${plants.length} ${plants.length === 1 ? 'plant' : 'plants'}`
                : 'Loading plants…'}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur">
                <LeafIcon className="h-7 w-7" />
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {garden.name}
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-green-50/90 sm:text-base">
                Manage your plants and keep track of their growing environment.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-sm text-white backdrop-blur">
                  <PinIcon className="h-4 w-4" />
                  {hasLocation
                    ? `${garden.latitude!.toFixed(4)}, ${garden.longitude!.toFixed(4)}`
                    : 'No location set'}
                </span>

                {garden.timezone && (
                  <span className="rounded-full bg-white/15 px-3 py-2 text-sm text-white backdrop-blur">
                    {garden.timezone}
                  </span>
                )}
              </div>
            </div>

            {editing === null && (
              <button
                onClick={() => open('new')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-green-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-green-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span className="text-xl leading-none">+</span>
                Add a plant
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Plant form */}
      {editing !== null && (
        <PlantForm
          key={editing === 'new' ? 'new' : editing.id}
          initial={editing === 'new' ? undefined : editing}
          busy={save.isPending}
          error={save.error?.message ?? null}
          onSubmit={(data) => save.mutate(data)}
          onCancel={() => setEditing(null)}
        />
      )}

      {/* Plants section */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-green-700">
              Your collection
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-green-950">
              Plants in this garden
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Manage and monitor the plants in your garden.
            </p>
          </div>

          {plantsQuery.isSuccess && (
            <span className="rounded-full bg-green-50 px-3 py-1.5 text-sm font-medium text-green-800">
              {plants.length} {plants.length === 1 ? 'plant' : 'plants'}
            </span>
          )}
        </div>

        {/* Loading */}
        {plantsQuery.isLoading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map(i => <PlantSkeleton key={i} />)}
          </div>
        )}

        {/* Error messages */}
        {plantsQuery.error && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            Could not load plants: {plantsQuery.error.message}
          </p>
        )}

        {remove.error && (
          <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            {remove.error.message}
          </p>
        )}

        {/* Empty state */}
        {plantsQuery.isSuccess && plants.length === 0 && editing === null && (
          <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-green-200 bg-white/70 px-6 py-14 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-green-100 text-green-700">
              <PlantIcon className="h-9 w-9" />
            </div>

            <h3 className="mt-5 text-xl font-semibold text-green-950">
              No plants in this garden yet
            </h3>

            <p className="mt-2 max-w-sm text-gray-600">
              Start building your collection by adding your first plant.
              You will be able to manage and monitor it here.
            </p>

            <button
              onClick={() => open('new')}
              className="mt-6 rounded-xl bg-green-700 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-green-800"
            >
              + Add your first plant
            </button>
          </div>
        )}

        {/* Plant cards */}
        {plants.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {plants.map(plant => (
              <PlantCard
                key={plant.id}
                plant={plant}
                onEdit={() => open(plant)}
                onDelete={() => confirmDelete(plant)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
