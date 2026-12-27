import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ExternalLink, Github, Users } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SeoHead } from '../components/shared/SeoHead';
import { ProjectVisual } from '../components/shared/ProjectVisual';
import { Lightbox } from '../components/shared/Lightbox';
import { safeExternalUrl } from '../lib/utils';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const { data } = usePortfolio();
  const [lbIdx, setLbIdx] = useState<number | null>(null);

  const project = useMemo(
    () => data.projects.find((p) => p.slug === slug && p.is_published),
    [data.projects, slug]
  );

  const gallery = useMemo(
    () =>
      project
        ? data.projectImages
            .filter((img) => img.project_id === project.id)
            .sort((a, b) => a.sort_order - b.sort_order)
        : [],
    [data.projectImages, project]
  );

  if (!project) {
    return (
      <div className="editorial-container pt-36 pb-24 text-center">
        <p className="section-eyebrow text-accent mb-3">404 / Case Study</p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-ink">
          Project not found
        </h1>
        <p className="text-muted mt-4 text-sm">
          This project may be unpublished or removed.
        </p>
        <Link
          to="/#projects"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent text-accent-ink px-6 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>
      </div>
    );
  }

  const gh = safeExternalUrl(project.github_url);
  const live = safeExternalUrl(project.live_url);
  const demoVideo = safeExternalUrl(project.demo_video_url);

  return (
    <article className="pt-28 pb-24">
      <SeoHead
        title={`${project.title} — Case Study | ${data.profile.display_name}`}
        description={project.tagline}
      />

      <div className="editorial-container">
        <Link
          to="/#projects"
          className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.14em] text-muted hover:text-accent transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Projects
        </Link>

        {/* Hero Header */}
        <header className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-14">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span className="rounded-full border border-line-strong bg-surface px-3 py-1 text-[10px] font-mono-tech uppercase tracking-[0.14em] text-ink">
                {project.category}
              </span>
              <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[10px] font-mono-tech uppercase tracking-[0.14em] text-accent">
                {project.status}
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-[-0.03em] text-ink leading-[1.02]">
              {project.title}
            </h1>
            <p className="text-lg sm:text-xl text-muted mt-4 leading-relaxed max-w-2xl">
              {project.tagline}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2.5">
            {gh && (
              <a
                href={gh}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-xs font-medium text-ink hover:border-accent transition-colors"
              >
                <Github className="w-4 h-4" />
                GitHub Repository
              </a>
            )}
            {live && (
              <a
                href={live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-accent text-accent-ink px-5 py-2.5 text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                <ExternalLink className="w-4 h-4" />
                Live Deployment
              </a>
            )}
            {!gh && !live && (
              <span className="text-xs font-mono-tech text-muted border border-dashed border-line-strong rounded-full px-4 py-2">
                Repository &amp; live links editable in Admin
              </span>
            )}
          </div>
        </header>

        {/* Primary Visual */}
        <div className="rounded-3xl overflow-hidden border border-line mb-16">
          <ProjectVisual project={project} className="w-full aspect-[16/8] max-h-[500px]" />
        </div>

        {/* Structured Case Study Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-12">
            {/* Overview */}
            <section>
              <h2 className="section-eyebrow text-accent mb-3">01 / Overview</h2>
              <p className="text-base sm:text-lg text-ink/90 leading-relaxed">
                {project.overview || 'Overview pending update in Admin Console.'}
              </p>
            </section>

            {/* Problem Statement */}
            <section>
              <h2 className="section-eyebrow text-accent mb-3">02 / Problem Statement</h2>
              <p className="text-base text-muted leading-relaxed">
                {project.problem_statement || 'Problem statement pending update.'}
              </p>
            </section>

            {/* Objectives */}
            {project.objectives?.length > 0 && (
              <section>
                <h2 className="section-eyebrow text-accent mb-4">03 / Objectives</h2>
                <ul className="space-y-2.5">
                  {project.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-3 text-sm sm:text-base text-ink/90">
                      <CheckCircle2 className="w-4 h-4 text-accent mt-1 shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Proposed Solution */}
            <section>
              <h2 className="section-eyebrow text-accent mb-3">04 / Proposed Solution</h2>
              <p className="text-base text-muted leading-relaxed">
                {project.proposed_solution || 'Proposed solution pending update.'}
              </p>
            </section>

            {/* Individual Contribution */}
            {project.individual_contribution && (
              <section>
                <h2 className="section-eyebrow text-accent mb-3">My Contribution</h2>
                <div className="editorial-card rounded-2xl p-5 text-sm sm:text-base text-ink/90 leading-relaxed">
                  {project.individual_contribution}
                </div>
              </section>
            )}

            {/* Key Features */}
            {project.key_features?.length > 0 && (
              <section>
                <h2 className="section-eyebrow text-accent mb-4">05 / Key Features</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.key_features.map((feat) => (
                    <div key={feat} className="editorial-card rounded-xl p-4 text-sm text-ink/90">
                      {feat}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Technical Architecture */}
            <section>
              <h2 className="section-eyebrow text-accent mb-3">06 / Technical Architecture</h2>
              <div className="editorial-card rounded-2xl p-6 text-sm sm:text-base text-muted leading-relaxed">
                {project.technical_architecture || 'Architecture notes pending update.'}
              </div>
            </section>

            {/* Screenshots Gallery */}
            {gallery.length > 0 && (
              <section>
                <h2 className="section-eyebrow text-accent mb-4">07 / Screenshots</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {gallery.map((img, i) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setLbIdx(i)}
                      className="group editorial-card rounded-2xl overflow-hidden text-left"
                    >
                      <img
                        src={img.image_url}
                        alt={img.caption || `${project.title} screenshot ${i + 1}`}
                        loading="lazy"
                        className="w-full h-56 object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      {img.caption && (
                        <p className="px-4 py-3 text-xs text-muted">{img.caption}</p>
                      )}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Demo Video */}
            {demoVideo && (
              <section>
                <h2 className="section-eyebrow text-accent mb-4">Demo Video</h2>
                <video
                  controls
                  src={demoVideo}
                  className="w-full rounded-2xl border border-line bg-black"
                />
              </section>
            )}

            {/* Challenges, Lessons, Future */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="editorial-card rounded-2xl p-5">
                <h3 className="section-eyebrow text-accent mb-3">Challenges</h3>
                <ul className="space-y-2 text-xs text-muted leading-relaxed">
                  {(project.challenges || []).map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>
              <div className="editorial-card rounded-2xl p-5">
                <h3 className="section-eyebrow text-accent mb-3">Lessons Learned</h3>
                <ul className="space-y-2 text-xs text-muted leading-relaxed">
                  {(project.lessons_learned || []).map((l) => (
                    <li key={l}>• {l}</li>
                  ))}
                </ul>
              </div>
              <div className="editorial-card rounded-2xl p-5">
                <h3 className="section-eyebrow text-accent mb-3">Future Roadmap</h3>
                <ul className="space-y-2 text-xs text-muted leading-relaxed">
                  {(project.future_improvements || []).map((f) => (
                    <li key={f}>• {f}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Meta Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="editorial-card rounded-2xl p-6 space-y-6 lg:sticky lg:top-28">
              <div>
                <p className="section-eyebrow mb-3">Technology Stack</p>
                <div className="flex flex-wrap gap-2">
                  {(project.tech_stack || []).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-line bg-canvas px-2.5 py-1 text-xs font-mono-tech text-ink/90"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {project.contributors?.length > 0 && (
                <div className="pt-5 border-t border-line">
                  <p className="section-eyebrow mb-2.5 inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5" />
                    Contributors
                  </p>
                  <ul className="space-y-1 text-sm text-ink/90">
                    {project.contributors.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-5 border-t border-line space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">Category</span>
                  <span className="text-ink font-medium">{project.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Status</span>
                  <span className="text-accent font-mono-tech">{project.status}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <Lightbox
        items={gallery.map((g) => ({
          url: g.image_url,
          title: project.title,
          caption: g.caption,
          type: 'image',
        }))}
        index={lbIdx}
        onClose={() => setLbIdx(null)}
        onChangeIndex={setLbIdx}
      />
    </article>
  );
}
