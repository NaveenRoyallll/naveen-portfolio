import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Award, ExternalLink, FileCheck2, FileText } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { Lightbox } from '../shared/Lightbox';
import { safeExternalUrl } from '../../lib/utils';

export function CredentialsSection() {
  const { data } = usePortfolio();
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);

  const achievements = data.achievements
    .filter((a) => a.is_published)
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order);

  const certificates = data.certificates
    .filter((c) => c.is_published)
    .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order);

  const lightboxItems = certificates
    .filter((c) => c.file_url)
    .map((c) => ({
      url: c.file_url as string,
      title: c.title,
      caption: `${c.issuer} · ${c.issue_date}`,
      type: c.file_type,
    }));

  return (
    <section id="achievements" className="py-24 border-t border-line">
      <div className="editorial-container space-y-20">
        {/* Achievements */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="section-eyebrow text-accent mb-3">06 / Milestones</p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
                Achievements &amp; Awards
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-muted">
              {achievements.length} published {achievements.length === 1 ? 'record' : 'records'}
            </span>
          </div>

          {achievements.length === 0 ? (
            <div className="editorial-card rounded-2xl p-8 text-sm text-muted">
              Achievements, scholarships, hackathon recognitions, and research milestones can be
              published from Admin → Achievements.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {achievements.map((item, idx) => {
                const ev = safeExternalUrl(item.evidence_url);
                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: idx * 0.05 }}
                    className="editorial-card rounded-2xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono-tech uppercase tracking-[0.14em] text-accent">
                          <Award className="w-3.5 h-3.5" />
                          {item.category}
                        </span>
                        <span className="text-[11px] font-mono-tech text-muted">
                          {item.achievement_date}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-semibold text-ink leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs font-medium text-muted mt-1">{item.organization}</p>
                      <p className="text-sm text-muted mt-3 leading-relaxed">{item.description}</p>
                    </div>
                    {ev && (
                      <a
                        href={ev}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                      >
                        Supporting Evidence
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>

        {/* Certificates Preview */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="section-eyebrow text-accent mb-3">07 / Credentials</p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-ink">
                Certificates
              </h2>
            </div>
            <Link
              to="/certificates"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent transition-colors"
            >
              Open Certificate Vault
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {certificates.length === 0 ? (
            <div className="editorial-card rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl border border-line bg-canvas flex items-center justify-center text-accent shrink-0">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-display text-lg font-medium text-ink">
                    Certificate vault ready for verified uploads
                  </p>
                  <p className="text-sm text-muted mt-1">
                    Upload certificate images or PDFs with credential IDs and verification URLs via
                    Admin → Certificates.
                  </p>
                </div>
              </div>
              <Link
                to="/certificates"
                className="shrink-0 rounded-full border border-line-strong px-4 py-2 text-xs font-medium text-ink hover:border-accent transition-colors"
              >
                View Archive
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {certificates.slice(0, 6).map((cert) => {
                const lbIdx = lightboxItems.findIndex((x) => x.url === cert.file_url);
                const verifyUrl = safeExternalUrl(cert.verification_url);
                return (
                  <article key={cert.id} className="editorial-card rounded-2xl overflow-hidden flex flex-col">
                    {cert.file_url && cert.file_type === 'image' ? (
                      <button
                        type="button"
                        onClick={() => setPreviewIdx(lbIdx)}
                        className="h-44 w-full overflow-hidden bg-elevated text-left"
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
                        className="h-36 w-full bg-canvas border-b border-line flex items-center justify-center text-muted hover:text-accent transition-colors"
                      >
                        <FileText className="w-8 h-8" />
                      </button>
                    )}

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-mono-tech uppercase tracking-[0.14em] text-muted">
                          {cert.issuer} · {cert.issue_date}
                        </p>
                        <h3 className="font-display text-lg font-semibold text-ink mt-1.5 leading-snug">
                          {cert.title}
                        </h3>
                      </div>
                      <div className="pt-4 mt-4 border-t border-line flex items-center justify-between text-xs">
                        {lbIdx >= 0 ? (
                          <button
                            type="button"
                            onClick={() => setPreviewIdx(lbIdx)}
                            className="text-ink hover:text-accent transition-colors font-medium"
                          >
                            Preview
                          </button>
                        ) : (
                          <span className="text-muted">No file attached</span>
                        )}
                        {verifyUrl && (
                          <a
                            href={verifyUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-accent hover:underline"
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
        </div>
      </div>

      <Lightbox
        items={lightboxItems}
        index={previewIdx}
        onClose={() => setPreviewIdx(null)}
        onChangeIndex={setPreviewIdx}
      />
    </section>
  );
}
