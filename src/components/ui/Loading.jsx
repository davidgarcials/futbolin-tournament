export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-accent-blue mb-4"></div>
        <p className="text-gray-300 text-lg">Cargando torneo...</p>
      </div>
    </div>
  )
}
