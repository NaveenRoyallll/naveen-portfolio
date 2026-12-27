import { motion } from 'framer-motion';
import { Briefcase, ExternalLink, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { safeExternalUrl } from '../../lib/utils';

export function ExperienceSection() {
  const { data } = usePortfolio();
  const items = data.experiences
    .filter((e) => e.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <section id="experience" className="py-24 border-t border-line">
      <div className="editorial-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="section-eyebrow text-accent mb-3">05 / Career</p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
              Experience &amp; Internships
            </h2>
          </div>
          <span className="font-mono-tech text-xs text-muted">
            Verified entries only — managed via Admin
          </span>
        </div>

        {items.length === 0 ? (
          <div className="editorial-card rounded-3xl p-10 sm:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-canvas px-3.5 py-1 text-[11px] font-mono-tech uppercase tracking-[0.14em] text-accent mb-4">
                <Briefcase className="w-3.5 h-3.5" />
                Currently seeking first internship
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight">
                Focused on building strong fundamentals and real software.
              </h3>
              <p className="text-sm sm:text-base text-muted mt-3 leading-relaxed">
                No formal internships or work history are listed here yet. Rather than inventing
                experience, this section stays intentionally transparent and will update directly
                from the Admin Console as milestones happen.
              </p>
            </div>
            <a
              href="#contact"
              className="shrink-0 inline-flex items-center justify-center rounded-full bg-accent text-accent-ink px-6 py-3 text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Discuss an Opportunity
            </a>
          </div>
        ) : (
          <div className="relative pl-6 sm:pl-8 border-l border-line space-y-8">
            {items.map((exp, idx) => {
              const ext = safeExternalUrl(exp.external_url);
              return (
                <motion.article
                  key={exp.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  className="relative editorial-card rounded-2xl p-6 sm:p-8"
                >
                  <span className="hidden sm:block absolute -left-[37px] top-8 w-2.5 h-2.5 rounded-full bg-accent ring-4 ring-canvas" />
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {exp.logo_url ? (
                        <img
                          src={exp.logo_url}
                          alt={exp.company}
                          className="w-11 h-11 rounded-xl object-contain bg-white p-1 border border-line"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl border border-line bg-canvas flex items-center justify-center text-accent">
                          <Briefcase className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-display text-xl sm:text-2xl font-semibold text-ink">
                          {exp.position}
                        </h3>
                        <p className="text-sm text-accent font-medium mt-0.5">{exp.company}</p>
                      </div>
                    </div>

                    <div className="text-left sm:text-right text-xs font-mono-tech text-muted space-y-1">
                      <p className="text-ink">
                        {exp.start_date} — {exp.is_current ? 'Present' : exp.end_date || '—'}
                      </p>
                      <p>{exp.employment_type}</p>
                    </div>
                  </div>

                  {exp.location && (
                    <p className="text-xs text-muted inline-flex items-center gap-1.5 mt-4">
                      <MapPin className="w-3.5 h-3.5" />
                      {exp.location}
                    </p>
                  )}

                  {exp.description && (
                    <p className="text-sm text-muted leading-relaxed mt-3">{exp.description}</p>
                  )}

                  {exp.responsibilities?.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-sm text-ink/90">
                      {exp.responsibilities.map((r) => (
                        <li key={r} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(exp.tech_stack || []).map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-line bg-canvas px-2.5 py-1 text-[11px] font-mono-tech text-muted"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    {ext && (
                      <a
                        href={ext}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                      >
                        Visit
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
