import { motion } from 'framer-motion';
import { usePortfolio } from '../../context/PortfolioContext';

export function AboutSection() {
  const { data } = usePortfolio();
  const { profile } = data;
  const timeline = data.timeline
    .filter((t) => t.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <section id="about" className="py-24 sm:py-32 border-t border-line">
      <div className="editorial-container">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16">
          <div className="lg:col-span-4">
            <p className="section-eyebrow text-accent mb-3">01 / About</p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink uppercase">
              Beyond the code.
            </h2>
          </div>

          <div className="lg:col-span-8">
            <motion.blockquote
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="font-editorial italic text-[clamp(2rem,4vw,3.4rem)] leading-[1.1] text-ink"
            >
              “{profile.editorial_statement}”
            </motion.blockquote>
          </div>
        </div>

        {/* Asymmetric Body Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Narrative */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4 text-base sm:text-[17px] leading-[1.75] text-muted">
              <p className="text-ink/90">{profile.about_intro}</p>
              <p>{profile.academic_background}</p>
              <p>{profile.career_goals}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="editorial-card rounded-2xl p-6">
                <p className="section-eyebrow mb-3 text-accent">Engineering Philosophy</p>
                <p className="text-sm leading-relaxed text-ink/90">
                  {profile.engineering_philosophy}
                </p>
              </div>
              <div className="editorial-card rounded-2xl p-6">
                <p className="section-eyebrow mb-3 text-accent">Beyond Coding</p>
                <ul className="space-y-2 text-sm text-muted">
                  {(profile.interests_outside_coding || []).map((interest) => (
                    <li key={interest} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-accent mt-2 shrink-0" />
                      <span>{interest}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Technical Interests strip */}
            <div>
              <p className="section-eyebrow mb-3">Primary Focus Areas</p>
              <div className="flex flex-wrap gap-2">
                {(profile.technical_interests || []).map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs text-muted"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Journey Timeline */}
          <div className="lg:col-span-5">
            <p className="section-eyebrow mb-6">Journey Timeline</p>
            <div className="relative pl-6 border-l border-line space-y-8">
              {timeline.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: idx * 0.05 }}
                  className="relative"
                >
                  <span className="absolute -left-[29px] top-1.5 w-2.5 h-2.5 rounded-full bg-accent ring-4 ring-canvas" />
                  <div className="flex items-center gap-2.5 text-[11px] font-mono-tech uppercase tracking-[0.14em] text-muted mb-1">
                    <span className="text-accent">{item.year_label}</span>
                    <span>·</span>
                    <span>{item.category}</span>
                  </div>
                  <h3 className="font-display text-lg font-medium text-ink leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted mt-1.5 leading-relaxed">{item.description}</p>
                </motion.div>
              ))}
              {timeline.length === 0 && (
                <p className="text-sm text-muted">Timeline milestones can be added in Admin → About.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
