export function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="state-box state-loading">
      <div className="spinner" />
      <p>{label}</p>
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <div className="state-box state-error">
      <p>{message}</p>
      {onRetry && (
        <button className="btn btn-secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ message = 'No data found.' }) {
  return (
    <div className="state-box state-empty">
      <p>{message}</p>
    </div>
  );
}
