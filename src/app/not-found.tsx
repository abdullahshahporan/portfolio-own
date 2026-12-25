import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="section container-x grid min-h-[60svh] content-center gap-6">
      <span className="rule" aria-hidden="true" data-robot-mood="lost" />
      <h1 className="page-title">This page does not exist.</h1>
      <p className="muted max-w-xl">The link may be old, or the address mistyped.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Go home</Link>
        <Link href="/#projects" className="btn btn-ghost">See the projects</Link>
      </div>
    </div>
  );
}
