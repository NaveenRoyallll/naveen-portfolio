import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Code2, Compass, ExternalLink } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { safeExternalUrl } from '../../lib/utils';

export function CodingAndLearningSection() {
  const { data } = usePortfolio();
  const coding = data.codingProfiles
    .filter((c) => c.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);

  const learning = data.learningItems
    .filter((l) => l.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <section className="py-24 border-t border-line">
      <div className="editorial-container space-y-24">
        {/* Coding Profiles */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="section-eyebrow text-accent mb-3">08 / Practice</p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
                Coding Profiles
              </h2>
            </div>
            <p className="text-xs font-mono-tech text-muted max-w-xs">
              Statistics appear only when synced from supported public APIs or verified in Admin.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {coding.map((cp) => {
              const url = safeExternalUrl(cp.profile_url);
              const hasRealStats =
                cp.problems_solved !== null ||
                cp.contest_rating !== null ||
                cp.public_repos !== null ||
                cp.followers !== null;
              return (
                <div key={cp.id} className="editorial-card rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Code2 className="w-4 h-4 text-accent" />
                      {cp.stats_verified && (
                        <span className="rounded-full bg-accent/10 border border-accent/30 px-2 py-0.5 text-[9px] font-mono-tech uppercase tracking-wider text-accent">
                          Verified
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-semibold text-ink">{cp.platform}</h3>
                    {cp.username && (
                      <p className="text-xs font-mono-tech text-muted mt-0.5">@{cp.username}</p>
                    )}

                    {hasRealStats ? (
                      <div className="mt-4 space-y-1.5 text-xs">
                        {cp.problems_solved !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted">Solved</span>
                            <span className="font-mono-tech text-ink font-medium">
                              {cp.problems_solved}
                            </span>
                          </div>
                        )}
                        {cp.contest_rating !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted">Rating</span>
                            <span className="font-mono-tech text-ink font-medium">
                              {cp.contest_rating}
                            </span>
                          </div>
                        )}
                        {cp.public_repos !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted">Repos</span>
                            <span className="font-mono-tech text-ink font-medium">
                              {cp.public_repos}
                            </span>
                          </div>
                        )}
                        {cp.followers !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted">Followers</span>
                            <span className="font-mono-tech text-ink font-medium">
                              {cp.followers}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] text-muted mt-3 leading-relaxed">
                        {cp.highlight_note || 'Pending profile connection in Admin.'}
                      </p>
                    )}
                  </div>

                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-5 pt-3 border-t border-line inline-flex items-center justify-between text-xs text-ink hover:text-accent transition-colors"
                    >
                      <span>Open profile</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Currently Exploring */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="section-eyebrow text-accent mb-3">09 / Roadmap</p>
              <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink uppercase">
                Currently Exploring
              </h2>
            </div>
            <Compass className="w-6 h-6 text-muted hidden sm:block" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {learning.map((item, idx) => {
              const resUrl = safeExternalUrl(item.resource_url);
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.04 }}
                  className="editorial-card rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="rounded-full border border-line-strong bg-canvas px-2.5 py-0.5 text-[10px] font-mono-tech uppercase tracking-[0.14em] text-accent">
                        {item.status}
                      </span>
                      {item.start_date && (
                        <span className="text-[11px] font-mono-tech text-muted">
                          Since {item.start_date}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-xl font-semibold text-ink">{item.topic}</h3>
                    <p className="text-sm text-muted mt-2 leading-relaxed">{item.description}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-line flex items-center justify-between gap-3 text-xs">
                    {resUrl ? (
                      <a
                        href={resUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-muted hover:text-ink inline-flex items-center gap-1"
                      >
                        {item.resource_label || 'Resource'}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-muted">{item.resource_label || 'Self-directed study'}</span>
                    )}

                    {item.related_project_slug && (
                      <Link
                        to={`/projects/${item.related_project_slug}`}
                        className="inline-flex items-center gap-1 text-accent hover:underline shrink-0"
                      >
                        Project
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
