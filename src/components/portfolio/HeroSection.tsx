import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowDownRight, Download, GraduationCap, Mail, MapPin } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { PortraitFrame } from '../shared/PortraitFrame';
import { DynamicIcon } from '../shared/SocialIcon';
import { safeExternalUrl } from '../../lib/utils';

export function HeroSection() {
  const { data } = usePortfolio();
  const { profile, resumes } = data;
  const heroSocials = data.socialLinks
    .filter((s) => s.is_published && s.show_in_hero)
    .sort((a, b) => a.sort_order - b.sort_order);

  const defaultResume = resumes.find((r) => r.is_published && r.is_default && r.file_url);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative pt-28 pb-16 sm:pt-32 sm:pb-24 lg:min-h-[92vh] lg:flex lg:items-center overflow-hidden"
    >
      {/* Very subtle radial ambient field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-180px] left-[12%] w-[560px] h-[560px] rounded-full opacity-[0.07] blur-[110px]"
        style={{ background: 'radial-gradient(circle, #b6f36a 0%, transparent 70%)' }}
      />

      <div className="editorial-container relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT: Editorial Typography (7 cols ~ 58%) */}
          <div className="lg:col-span-7 flex flex-col items-start">
            {/* Eyebrow & Availability */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="flex flex-wrap items-center gap-3 mb-7"
            >
              <span className="section-eyebrow text-accent">{profile.intro_label}</span>
              <span className="h-3.5 w-px bg-line-strong hidden sm:inline-block" />
              {profile.is_available && (
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-ink">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-60" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
                  </span>
                  {profile.availability_status}
                </span>
              )}
            </motion.div>

            {/* Primary Name Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="font-display font-semibold uppercase tracking-[-0.035em] leading-[0.94] text-[clamp(2.65rem,6vw,5.4rem)] text-ink"
            >
              {profile.display_name}
            </motion.h1>

            {/* Statement */}
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16 }}
              className="mt-6 font-editorial italic text-[clamp(1.65rem,3vw,2.55rem)] leading-[1.12] text-accent max-w-2xl"
            >
              “{profile.headline}”
            </motion.p>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24 }}
              className="mt-5 text-base sm:text-lg text-muted leading-relaxed max-w-xl"
            >
              {profile.bio}
            </motion.p>

            {/* Metadata chips */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono-tech text-muted"
            >
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-accent" />
                {profile.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-accent" />
                {profile.degree_label} · {profile.graduation_year}
              </span>
            </motion.div>

            {/* Calls to Action */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36 }}
              className="mt-9 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={() => scrollTo('projects')}
                className="inline-flex items-center gap-2 rounded-full bg-accent text-accent-ink px-6 py-3 text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Explore My Work
                <ArrowDownRight className="w-4 h-4" />
              </button>

              {defaultResume?.file_url ? (
                <a
                  href={defaultResume.file_url}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-3 text-sm font-medium text-ink hover:border-accent transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download Resume
                </a>
              ) : (
                <Link
                  to="/resume"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-3 text-sm font-medium text-ink hover:border-accent transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Resume Hub
                </Link>
              )}

              <button
                type="button"
                onClick={() => scrollTo('contact')}
                className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-medium text-muted hover:text-ink hover:border-line-strong transition-colors"
              >
                <Mail className="w-4 h-4" />
                Let&apos;s Connect
              </button>
            </motion.div>

            {/* Social Row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="mt-9 pt-6 border-t border-line w-full max-w-lg flex flex-wrap items-center gap-2.5"
            >
              <span className="section-eyebrow mr-2">Profiles</span>
              {heroSocials.map((s) => {
                const href = safeExternalUrl(s.url);
                if (!href) return null;
                return (
                  <a
                    key={s.id}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noreferrer' : undefined}
                    aria-label={s.label}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-line bg-surface text-muted hover:text-accent hover:border-accent/50 transition-colors"
                  >
                    <DynamicIcon name={s.icon_key} className="w-4 h-4" />
                  </a>
                );
              })}
            </motion.div>
          </div>

          {/* RIGHT: Authentic Personal Photograph (5 cols ~ 42%) */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="w-full max-w-[440px]">
              <PortraitFrame profile={profile} />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
