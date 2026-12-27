import { useRef, useState, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { Upload, X } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { useToast } from '../../context/ToastContext';
import { validateUploadFile } from '../../lib/validation';
import { cn } from '../../lib/utils';

export function AdminHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-6 border-b border-line">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
          {title}
        </h1>
        {description && <p className="text-sm text-muted mt-1">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn('block', className)}>
      <span className="block text-[11px] font-mono-tech uppercase tracking-[0.12em] text-muted mb-1.5">
        {label}
      </span>
      {children}
      {hint && <span className="block text-[11px] text-subtle mt-1">{hint}</span>}
    </label>
  );
}

export function AdminInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        'w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none transition-colors',
        props.className
      )}
    />
  );
}

export function AdminTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        'w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none transition-colors resize-y',
        props.className
      )}
    />
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2.5 text-xs text-ink"
    >
      <span
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 rounded-full border transition-colors',
          checked ? 'bg-accent border-accent' : 'bg-canvas border-line-strong'
        )}
      >
        <span
          className={cn(
            'inline-block h-3.5 w-3.5 rounded-full transition-transform mt-[2px]',
            checked ? 'translate-x-[18px] bg-accent-ink' : 'translate-x-[2px] bg-muted'
          )}
        />
      </span>
      <span>{label}</span>
    </button>
  );
}

export function StatusPill({ active, trueLabel = 'Published', falseLabel = 'Draft' }: {
  active: boolean;
  trueLabel?: string;
  falseLabel?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-mono-tech uppercase tracking-wider border',
        active
          ? 'border-accent/40 bg-accent/10 text-accent'
          : 'border-line bg-canvas text-muted'
      )}
    >
      {active ? trueLabel : falseLabel}
    </span>
  );
}

export function MediaUploadInput({
  value,
  onChange,
  category,
  accept = 'image/jpeg,image/png,image/webp,application/pdf',
  label = 'Upload / Select File',
}: {
  value: string | null | undefined;
  onChange: (url: string | null, mime?: string) => void | Promise<void>;
  category: string;
  accept?: string;
  label?: string;
}) {
  const { uploadMediaFile, data } = usePortfolio();
  const { notify } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const updateSelection = async (url: string | null, mime?: string) => {
    try {
      await onChange(url, mime);
      return true;
    } catch (err) {
      notify(
        'Save failed',
        'error',
        err instanceof Error ? err.message : 'The selected file could not be attached to this record.'
      );
      return false;
    }
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    const err = validateUploadFile(file);
    if (err) {
      notify('Invalid file', 'error', err);
      return;
    }
    setUploading(true);
    try {
      const { asset, error } = await uploadMediaFile(file, category);
      if (error || !asset) {
        notify('Upload failed', 'error', error || 'Unknown error');
        return;
      }
      if (!(await updateSelection(asset.public_url, asset.mime_type))) return;
      notify('File uploaded', 'success', asset.file_name);
    } catch (err) {
      notify('Upload failed', 'error', err instanceof Error ? err.message : 'Unexpected upload error.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-accent transition-colors disabled:opacity-50"
        >
          <Upload className="w-3.5 h-3.5" />
          {uploading ? 'Uploading...' : label}
        </button>

        <button
          type="button"
          onClick={() => setPickerOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-muted hover:text-ink transition-colors"
        >
          Reuse from Library ({data.mediaAssets.length})
        </button>

        {value && (
          <button
            type="button"
            onClick={() => void updateSelection(null)}
            className="inline-flex items-center gap-1 rounded-xl border border-line px-2.5 py-2 text-xs text-red-400 hover:bg-red-500/10"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      {value && (
        <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-2.5">
          {value.includes('application/pdf') || value.toLowerCase().endsWith('.pdf') ? (
            <span className="text-xs font-mono-tech text-accent px-2">PDF</span>
          ) : (
            <img src={value} alt="Selected asset" className="w-12 h-12 rounded-lg object-cover border border-line" />
          )}
          <span className="text-xs font-mono-tech text-muted truncate flex-1">{value.slice(0, 80)}</span>
        </div>
      )}

      {pickerOpen && (
        <div className="rounded-xl border border-line-strong bg-elevated p-3 max-h-52 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-2">
          {data.mediaAssets.length === 0 ? (
            <p className="col-span-full text-xs text-muted text-center py-4">Library is empty.</p>
          ) : (
            data.mediaAssets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => {
                  void updateSelection(asset.public_url, asset.mime_type).then((saved) => {
                    if (saved) setPickerOpen(false);
                  });
                }}
                className="rounded-lg border border-line bg-canvas p-1.5 text-left hover:border-accent transition-colors"
              >
                {asset.mime_type.startsWith('image/') ? (
                  <img
                    src={asset.public_url}
                    alt={asset.alt_text}
                    className="w-full h-16 object-cover rounded"
                  />
                ) : (
                  <div className="w-full h-16 rounded bg-surface flex items-center justify-center text-[10px] font-mono-tech text-accent">
                    {asset.mime_type.split('/')[1]?.toUpperCase() || 'FILE'}
                  </div>
                )}
                <p className="text-[10px] text-muted truncate mt-1">{asset.file_name}</p>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
