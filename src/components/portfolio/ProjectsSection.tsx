import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github, Star } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { ProjectVisual } from '../shared/ProjectVisual';
import type { ProjectCategory } from '../../types/portfolio';
import { cn, safeExternalUrl } from '../../lib/utils';

const CATEGORIES: Array<'All' | ProjectCategory> = [
  'All',
  'AI/ML',
  'Full-Stack',
  'Frontend',
  'Backend',
  'Other',
];

export function ProjectsSection() {
  const { data } = usePortfolio();
  const [filter, setFilter] = useState<'All' | ProjectCategory>('All');

  const published = useMemo(
    () =>
      data.projects
        .filter((p) => p.is_published)
        .sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort_order - b.sort_order),
    [data.projects]
  );

  const visible = useMemo(
    () => (filter === 'All' ? published : published.filter((p) => p.category === filter)),
    [filter, published]
  );

  return (
    <section id="projects" className="py-24 sm:py-32 border-t border-line">
      <div className="editorial-container">
        {/* Header + Filter bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
          <div>
            <p className="section-eyebrow text-accent mb-3">04 / Selected Work</p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
              Featured Projects
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by category"
            className="flex flex-wrap gap-1.5"
          >
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(cat)}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-medium transition-colors border',
                    active
                      ? 'bg-accent text-accent-ink border-accent'
                      : 'bg-surface text-muted border-line hover:text-ink hover:border-line-strong'
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial Grid */}
        {visible.length === 0 ? (
          <div className="editorial-card rounded-3xl p-12 text-center">
            <p className="font-display text-xl text-ink">No published projects in {filter} yet.</p>
            <p className="text-sm text-muted mt-2">
              Switch categories or add a new project from the Admin Console.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {visible.map((project, idx) => {
              const gh = safeExternalUrl(project.github_url);
              const live = safeExternalUrl(project.live_url);

              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.5, delay: idx * 0.06 }}
                  className={cn(
                    'group editorial-card rounded-3xl overflow-hidden flex flex-col',
                    project.is_featured && idx === 0 && visible.length >= 3 && filter === 'All'
                      ? 'md:col-span-2 md:grid md:grid-cols-12'
                      : ''
                  )}
                >
                  <Link
                    to={`/projects/${project.slug}`}
                    className={cn(
                      'block overflow-hidden',
                      project.is_featured && idx === 0 && visible.length >= 3 && filter === 'All'
                        ? 'md:col-span-6'
                        : ''
                    )}
                  >
                    <ProjectVisual
                      project={project}
                      index={idx}
                      className="h-64 sm:h-72 md:h-full md:min-h-[300px]"
                    />
                  </Link>

                  <div
                    className={cn(
                      'p-6 sm:p-8 flex flex-col flex-1',
                      project.is_featured && idx === 0 && visible.length >= 3 && filter === 'All'
                        ? 'md:col-span-6 md:p-10 justify-between'
                        : ''
                    )}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-4">
                        <span className="rounded-full border border-line-strong bg-canvas px-3 py-1 text-[10px] font-mono-tech uppercase tracking-[0.14em] text-ink">
                          {project.category}
                        </span>
                        <span
                          className={cn(
                            'rounded-full px-3 py-1 text-[10px] font-mono-tech uppercase tracking-[0.14em] border',
                            project.status === 'Completed'
                              ? 'border-accent/40 text-accent bg-accent/10'
                              : 'border-line text-muted bg-canvas'
                          )}
                        >
                          {project.status}
                        </span>
                        {project.is_featured && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono-tech uppercase tracking-[0.14em] text-accent">
                            <Star className="w-3 h-3 fill-accent" />
                            Featured
                          </span>
                        )}
                      </div>

                      <Link to={`/projects/${project.slug}`}>
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink group-hover:text-accent transition-colors">
                          {project.title}
                        </h3>
                      </Link>
                      <p className="text-sm sm:text-base text-muted mt-2.5 leading-relaxed">
                        {project.tagline}
                      </p>

                      {/* Tech Stack */}
                      <div className="flex flex-wrap gap-1.5 mt-5">
                        {(project.tech_stack || []).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-line bg-canvas px-2.5 py-1 text-[11px] font-mono-tech text-muted"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-6 mt-6 border-t border-line flex flex-wrap items-center justify-between gap-3">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-accent transition-colors"
                      >
                        View Case Study
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>

                      <div className="flex items-center gap-2">
                        {gh && (
                          <a
                            href={gh}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} GitHub repository`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:text-ink hover:border-line-strong transition-colors"
                          >
                            <Github className="w-3.5 h-3.5" />
                            Code
                          </a>
                        )}
                        {live && (
                          <a
                            href={live}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.title} live demo`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:text-accent hover:border-accent/50 transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Live
                          </a>
                        )}
                      </div>
                    </div>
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
