import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page-wrap my-24 flex flex-col items-center gap-4 text-center">
      <p className="text-accent-text">404</p>
      <h1 className="text-2xl font-semibold">This page isn’t available</h1>
      <p className="text-secondary">Check the link or find another course to explore.</p>
      <Link href="/explore" className="btn btn-primary">Explore courses</Link>
    </div>
  );
}
