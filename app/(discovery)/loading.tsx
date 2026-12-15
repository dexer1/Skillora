export default function Loading() {
  return (
    <div className="page-wrap motion-safe:animate-pulse" role="status">
      <span className="sr-only">Loading courses</span>
      <div className="h-[clamp(270px,24vw,370px)] rounded-[20px] bg-surface" />
      <div className="my-6 flex gap-3 overflow-hidden">
        {Array.from({ length: 9 }, (_, i) => <div key={i} className="h-9 w-28 shrink-0 rounded-full bg-surface" />)}
      </div>
      <div className="my-5 h-6 w-40 rounded-md bg-elevated" />
      <div className="course-grid">
        {Array.from({ length: 4 }, (_, i) => (
          <div className="rounded-2xl bg-surface pb-5" key={i}>
            <div className="aspect-video rounded-t-2xl bg-elevated" />
            <div className="m-4 h-4 w-3/4 rounded bg-elevated" />
            <div className="mx-4 h-3 w-1/3 rounded bg-elevated" />
          </div>
        ))}
      </div>
    </div>
  );
}
