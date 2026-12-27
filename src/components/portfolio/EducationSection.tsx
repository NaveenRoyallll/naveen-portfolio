import { motion } from 'framer-motion';
import { Award, GraduationCap, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

export function EducationSection() {
  const { data } = usePortfolio();
  const entries = data.education
    .filter((e) => e.is_published)
    .sort((a, b) => a.sort_order - b.sort_order);

  if (entries.length === 0) return null;

  return (
    <section id="education" className="py-24 border-t border-line">
      <div className="editorial-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="section-eyebrow text-accent mb-3">02 / Academics</p>
            <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink">
              Education
            </h2>
          </div>
          <p className="text-xs font-mono-tech text-muted max-w-xs">
            Academic marksheets remain private unless explicitly published in Admin.
          </p>
        </div>

        <div className="space-y-6">
          {entries.map((edu, idx) => {
            const publicSemesters = (edu.semester_results || []).filter((s) => s.is_public);
            return (
              <motion.article
                key={edu.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.06 }}
                className="editorial-card rounded-3xl p-6 sm:p-10"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-8 space-y-4">
                    <div className="flex flex-wrap items-center gap-4">
                      {edu.logo_url ? (
                        <img
                          src={edu.logo_url}
                          alt={`${edu.institution} logo`}
                          className="w-12 h-12 rounded-xl object-contain bg-white p-1.5 border border-line"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl border border-line-strong bg-elevated flex items-center justify-center text-accent">
                          <GraduationCap className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <p className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-muted">
                          {edu.start_year} — {edu.end_year}
                        </p>
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
                          {edu.institution}
                        </h3>
                      </div>
                    </div>

                    <p className="text-lg font-medium text-ink/90">
                      {edu.degree}
                    </p>

                    {(edu.initial_track || edu.current_track || edu.track_transition) && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                        {edu.initial_track && (
                          <div className="rounded-xl border border-line bg-canvas px-4 py-3">
                            <p className="text-[10px] font-mono-tech uppercase tracking-[0.14em] text-muted">
                              Initial Track
                            </p>
                            <p className="text-sm font-medium text-ink mt-1">{edu.initial_track}</p>
                          </div>
                        )}
                        {edu.current_track && (
                          <div className="rounded-xl border border-accent/30 bg-accent/5 px-4 py-3">
                            <p className="text-[10px] font-mono-tech uppercase tracking-[0.14em] text-accent">
                              Current Track
                            </p>
                            <p className="text-sm font-medium text-ink mt-1">{edu.current_track}</p>
                          </div>
                        )}
                        {edu.track_transition && (
                          <div className="rounded-xl border border-line bg-canvas px-4 py-3">
                            <p className="text-[10px] font-mono-tech uppercase tracking-[0.14em] text-muted">
                              Track Transition
                            </p>
                            <p className="text-sm font-medium text-ink mt-1">{edu.track_transition}</p>
                          </div>
                        )}
                      </div>
                    )}

                    <p className="text-sm text-muted inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      {edu.location}
                    </p>

                    <p className="text-sm sm:text-base text-muted leading-relaxed max-w-2xl">
                      {edu.description}
                    </p>

                    {edu.highlights?.length > 0 && (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                        {edu.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2.5 text-sm text-ink/85">
                            <Award className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {publicSemesters.length > 0 && (
                      <div className="pt-4">
                        <p className="section-eyebrow mb-3">Published Semester Summary</p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {publicSemesters.map((sem) => (
                            <div
                              key={sem.semester}
                              className="rounded-xl border border-line bg-canvas px-4 py-3"
                            >
                              <p className="text-[11px] font-mono-tech text-muted">
                                {sem.semester}
                              </p>
                              <p className="font-display text-xl font-semibold text-ink mt-1">
                                {sem.sgpa}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right CGPA Highlight */}
                  <div className="lg:col-span-4 flex flex-col gap-4">
                    {edu.cgpa && (
                      <div className="rounded-2xl border border-line-strong bg-canvas p-7 text-left lg:text-right">
                        <p className="section-eyebrow text-accent">Academic Standing</p>
                        <p className="font-display text-5xl sm:text-6xl font-semibold tracking-tight text-ink mt-2">
                          {edu.cgpa}
                        </p>
                        <p className="text-xs font-mono-tech text-muted mt-1">
                          CGPA / {edu.cgpa_scale || '10.0'}
                        </p>
                      </div>
                    )}

                    {edu.campus_photo_url && (
                      <img
                        src={edu.campus_photo_url}
                        alt={edu.institution}
                        loading="lazy"
                        className="w-full h-40 object-cover rounded-2xl border border-line"
                      />
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
