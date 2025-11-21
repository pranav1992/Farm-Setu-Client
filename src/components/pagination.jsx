export default function Pagination({ next, previous, onNavigate, disabled }) {
  return (
    <div className="flex gap-4 justify-center mt-6">
      <button
        className="px-4 py-2 rounded bg-blue-600 text-white disabled:bg-gray-400"
        disabled={disabled || !previous}
        onClick={() => onNavigate(previous)}
      >
        Previous
      </button>

      <button
        className="px-4 py-2 rounded bg-blue-600 text-white disabled:bg-gray-400"
        disabled={disabled || !next}
        onClick={() => onNavigate(next)}
      >
        Next
      </button>
    </div>
  );
}
