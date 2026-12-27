import { ImagePlus } from 'lucide-react';
import type { Profile } from '../../types/portfolio';
import { cn } from '../../lib/utils';

interface PortraitFrameProps {
  profile: Profile;
  className?: string;
}

export function PortraitFrame({ profile, className }: PortraitFrameProps) {
  const shape = profile.portrait_shape || 'circle';
  const objectPosition = `${profile.portrait_focal_x ?? 50}% ${profile.portrait_focal_y ?? 30}%`;

  if (!profile.portrait_url) {
    return (
      <div
        className={cn(
          'relative flex flex-col items-center justify-center border border-dashed border-line-strong bg-surface p-8 text-center aspect-[4/5] rounded-2xl',
          className
        )}
      >
        <ImagePlus className="w-10 h-10 text-muted mb-3" />
        <p className="font-display text-base font-medium text-ink">Portrait Placeholder</p>
        <p className="text-xs text-muted mt-1.5 max-w-[220px]">
          Upload your original photograph via Admin → Profile. No stock or AI substitute is used.
        </p>
      </div>
    );
  }

  return (
    <div className={cn('relative w-full select-none', className)}>
      {/* Subtle architectural frame around the photograph */}
      <div className="relative rounded-3xl border border-line bg-surface/70 p-5 sm:p-7 overflow-hidden">
        {/* Hairline corner index markers */}
        <div className="flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.2em] text-muted mb-5">
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            {profile.monogram || 'NKV'} / PORTRAIT
          </span>
          <span>{profile.graduation_year ? `CLASS OF ${profile.graduation_year}` : 'BENGALURU'}</span>
        </div>

        {/* Subtle ambient radial gradient behind the portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full opacity-20 blur-3xl"
          style={{
            background: 'radial-gradient(circle, rgba(182,243,106,0.35) 0%, rgba(58,125,92,0.12) 55%, transparent 75%)',
          }}
        />

        {/* Portrait container */}
        <div className="relative flex items-center justify-center py-2">
          {shape === 'circle' ? (
            <div className="relative w-full max-w-[360px] aspect-square">
              {/* Hairline outer ring */}
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 rounded-full border border-line"
              />
              <div
                aria-hidden="true"
                className="absolute -inset-5 rounded-full border border-line/40 border-dashed"
              />
              <div className="relative w-full h-full rounded-full overflow-hidden border border-line-strong bg-elevated shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
                <img
                  src={profile.portrait_url}
                  alt={profile.full_name}
                  loading="eager"
                  decoding="async"
                  style={{ objectPosition }}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'relative w-full overflow-hidden border border-line-strong bg-elevated shadow-[0_24px_60px_rgba(0,0,0,0.45)]',
                shape === 'square' ? 'aspect-square rounded-2xl max-w-[380px]' : 'aspect-[4/5] rounded-2xl'
              )}
            >
              <img
                src={profile.portrait_url}
                alt={profile.full_name}
                loading="eager"
                decoding="async"
                style={{ objectPosition }}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>

        {/* Bottom editorial metadata strip */}
        <div className="mt-6 pt-4 border-t border-line flex items-center justify-between gap-4 text-[11px]">
          <div>
            <p className="font-mono-tech uppercase tracking-[0.14em] text-muted">Base</p>
            <p className="text-ink font-medium mt-0.5">{profile.location}</p>
          </div>
          <div className="text-right">
            <p className="font-mono-tech uppercase tracking-[0.14em] text-muted">Track</p>
            <p className="text-ink font-medium mt-0.5">{profile.degree_label}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
