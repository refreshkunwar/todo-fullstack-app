// components/Skeletons.jsx - grey placeholders in the shape of the content being loaded
export function TaskGridSkeleton() {
  return (
    <div className="task-grid" role="status" aria-label="Loading tasks">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="task-card skeleton-card" aria-hidden="true">
          <div className="skeleton skeleton-date" />
          <div className="skeleton-lines">
            <div className="skeleton" style={{ width: '70%', height: 18 }} />
            <div className="skeleton" />
            <div className="skeleton" style={{ width: '45%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="dashboard">
      <div className="skeleton skeleton-panel" aria-hidden="true" />
      <main><TaskGridSkeleton /></main>
    </div>
  );
}
