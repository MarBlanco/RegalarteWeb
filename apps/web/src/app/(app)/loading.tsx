export default function AppLoading() {
  return (
    <div role="status" aria-label="Cargando" className="container py-16">
      <div className="mx-auto h-6 w-48 animate-pulse rounded bg-muted" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    </div>
  )
}
