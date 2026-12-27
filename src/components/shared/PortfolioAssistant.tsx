import { useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';

interface Msg {
  id: number;
  role: 'assistant' | 'user';
  text: string;
}

const SUGGESTIONS = ['Who is Naveen?', 'Projects', 'Education & CGPA', 'Skills', 'Contact'];

export function PortfolioAssistant() {
  const { data } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 1,
      role: 'assistant',
      text: `Hi! I answer strictly from ${data.profile.display_name}'s published portfolio records — no guessed claims. Ask about education, projects, skills, experience, or contact.`,
    },
  ]);
  const nextIdRef = useRef(2);

  if (!data.settings.enable_assistant) return null;

  const answerFromData = (question: string): string => {
    const q = question.toLowerCase();
    if (q.includes('who') || q.includes('about') || q.includes('naveen')) {
      return `${data.profile.full_name} — ${data.profile.bio}`;
    }
    if (q.includes('edu') || q.includes('cgpa') || q.includes('college') || q.includes('gitam') || q.includes('university') || q.includes('track') || q.includes('core')) {
      const edu = data.education.filter((e) => e.is_published)[0];
      if (!edu) return 'No education record is currently published.';
      return `${edu.degree} at ${edu.institution}, ${edu.location} (Expected graduation: ${edu.end_year}).\nInitial Track: ${edu.initial_track || 'CSE Core'}\nCurrent Track: ${edu.current_track || edu.specialization}\nTransition: ${edu.track_transition || 'From 3rd year onwards'}\nCurrent CGPA: ${edu.cgpa}/${edu.cgpa_scale}.`;
    }
    if (q.includes('project') || q.includes('heartcare') || q.includes('jarvis') || q.includes('eduportal') || q.includes('myntra')) {
      const projs = data.projects.filter((p) => p.is_published);
      return `Published projects:\n${projs.map((p) => `• ${p.title} (${p.status}) — ${p.tagline}`).join('\n')}`;
    }
    if (q.includes('skill') || q.includes('tech') || q.includes('stack') || q.includes('language')) {
      return data.skillCategories
        .filter((c) => c.is_published)
        .map((c) => {
          const list = data.skills
            .filter((s) => s.is_published && s.category_id === c.id)
            .map((s) => s.name)
            .join(', ');
          return `${c.name}: ${list}`;
        })
        .join('\n');
    }
    if (q.includes('exp') || q.includes('intern') || q.includes('job') || q.includes('work')) {
      const exp = data.experiences.filter((e) => e.is_published);
      if (exp.length === 0) {
        return 'There are currently no published internships or formal work experience entries. Naveen is focused on building projects and is open to internship opportunities.';
      }
      return exp.map((e) => `• ${e.position} at ${e.company} (${e.start_date}–${e.is_current ? 'Present' : e.end_date})`).join('\n');
    }
    if (q.includes('learn') || q.includes('explor')) {
      return data.learningItems
        .filter((l) => l.is_published)
        .map((l) => `• ${l.topic} (${l.status})`)
        .join('\n');
    }
    if (q.includes('contact') || q.includes('email') || q.includes('reach') || q.includes('hire')) {
      return `You can reach ${data.profile.display_name} at ${data.profile.email} or via the Contact form on the home page.`;
    }
    return `I only answer from verified published portfolio sections. Try asking about: projects, education & CGPA, skills, experience, currently exploring, or contact.`;
  };

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = nextIdRef.current;
    nextIdRef.current += 2;
    setMessages((prev) => [
      ...prev,
      { id: now, role: 'user', text: trimmed },
      { id: now + 1, role: 'assistant', text: answerFromData(trimmed) },
    ]);
    setInput('');
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  return (
    <div className="fixed bottom-5 left-5 z-[90]">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[min(90vw,360px)] rounded-2xl border border-line-strong bg-elevated shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-line bg-surface">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" />
                <div>
                  <p className="text-xs font-semibold text-ink">Portfolio Guide</p>
                  <p className="text-[10px] font-mono-tech text-muted">Verified published data only</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="text-muted hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="h-64 overflow-y-auto p-3.5 space-y-2.5 text-xs whitespace-pre-wrap">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={
                    m.role === 'user'
                      ? 'ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-accent text-accent-ink px-3.5 py-2.5 font-medium'
                      : 'mr-auto max-w-[90%] rounded-2xl rounded-tl-sm bg-surface border border-line text-ink/90 px-3.5 py-2.5 leading-relaxed'
                  }
                >
                  {m.text}
                </div>
              ))}
            </div>

            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="rounded-full border border-line bg-canvas px-2.5 py-1 text-[10px] text-muted hover:text-ink hover:border-accent/50 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>

            <form onSubmit={onSubmit} className="flex items-center gap-2 p-3 border-t border-line bg-surface">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills..."
                className="flex-1 bg-canvas border border-line rounded-full px-3.5 py-2 text-xs text-ink placeholder:text-subtle focus:outline-none focus:border-accent"
              />
              <button
                type="submit"
                aria-label="Send question"
                className="w-8 h-8 rounded-full bg-accent text-accent-ink flex items-center justify-center shrink-0 hover:opacity-90"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle portfolio guide"
        className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-elevated/95 backdrop-blur-md px-4 py-2.5 text-xs font-medium text-ink shadow-xl hover:border-accent transition-colors"
      >
        <MessageSquare className="w-3.5 h-3.5 text-accent" />
        <span className="hidden sm:inline">Ask Portfolio</span>
      </button>
    </div>
  );
}
