import type { Project } from '../../types/portfolio';
import { cn } from '../../lib/utils';

interface ProjectVisualProps {
  project: Project;
  index?: number;
  className?: string;
}

const ACCENT_TONES = [
  'from-[#17211b] via-[#101413] to-[#0b0d0e]',
  'from-[#141a1d] via-[#101315] to-[#0b0d0e]',
  'from-[#181b15] via-[#111412] to-[#0b0d0e]',
  'from-[#17171a] via-[#111315] to-[#0b0d0e]',
];

export function ProjectVisual({ project, index = 0, className }: ProjectVisualProps) {
  if (project.thumbnail_url) {
    return (
      <div className={cn('relative overflow-hidden bg-elevated', className)}>
        <img
          src={project.thumbnail_url}
          alt={`${project.title} preview`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  const tone = ACCENT_TONES[index % ACCENT_TONES.length];
  const numeral = String(index + 1).padStart(2, '0');

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-gradient-to-br border-b border-line flex flex-col justify-between p-6 sm:p-8 select-none',
        tone,
        className
      )}
    >
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(244,242,236,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,242,236,0.5) 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />

      {/* Soft lime corner wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -right-20 w-60 h-60 rounded-full opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-35"
        style={{ background: 'radial-gradient(circle, rgba(182,243,106,0.55) 0%, transparent 70%)' }}
      />

      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.2em] text-[#a0a49f]">
        <span>CASE {numeral}</span>
        <span>{project.category}</span>
      </div>

      <div className="relative z-10 my-6">
        <p className="font-editorial italic text-2xl sm:text-3xl text-[#b6f36a]/80 leading-none mb-2">
          {project.status}
        </p>
        <p className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#f4f2ec] leading-[1.05]">
          {project.title}
        </p>
      </div>

      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.16em] text-[#a0a49f]">
        <span className="truncate max-w-[75%]">
          {(project.tech_stack || []).slice(0, 3).join(' · ') || 'Project'}
        </span>
        <span className="text-[#f4f2ec]/70">↗</span>
      </div>
    </div>
  );
}
