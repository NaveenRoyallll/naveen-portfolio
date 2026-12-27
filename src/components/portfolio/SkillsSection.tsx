import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { DynamicIcon } from '../shared/SocialIcon';

export function SkillsSection() {
  const { data } = usePortfolio();
  const categories = data.skillCategories
    .filter((c) => c.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <section id="skills" className="py-24 border-t border-line">
      <div className="editorial-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
          <div>
            <p className="section-eyebrow text-accent mb-3">03 / Stack</p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
              Skills &amp; Technologies
            </h2>
          </div>
          <p className="text-sm text-muted max-w-sm">
            Technologies and domains explored through coursework, personal builds, and continuous practice.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat, idx) => {
            const catSkills = data.skills
              .filter((s) => s.is_published && s.category_id === cat.id)
              .sort((a, b) => a.sort_order - b.sort_order);

            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.04 }}
                className="editorial-card rounded-2xl p-6 flex flex-col"
              >
                <div className="flex items-baseline justify-between gap-3 mb-2">
                  <h3 className="font-display text-xl font-semibold text-ink">{cat.name}</h3>
                  <span className="font-mono-tech text-[11px] text-muted">
                    {String(catSkills.length).padStart(2, '0')}
                  </span>
                </div>
                {cat.description && (
                  <p className="text-xs text-muted leading-relaxed mb-5">{cat.description}</p>
                )}

                <div className="flex flex-wrap gap-2 mt-auto">
                  {catSkills.map((skill) => {
                    const chip = (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1.5 text-xs text-ink/90 hover:border-accent/60 hover:text-accent transition-colors">
                        <DynamicIcon name={skill.icon_key} className="w-3.5 h-3.5 opacity-75" />
                        <span>{skill.name}</span>
                        {skill.proficiency_label && (
                          <span className="text-[10px] font-mono-tech text-muted">
                            · {skill.proficiency_label}
                          </span>
                        )}
                        {skill.related_project_slug && (
                          <ArrowUpRight className="w-3 h-3 opacity-50" />
                        )}
                      </span>
                    );

                    return skill.related_project_slug ? (
                      <Link
                        key={skill.id}
                        to={`/projects/${skill.related_project_slug}`}
                        title={`See related project: ${skill.related_project_slug}`}
                      >
                        {chip}
                      </Link>
                    ) : (
                      <span key={skill.id}>{chip}</span>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
