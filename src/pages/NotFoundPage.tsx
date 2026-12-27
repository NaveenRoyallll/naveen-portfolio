import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { SeoHead } from '../components/shared/SeoHead';

export function NotFoundPage() {
  return (
    <section className="editorial-container pt-36 pb-28 min-h-[75vh] flex flex-col items-center justify-center text-center">
      <SeoHead title="404 — Page Not Found | Naveen Kumar Veeramsetty" />
      <span className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-1.5 text-[11px] font-mono-tech uppercase tracking-[0.16em] text-accent mb-6">
        <Compass className="w-3.5 h-3.5" />
        404 / Not Found
      </span>
      <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight text-ink">
        Page not found
      </h1>
      <p className="text-sm sm:text-base text-muted mt-4 max-w-md leading-relaxed">
        The page you requested doesn&apos;t exist or may have been moved. Head back to the
        portfolio home or explore the featured projects.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full bg-accent text-accent-ink px-6 py-3 text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
        <Link
          to="/#projects"
          className="inline-flex items-center rounded-full border border-line-strong bg-surface px-6 py-3 text-sm font-medium text-ink hover:border-accent transition-colors"
        >
          View Projects
        </Link>
      </div>
    </section>
  );
}
