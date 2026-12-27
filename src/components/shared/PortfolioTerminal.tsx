import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Terminal as TerminalIcon, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useTheme } from '../../context/ThemeContext';

interface Line {
  id: number;
  kind: 'cmd' | 'out';
  text: string;
}

export function PortfolioTerminal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data } = usePortfolio();
  const { toggleTheme } = useTheme();
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<Line[]>([
    { id: 1, kind: 'out', text: `${data.profile.monogram} Portfolio Shell — type "help" for available commands.` },
  ]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    const nextId = Date.now();
    const pushOut = (text: string) => {
      setLines((prev) => [
        ...prev,
        { id: nextId, kind: 'cmd', text: raw },
        { id: nextId + 1, kind: 'out', text },
      ]);
    };

    if (!cmd) return;
    switch (cmd) {
      case 'help':
        pushOut('Commands: whoami | education | projects | skills | learning | contact | theme | clear | exit');
        break;
      case 'whoami':
        pushOut(`${data.profile.full_name} — ${data.profile.degree_label} (${data.profile.location})\n${data.profile.headline}`);
        break;
      case 'education': {
        const edu = data.education.filter((e) => e.is_published);
        pushOut(
          edu
            .map(
              (e) =>
                `${e.institution} · ${e.degree}\nInitial Track: ${e.initial_track || 'CSE Core'} -> Current: ${e.current_track || e.specialization} (${e.track_transition || '3rd year onwards'})\n${e.start_year}–${e.end_year} · CGPA: ${e.cgpa}/${e.cgpa_scale}`
            )
            .join('\n\n') || 'No education entries published.'
        );
        break;
      }
      case 'projects': {
        const projs = data.projects.filter((p) => p.is_published);
        pushOut(
          projs.map((p) => `• ${p.title} [${p.status}] — ${p.tagline}`).join('\n') || 'No published projects.'
        );
        break;
      }
      case 'skills': {
        const out = data.skillCategories
          .filter((c) => c.is_published)
          .map((c) => {
            const list = data.skills
              .filter((s) => s.is_published && s.category_id === c.id)
              .map((s) => s.name)
              .join(', ');
            return `${c.name}: ${list}`;
          })
          .join('\n');
        pushOut(out || 'No skills listed.');
        break;
      }
      case 'learning':
        pushOut(
          data.learningItems
            .filter((l) => l.is_published)
            .map((l) => `• ${l.topic} (${l.status})`)
            .join('\n')
        );
        break;
      case 'contact':
        pushOut(`Email: ${data.profile.email}\nLocation: ${data.profile.location}`);
        break;
      case 'theme':
        toggleTheme();
        pushOut('Toggled color theme.');
        break;
      case 'clear':
        setLines([]);
        break;
      case 'exit':
        onClose();
        break;
      default:
        pushOut(`Unknown command: "${raw}". Type "help" for options.`);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Interactive terminal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[115] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-line-strong bg-[#0b0d0e] text-[#f4f2ec] overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#111416]">
              <div className="flex items-center gap-2 text-xs font-mono-tech text-[#a0a49f]">
                <TerminalIcon className="w-3.5 h-3.5 text-[#b6f36a]" />
                <span>naveen@portfolio:~</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close terminal"
                className="text-[#a0a49f] hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-80 overflow-y-auto p-4 font-mono-tech text-xs space-y-3 whitespace-pre-wrap">
              {lines.map((line) => (
                <div key={line.id}>
                  {line.kind === 'cmd' ? (
                    <p className="text-[#b6f36a]">$ {line.text}</p>
                  ) : (
                    <p className="text-[#d8d8d2] leading-relaxed">{line.text}</p>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={onSubmit}
              className="flex items-center gap-2 px-4 py-3 border-t border-white/10 bg-[#111416]"
            >
              <span className="font-mono-tech text-xs text-[#b6f36a]">$</span>
              <input
                type="text"
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a command (try: help)"
                className="w-full bg-transparent font-mono-tech text-xs text-[#f4f2ec] placeholder:text-[#6e736e] focus:outline-none"
              />
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
