import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, FileText, Menu, Moon, Sun, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../lib/utils';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

export function SiteNavbar({ onOpenCommandPalette }: { onOpenCommandPalette: () => void }) {
  const { data } = usePortfolio();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    NAV_ITEMS.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [isHome]);

  const handleAnchor = (id: string) => {
    setMobileOpen(false);
    if (!isHome) {
      navigate(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className={cn(
        'fixed top-0 inset-x-0 z-50 transition-all duration-300',
        scrolled || !isHome
          ? 'bg-canvas/85 backdrop-blur-md border-b border-line'
          : 'bg-transparent border-b border-transparent'
      )}
    >
      {/* Optional Announcement Strip */}
      {data.settings.announcement_active && data.settings.announcement_text && (
        <div className="bg-surface border-b border-line text-center px-4 py-1.5 text-[11px] font-mono-tech tracking-wide text-muted">
          {data.settings.announcement_text}
        </div>
      )}

      <nav
        aria-label="Primary Navigation"
        className="editorial-container h-[72px] flex items-center justify-between gap-4"
      >
        {/* Left: Brand Mark */}
        <Link
          to="/"
          onClick={() => isHome && window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-line-strong bg-surface text-[11px] font-mono-tech font-medium text-ink group-hover:border-accent group-hover:text-accent transition-colors">
            {data.profile.monogram || 'NKV'}
          </span>
          <span className="font-display text-sm font-semibold tracking-[0.14em] text-ink uppercase">
            {data.profile.short_brand || 'NAVEEN'}
          </span>
        </Link>

        {/* Center: Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-1 rounded-full border border-line bg-surface/60 px-2 py-1.5 backdrop-blur-sm">
          {NAV_ITEMS.map((item) => {
            const active = isHome && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleAnchor(item.id)}
                className={cn(
                  'relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors',
                  active ? 'text-accent-ink' : 'text-muted hover:text-ink'
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-accent"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {data.settings.enable_command_palette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Open command palette"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/70 px-3 py-1.5 text-[11px] font-mono-tech text-muted hover:text-ink hover:border-line-strong transition-colors"
            >
              <Command className="w-3 h-3" />
              <span>K</span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-line bg-surface/70 text-muted hover:text-ink hover:border-line-strong transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Link
            to="/resume"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-ink text-canvas px-4 py-2 text-xs font-medium hover:bg-accent hover:text-accent-ink transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Resume
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-line bg-surface/70 text-ink"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="lg:hidden overflow-hidden border-b border-line bg-canvas/95 backdrop-blur-xl"
          >
            <div className="editorial-container py-5 flex flex-col gap-1">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleAnchor(item.id)}
                  className="text-left py-2.5 px-2 text-base font-display text-ink/90 hover:text-accent border-b border-line/60 last:border-b-0 transition-colors"
                >
                  {item.label}
                </button>
              ))}
              <div className="pt-4 grid grid-cols-2 gap-2.5">
                <Link
                  to="/resume"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-accent text-accent-ink py-2.5 text-xs font-semibold"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Resume
                </Link>
                <Link
                  to="/blog"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center rounded-full border border-line-strong py-2.5 text-xs font-medium text-ink"
                >
                  Articles
                </Link>
                <Link
                  to="/certificates"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center rounded-full border border-line py-2.5 text-xs text-muted"
                >
                  Certificates
                </Link>
                <Link
                  to="/gallery"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center rounded-full border border-line py-2.5 text-xs text-muted"
                >
                  Gallery
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
