import { useMemo, useState } from 'react';
import { Download, ExternalLink, FileCheck2, FileText, Search } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SeoHead } from '../components/shared/SeoHead';
import { Lightbox } from '../components/shared/Lightbox';
import { cn, safeExternalUrl } from '../lib/utils';

export function CertificatesPage() {
  const { data } = usePortfolio();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<'newest' | 'title'>('newest');
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  const published = useMemo(
    () => data.certificates.filter((c) => c.is_published),
    [data.certificates]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(published.map((c) => c.category)))],
    [published]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = published.filter((c) => {
      if (category !== 'All' && c.category !== category) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q) ||
        c.credential_id.toLowerCase().includes(q) ||
        (c.skills || []).some((s) => s.toLowerCase().includes(q))
      );
    });
    return [...list].sort((a, b) =>
      sort === 'title'
        ? a.title.localeCompare(b.title)
        : (b.issue_date || '').localeCompare(a.issue_date || '')
    );
  }, [category, published, query, sort]);

  const lightboxItems = filtered
    .filter((c) => c.file_url)
    .map((c) => ({
      url: c.file_url as string,
      title: c.title,
      caption: `${c.issuer} · ${c.issue_date}${c.credential_id ? ` · ID: ${c.credential_id}` : ''}`,
      type: c.file_type,
    }));

  return (
    <div className="pt-28 pb-24 editorial-container min-h-[75vh]">
      <SeoHead
        title={`Certificate Vault | ${data.profile.display_name}`}
        description="Verified certificates, courses, and credentials."
      />

      <div className="max-w-2xl mb-12">
        <p className="section-eyebrow text-accent mb-3">Credentials</p>
        <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight text-ink">
          Certificate Vault
        </h1>
        <p className="text-base text-muted mt-4 leading-relaxed">
          Verified certifications with full-screen image/PDF previews, downloads, and issuer verification links.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, issuer, ID..."
              className="w-full rounded-full border border-line bg-surface pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as 'newest' | 'title')}
            aria-label="Sort certificates"
            className="rounded-full border border-line bg-surface px-4 py-2.5 text-xs text-ink focus:border-accent focus:outline-none"
          >
            <option value="newest">Sort: Date</option>
            <option value="title">Sort: Title</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs border transition-colors',
                category === cat
                  ? 'bg-accent text-accent-ink border-accent font-medium'
                  : 'bg-surface text-muted border-line hover:text-ink'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="editorial-card rounded-3xl p-14 text-center">
          <FileCheck2 className="w-8 h-8 text-muted mx-auto mb-3" />
          <p className="font-display text-xl text-ink">No certificates uploaded yet</p>
          <p className="text-sm text-muted mt-2 max-w-md mx-auto">
            Upload certificate images or PDF files via Admin → Certificates.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((cert) => {
            const lbIdx = lightboxItems.findIndex((x) => x.url === cert.file_url);
            const verifyUrl = safeExternalUrl(cert.verification_url);
            return (
              <article key={cert.id} className="editorial-card rounded-3xl overflow-hidden flex flex-col">
                {cert.file_url && cert.file_type === 'image' ? (
                  <button
                    type="button"
                    onClick={() => setPreviewIdx(lbIdx)}
                    className="h-48 w-full overflow-hidden bg-elevated"
                  >
                    <img
                      src={cert.file_url}
                      alt={cert.title}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                    />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => lbIdx >= 0 && setPreviewIdx(lbIdx)}
                    className="h-40 w-full bg-canvas border-b border-line flex items-center justify-center text-muted hover:text-accent transition-colors"
                  >
                    <FileText className="w-9 h-9" />
                  </button>
                )}

                <div className="p-6 flex flex-col flex-1 justify-between">
                  <div>
                    <p className="text-[10px] font-mono-tech uppercase tracking-[0.14em] text-accent">
                      {cert.category} · {cert.issue_date}
                    </p>
                    <h2 className="font-display text-xl font-semibold text-ink mt-1.5 leading-snug">
                      {cert.title}
                    </h2>
                    <p className="text-xs font-medium text-muted mt-1">{cert.issuer}</p>
                    {cert.credential_id && (
                      <p className="text-[11px] font-mono-tech text-muted mt-2">
                        ID: {cert.credential_id}
                      </p>
                    )}
                    {cert.description && (
                      <p className="text-xs text-muted mt-3 leading-relaxed">{cert.description}</p>
                    )}
                  </div>

                  <div className="pt-4 mt-5 border-t border-line flex flex-wrap items-center gap-3 text-xs">
                    {lbIdx >= 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => setPreviewIdx(lbIdx)}
                          className="font-medium text-ink hover:text-accent transition-colors"
                        >
                          Full-Screen
                        </button>
                        <a
                          href={cert.file_url as string}
                          download
                          className="inline-flex items-center gap-1 text-muted hover:text-ink"
                        >
                          <Download className="w-3 h-3" />
                          Download
                        </a>
                      </>
                    )}
                    {verifyUrl && (
                      <a
                        href={verifyUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="ml-auto inline-flex items-center gap-1 text-accent hover:underline"
                      >
                        Verify
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Lightbox
        items={lightboxItems}
        index={previewIdx}
        onClose={() => setPreviewIdx(null)}
        onChangeIndex={setPreviewIdx}
      />
    </div>
  );
}
