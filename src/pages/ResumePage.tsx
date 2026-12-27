import { useState } from 'react';
import { Download, Eye, FileText } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SeoHead } from '../components/shared/SeoHead';
import { cn } from '../lib/utils';

export function ResumePage() {
  const { data } = usePortfolio();
  const resumes = data.resumes.filter((r) => r.is_published);
  const [selectedId, setSelectedId] = useState<string>(
    resumes.find((r) => r.is_default)?.id || resumes[0]?.id || ''
  );

  const selected = resumes.find((r) => r.id === selectedId) || resumes[0] || null;

  return (
    <div className="pt-28 pb-24 editorial-container min-h-[75vh]">
      <SeoHead
        title={`Resume Hub | ${data.profile.display_name}`}
        description="Role-specific resumes for Software Engineering, AI/ML, and Full-Stack Development."
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="max-w-2xl">
          <p className="section-eyebrow text-accent mb-3">Documents</p>
          <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight text-ink">
            Resume Hub
          </h1>
          <p className="text-base text-muted mt-4 leading-relaxed">
            Dedicated PDF resume versions tailored for Software Engineering, AI/ML, and Full-Stack roles.
          </p>
        </div>
        {selected?.file_url && (
          <a
            href={selected.file_url}
            download
            className="inline-flex items-center gap-2 rounded-full bg-accent text-accent-ink px-6 py-3 text-sm font-semibold hover:opacity-90 transition-opacity shrink-0"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </a>
        )}
      </div>

      {/* Track Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        {resumes.map((r) => {
          const active = selected?.id === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedId(r.id)}
              className={cn(
                'text-left rounded-2xl border p-5 transition-colors',
                active
                  ? 'border-accent bg-surface'
                  : 'border-line bg-surface/50 hover:border-line-strong'
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-mono-tech uppercase tracking-[0.14em] text-accent">
                  {r.is_default ? 'Default Track' : r.version_label}
                </span>
                <FileText className="w-4 h-4 text-muted" />
              </div>
              <h2 className="font-display text-lg font-semibold text-ink">{r.track}</h2>
              <p className="text-xs text-muted mt-1">{r.last_updated_label || 'Updated recently'}</p>
            </button>
          );
        })}
      </div>

      {/* Online PDF Preview */}
      {selected ? (
        selected.file_url ? (
          <div className="editorial-card rounded-3xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-line">
              <div className="flex items-center gap-2 text-sm text-ink font-medium">
                <Eye className="w-4 h-4 text-accent" />
                {selected.title} ({selected.version_label})
              </div>
              <a
                href={selected.file_url}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-mono-tech text-accent hover:underline"
              >
                Open in new tab
              </a>
            </div>
            <iframe
              src={selected.file_url}
              title={selected.title}
              className="w-full h-[78vh] bg-white"
            />
          </div>
        ) : (
          <div className="editorial-card rounded-3xl p-12 text-center">
            <FileText className="w-10 h-10 text-muted mx-auto mb-4" />
            <h3 className="font-display text-2xl font-semibold text-ink">
              {selected.title} — PDF not uploaded yet
            </h3>
            <p className="text-sm text-muted mt-2 max-w-md mx-auto leading-relaxed">
              {selected.notes || 'Upload your PDF resume in Admin → Resume to enable online preview and one-click downloads.'}
            </p>
          </div>
        )
      ) : null}
    </div>
  );
}
