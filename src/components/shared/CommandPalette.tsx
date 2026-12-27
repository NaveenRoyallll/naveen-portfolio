import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderGit2,
  Images,
  Lock,
  Moon,
  Search,
  Sun,
  Terminal,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTheme } from '../../context/ThemeContext';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenTerminal: () => void;
}

interface CommandItem {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  run: () => void;
}

export function CommandPalette({ open, onClose, onOpenTerminal }: CommandPaletteProps) {
  const { data } = usePortfolio();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, open]);

  const items = useMemo<CommandItem[]>(() => {
    const nav = [
      { id: 'sec-home', group: 'Navigate', label: 'Home', hint: '/#home', run: () => navigate('/#home') },
      { id: 'sec-about', group: 'Navigate', label: 'About Me', hint: '/#about', run: () => navigate('/#about') },
      { id: 'sec-projects', group: 'Navigate', label: 'Projects', hint: '/#projects', run: () => navigate('/#projects') },
      { id: 'sec-exp', group: 'Navigate', label: 'Experience', hint: '/#experience', run: () => navigate('/#experience') },
      { id: 'sec-ach', group: 'Navigate', label: 'Achievements', hint: '/#achievements', run: () => navigate('/#achievements') },
      { id: 'sec-contact', group: 'Navigate', label: 'Contact', hint: '/#contact', run: () => navigate('/#contact') },
      { id: 'pg-certs', group: 'Pages', label: 'Certificate Vault', hint: '/certificates', run: () => navigate('/certificates') },
      { id: 'pg-gallery', group: 'Pages', label: 'Photo Gallery', hint: '/gallery', run: () => navigate('/gallery') },
      { id: 'pg-blog', group: 'Pages', label: 'Blog & Articles', hint: '/blog', run: () => navigate('/blog') },
      { id: 'pg-resume', group: 'Pages', label: 'Resume Hub', hint: '/resume', run: () => navigate('/resume') },
      { id: 'pg-admin', group: 'Pages', label: 'Admin Console', hint: '/admin', run: () => navigate('/admin') },
    ].map((x) => ({
      ...x,
      icon:
        x.id === 'pg-resume' ? <FileText className="w-4 h-4" /> :
        x.id === 'pg-gallery' ? <Images className="w-4 h-4" /> :
        x.id === 'pg-blog' ? <BookOpen className="w-4 h-4" /> :
        x.id === 'pg-admin' ? <Lock className="w-4 h-4" /> :
        <ArrowRight className="w-4 h-4" />,
    }));

    const projects = data.projects
      .filter((p) => p.is_published)
      .map<CommandItem>((p) => ({
        id: `proj-${p.id}`,
        group: 'Projects',
        label: p.title,
        hint: p.category,
        icon: <FolderGit2 className="w-4 h-4 text-accent" />,
        run: () => navigate(`/projects/${p.slug}`),
      }));

    const blogs = data.blogPosts
      .filter((b) => b.is_published)
      .map<CommandItem>((b) => ({
        id: `blog-${b.id}`,
        group: 'Articles',
        label: b.title,
        hint: b.category,
        icon: <BookOpen className="w-4 h-4 text-accent" />,
        run: () => navigate(`/blog/${b.slug}`),
      }));

    const actions: CommandItem[] = [
      {
        id: 'act-theme',
        group: 'Actions',
        label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} theme`,
        icon: theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />,
        run: () => toggleTheme(),
      },
      {
        id: 'act-term',
        group: 'Actions',
        label: 'Open Interactive Terminal',
        hint: 'CLI',
        icon: <Terminal className="w-4 h-4" />,
        run: () => onOpenTerminal(),
      },
    ];

    return [...actions, ...projects, ...blogs, ...nav];
  }, [data.blogPosts, data.projects, navigate, onOpenTerminal, theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.hint || '').toLowerCase().includes(q)
    );
  }, [items, query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[110] bg-black/75 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-xl rounded-2xl border border-line-strong bg-elevated shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-line">
              <Search className="w-4 h-4 text-muted shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, pages, articles, or actions..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-subtle focus:outline-none"
              />
              <kbd className="rounded border border-line px-1.5 py-0.5 text-[10px] font-mono-tech text-muted">
                ESC
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted">No matching commands found.</p>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      item.run();
                      setQuery('');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left hover:bg-surface transition-colors"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="text-muted shrink-0">{item.icon}</span>
                      <span className="text-sm text-ink truncate">{item.label}</span>
                    </span>
                    <span className="text-[10px] font-mono-tech uppercase tracking-wider text-muted shrink-0">
                      {item.hint || item.group}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
