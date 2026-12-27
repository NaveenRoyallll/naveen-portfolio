import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, ExternalLink, X } from 'lucide-react';

interface LightboxItem {
  url: string;
  title?: string;
  caption?: string;
  type?: 'image' | 'pdf';
}

interface LightboxProps {
  items: LightboxItem[];
  index: number | null;
  onClose: () => void;
  onChangeIndex?: (next: number) => void;
}

export function Lightbox({ items, index, onClose, onChangeIndex }: LightboxProps) {
  const isOpen = index !== null && index >= 0 && index < items.length;
  const current = isOpen ? items[index] : null;

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && onChangeIndex && items.length > 1) {
        onChangeIndex((index + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && onChangeIndex && items.length > 1) {
        onChangeIndex((index - 1 + items.length) % items.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [index, isOpen, items.length, onChangeIndex, onClose]);

  return (
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={current.title || 'Media preview'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[130] bg-black/92 backdrop-blur-md flex flex-col"
          onClick={onClose}
        >
          {/* Header bar */}
          <div
            className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {current.title || 'Preview'}
              </p>
              {current.caption && (
                <p className="text-xs text-white/60 truncate mt-0.5">{current.caption}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={current.url}
                download
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/85 hover:bg-white/10 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </a>
              <a
                href={current.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/85 hover:bg-white/10 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open
              </a>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="rounded-full border border-white/15 p-2 text-white/85 hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div
            className="flex-1 relative flex items-center justify-center p-4 md:p-8 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            {items.length > 1 && onChangeIndex && (
              <>
                <button
                  type="button"
                  onClick={() => onChangeIndex((index - 1 + items.length) % items.length)}
                  aria-label="Previous item"
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 rounded-full border border-white/15 bg-black/60 p-2.5 text-white hover:bg-white/15 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeIndex((index + 1) % items.length)}
                  aria-label="Next item"
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10 rounded-full border border-white/15 bg-black/60 p-2.5 text-white hover:bg-white/15 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {current.type === 'pdf' ? (
              <iframe
                src={current.url}
                title={current.title || 'PDF Document'}
                className="w-full max-w-5xl h-full rounded-xl bg-white border border-white/10"
              />
            ) : (
              <motion.img
                key={current.url}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                src={current.url}
                alt={current.title || 'Preview image'}
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
              />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
