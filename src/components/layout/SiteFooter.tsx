import { Link } from 'react-router-dom';
import { ArrowUpRight, Lock, Terminal } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { DynamicIcon } from '../shared/SocialIcon';
import { safeExternalUrl } from '../../lib/utils';

export function SiteFooter({ onOpenTerminal }: { onOpenTerminal: () => void }) {
  const { data } = usePortfolio();
  const socials = data.socialLinks
    .filter((s) => s.is_published && s.show_in_footer)
    .sort((a, b) => a.sort_order - b.sort_order);

  return (
    <footer className="border-t border-line bg-canvas mt-20">
      <div className="editorial-container py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-line">
          {/* Brand column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 mb-4">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-line-strong text-[11px] font-mono-tech text-ink">
                {data.profile.monogram}
              </span>
              <span className="font-display text-sm font-semibold tracking-[0.14em] uppercase">
                {data.profile.short_brand}
              </span>
            </div>
            <p className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-ink max-w-sm leading-tight">
              {data.profile.display_name}
            </p>
            <p className="text-sm text-muted mt-3 max-w-sm leading-relaxed">
              {data.profile.degree_label} · {data.profile.location} · Class of {data.profile.graduation_year}
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <p className="section-eyebrow mb-4">Explore</p>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/#about" className="text-muted hover:text-ink transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="/#projects" className="text-muted hover:text-ink transition-colors">
                  Projects
                </a>
              </li>
              <li>
                <Link to="/certificates" className="text-muted hover:text-ink transition-colors">
                  Certificates
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-muted hover:text-ink transition-colors">
                  Articles
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="text-muted hover:text-ink transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/resume" className="text-muted hover:text-ink transition-colors">
                  Resume
                </Link>
              </li>
            </ul>
          </div>

          {/* Connect */}
          <div className="md:col-span-4">
            <p className="section-eyebrow mb-4">Connect</p>
            <div className="flex flex-wrap gap-2">
              {socials.map((s) => {
                const href = safeExternalUrl(s.url);
                if (!href) return null;
                return (
                  <a
                    key={s.id}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel={href.startsWith('http') ? 'noreferrer' : undefined}
                    className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-xs text-muted hover:text-ink hover:border-line-strong transition-colors"
                  >
                    <DynamicIcon name={s.icon_key} className="w-3.5 h-3.5" />
                    {s.label}
                    <ArrowUpRight className="w-3 h-3 opacity-60" />
                  </a>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {data.settings.enable_terminal && (
                <button
                  type="button"
                  onClick={onOpenTerminal}
                  className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-muted hover:text-accent transition-colors"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  Open Terminal
                </button>
              )}
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-muted hover:text-ink transition-colors"
              >
                <Lock className="w-3 h-3" />
                Admin Console
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-muted">
          <p>
            © {new Date().getFullYear()} {data.profile.full_name}. All rights reserved.
          </p>
          <p className="font-mono-tech text-[11px]">{data.settings.footer_note}</p>
        </div>
      </div>
    </footer>
  );
}
