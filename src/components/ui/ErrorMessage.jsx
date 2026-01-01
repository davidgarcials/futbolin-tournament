export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="card max-w-md w-full text-center">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-red-400 mb-2">Error</h2>
        <p className="text-gray-300 mb-6">{message}</p>
        {onRetry && (
          <button onClick={onRetry} className="btn-primary">
            Intentar de nuevo
          </button>
        )}
      </div>
    </div>
  )
}
