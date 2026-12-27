import { useRef, useState } from 'react';
import {
  Archive,
  Check,
  Copy,
  Download,
  Mail,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { useToast } from '../../../context/ToastContext';
import { validateUploadFile } from '../../../lib/validation';
import { formatBytes, formatDate, uid } from '../../../lib/utils';
import type { SiteSettings, SocialLink } from '../../../types/portfolio';
import { AdminHeader, AdminInput, AdminTextarea, Field, MediaUploadInput, ToggleSwitch } from '../AdminUI';

export function AdminMessagesModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const [filter, setFilter] = useState<'all' | 'unread' | 'archived'>('all');

  const visible = data.contactMessages.filter((m) => {
    if (filter === 'unread') return !m.is_read && !m.is_archived;
    if (filter === 'archived') return m.is_archived;
    return !m.is_archived;
  });

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Contact Messages"
        description="Inbox for inquiries submitted through the public contact form."
        actions={
          <div className="flex gap-1.5">
            {(['all', 'unread', 'archived'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={
                  filter === f
                    ? 'rounded-full bg-accent text-accent-ink px-3.5 py-1.5 text-xs font-semibold capitalize'
                    : 'rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs text-muted capitalize'
                }
              >
                {f}
              </button>
            ))}
          </div>
        }
      />

      {visible.length === 0 ? (
        <div className="editorial-card rounded-2xl p-12 text-center">
          <Mail className="w-7 h-7 text-muted mx-auto mb-3" />
          <p className="text-sm text-muted">No messages in this view.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((m) => (
            <div key={m.id} className="editorial-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    {!m.is_read && <span className="w-2 h-2 rounded-full bg-accent" />}
                    <h3 className="font-display text-lg font-semibold text-ink">{m.subject}</h3>
                  </div>
                  <p className="text-xs text-muted mt-0.5">
                    From <span className="text-ink">{m.name}</span> ({m.email}) · {formatDate(m.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => upsertItem('contactMessages', { ...m, is_read: !m.is_read })}
                    className="rounded-lg border border-line px-2.5 py-1 text-xs text-muted hover:text-ink"
                  >
                    <Check className="w-3.5 h-3.5 inline mr-1" />
                    {m.is_read ? 'Unread' : 'Mark read'}
                  </button>
                  <button
                    type="button"
                    onClick={() => upsertItem('contactMessages', { ...m, is_archived: !m.is_archived })}
                    className="rounded-lg border border-line px-2.5 py-1 text-xs text-muted hover:text-ink"
                  >
                    <Archive className="w-3.5 h-3.5 inline mr-1" />
                    {m.is_archived ? 'Restore' : 'Archive'}
                  </button>
                  <a
                    href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}
                    className="rounded-lg bg-accent text-accent-ink px-3 py-1 text-xs font-semibold"
                  >
                    Reply
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete message from ${m.name}?`)) {
                        deleteItem('contactMessages', m.id);
                      }
                    }}
                    className="p-1.5 text-red-400"
                    aria-label="Delete message"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-ink/90 whitespace-pre-wrap leading-relaxed border-t border-line pt-3">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminMediaLibraryModule() {
  const { data, uploadMediaFile, deleteMediaAsset } = usePortfolio();
  const { notify } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [uploadCat, setUploadCat] = useState('general');
  const [dragging, setDragging] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    for (const file of Array.from(files)) {
      const err = validateUploadFile(file);
      if (err) {
        notify('Skipped invalid file', 'error', err);
        continue;
      }
      const { error } = await uploadMediaFile(file, uploadCat);
      if (error) notify(`Failed: ${file.name}`, 'error', error);
      else notify('Uploaded', 'success', file.name);
    }
  };

  const categories = ['all', ...Array.from(new Set(data.mediaAssets.map((a) => a.category)))];
  const filtered = data.mediaAssets.filter((a) => {
    if (category !== 'all' && a.category !== category) return false;
    if (!query.trim()) return true;
    return a.file_name.toLowerCase().includes(query.toLowerCase()) || a.category.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Media Library"
        description="Centralized asset manager for JPG, PNG, WEBP, PDF, and MP4 files. Reuse across projects, blog, certificates, and gallery."
      />

      {/* Drag & drop zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`rounded-3xl border-2 border-dashed p-8 text-center transition-colors ${
          dragging ? 'border-accent bg-accent/5' : 'border-line-strong bg-surface/50'
        }`}
      >
        <Upload className="w-7 h-7 text-accent mx-auto mb-3" />
        <p className="font-display text-lg font-medium text-ink">Drag &amp; drop files here</p>
        <p className="text-xs text-muted mt-1">JPG, JPEG, PNG, WEBP, PDF, MP4 · Max 25 MB per file</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <select
            value={uploadCat}
            onChange={(e) => setUploadCat(e.target.value)}
            className="rounded-full border border-line bg-canvas px-3.5 py-2 text-xs text-ink"
          >
            <option value="general">Category: general</option>
            <option value="profile">Category: profile</option>
            <option value="projects">Category: projects</option>
            <option value="certificates">Category: certificates</option>
            <option value="resumes">Category: resumes</option>
            <option value="gallery">Category: gallery</option>
            <option value="blog">Category: blog</option>
          </select>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf,video/mp4"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold"
          >
            Browse Files
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative max-w-xs w-full">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <AdminInput placeholder="Search assets..." value={query} onChange={(e) => setQuery(e.target.value)} className="pl-10" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={
                category === c
                  ? 'rounded-full bg-accent text-accent-ink px-3 py-1 text-xs font-medium capitalize'
                  : 'rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted capitalize'
              }
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((asset) => (
          <div key={asset.id} className="editorial-card rounded-2xl overflow-hidden flex flex-col">
            {asset.mime_type.startsWith('image/') ? (
              <img src={asset.public_url} alt={asset.alt_text} className="w-full h-36 object-cover bg-elevated" />
            ) : (
              <div className="w-full h-36 bg-canvas flex items-center justify-center font-mono-tech text-sm text-accent">
                {asset.mime_type.split('/')[1]?.toUpperCase() || 'FILE'}
              </div>
            )}
            <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-ink truncate" title={asset.file_name}>
                  {asset.file_name}
                </p>
                <p className="text-[10px] font-mono-tech text-muted mt-0.5">
                  {asset.category} · {formatBytes(asset.size_bytes)}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(asset.public_url);
                    notify('URL copied', 'info');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-accent"
                >
                  <Copy className="w-3 h-3" /> Copy URL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete media asset "${asset.file_name}"?`)) {
                      deleteMediaAsset(asset);
                    }
                  }}
                  aria-label="Delete asset"
                  className="text-red-400 hover:opacity-80"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSeoModule() {
  const { data, updateSettings } = usePortfolio();
  const { notify } = useToast();
  const [draft, setDraft] = useState<SiteSettings>(data.settings);

  const save = async () => {
    const { error } = await updateSettings(draft);
    if (error) notify('Failed', 'error', error);
    else notify('SEO metadata saved', 'success');
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="SEO & Metadata"
        description="Configure page titles, meta descriptions, canonical URLs, Open Graph image, and analytics ID."
        actions={
          <button type="button" onClick={save} className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold">
            <Save className="w-3.5 h-3.5" /> Save SEO
          </button>
        }
      />

      <div className="editorial-card rounded-2xl p-6 space-y-4">
        <Field label="Default Site Title">
          <AdminInput value={draft.site_title} onChange={(e) => setDraft({ ...draft, site_title: e.target.value })} />
        </Field>
        <Field label="Meta Description">
          <AdminTextarea rows={3} value={draft.meta_description} onChange={(e) => setDraft({ ...draft, meta_description: e.target.value })} />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Keywords">
            <AdminInput value={draft.keywords} onChange={(e) => setDraft({ ...draft, keywords: e.target.value })} />
          </Field>
          <Field label="Canonical URL">
            <AdminInput value={draft.canonical_url} onChange={(e) => setDraft({ ...draft, canonical_url: e.target.value })} />
          </Field>
        </div>
        <Field label="Open Graph Sharing Image">
          <MediaUploadInput value={draft.og_image_url} onChange={(url) => setDraft({ ...draft, og_image_url: url })} category="seo" accept="image/jpeg,image/png,image/webp" />
        </Field>
        <Field label="Analytics Measurement ID (optional)">
          <AdminInput placeholder="G-XXXXXXXXXX" value={draft.analytics_id} onChange={(e) => setDraft({ ...draft, analytics_id: e.target.value })} />
        </Field>
      </div>
    </div>
  );
}

export function AdminSettingsModule() {
  const { data, mode, updateSettings, upsertItem, deleteItem, exportBackupJson, resetLocalPreview } = usePortfolio();
  const { notify } = useToast();
  const [draft, setDraft] = useState<SiteSettings>(data.settings);
  const [newSocial, setNewSocial] = useState({ platform: '', label: '', url: '', icon_key: 'link' });

  const save = async () => {
    const { error } = await updateSettings(draft);
    if (error) notify('Failed', 'error', error);
    else notify('Settings saved', 'success');
  };

  const addSocial = async () => {
    if (!newSocial.platform.trim() || !newSocial.url.trim()) return;
    const item: SocialLink = {
      id: uid('soc'),
      platform: newSocial.platform.trim(),
      label: newSocial.label.trim() || newSocial.platform.trim(),
      url: newSocial.url.trim(),
      icon_key: newSocial.icon_key,
      show_in_hero: true,
      show_in_footer: true,
      sort_order: data.socialLinks.length + 1,
      is_published: true,
    };
    await upsertItem('socialLinks', item, `Added social link ${item.platform}`);
    setNewSocial({ platform: '', label: '', url: '', icon_key: 'link' });
    notify('Social link added', 'success');
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Settings & Integrations"
        description="Manage feature flags, announcements, social profiles, backups, and backend mode."
        actions={
          <button type="button" onClick={save} className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold">
            <Save className="w-3.5 h-3.5" /> Save Settings
          </button>
        }
      />

      <div className="editorial-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap gap-6">
          <ToggleSwitch checked={draft.enable_command_palette} onChange={(v) => setDraft({ ...draft, enable_command_palette: v })} label="Enable Command Palette (⌘K)" />
          <ToggleSwitch checked={draft.enable_terminal} onChange={(v) => setDraft({ ...draft, enable_terminal: v })} label="Enable Interactive Terminal" />
          <ToggleSwitch checked={draft.enable_assistant} onChange={(v) => setDraft({ ...draft, enable_assistant: v })} label="Enable Verified-Data Portfolio Guide" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-line">
          <Field label="Top Announcement Banner">
            <AdminInput value={draft.announcement_text} onChange={(e) => setDraft({ ...draft, announcement_text: e.target.value })} placeholder="e.g. Open for Summer 2026 SWE Internships" />
          </Field>
          <Field label="Footer Note">
            <AdminInput value={draft.footer_note} onChange={(e) => setDraft({ ...draft, footer_note: e.target.value })} />
          </Field>
        </div>
        <ToggleSwitch checked={draft.announcement_active} onChange={(v) => setDraft({ ...draft, announcement_active: v })} label="Display announcement banner" />
      </div>

      {/* Social Links Manager */}
      <div className="editorial-card rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-ink">Social Links</h2>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <AdminInput placeholder="Platform" value={newSocial.platform} onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })} className="md:col-span-3" />
          <AdminInput placeholder="https://..." value={newSocial.url} onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })} className="md:col-span-5" />
          <select value={newSocial.icon_key} onChange={(e) => setNewSocial({ ...newSocial, icon_key: e.target.value })} className="md:col-span-2 rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-ink">
            <option value="github">github</option>
            <option value="linkedin">linkedin</option>
            <option value="code">code</option>
            <option value="mail">mail</option>
            <option value="globe">globe</option>
            <option value="link">link</option>
          </select>
          <button type="button" onClick={addSocial} className="md:col-span-2 rounded-xl bg-accent text-accent-ink text-xs font-semibold inline-flex items-center justify-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
        <div className="space-y-2">
          {data.socialLinks.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-4 py-2.5 text-xs">
              <div className="min-w-0">
                <span className="font-medium text-ink mr-2">{s.platform}</span>
                <span className="font-mono-tech text-muted truncate">{s.url}</span>
              </div>
              <button type="button" onClick={() => deleteItem('socialLinks', s.id)} className="text-red-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Data Backup */}
      <div className="editorial-card rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-base font-semibold text-ink">Data Export &amp; Maintenance</p>
          <p className="text-xs text-muted mt-0.5">
            Active storage backend: <span className="text-accent font-mono-tech">{mode === 'supabase' ? 'Supabase PostgreSQL' : 'Local Browser Preview'}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportBackupJson}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-medium text-ink hover:border-accent"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON Backup
          </button>
          {mode === 'local' && (
            <button
              type="button"
              onClick={() => {
                resetLocalPreview();
                notify('Reset to starter defaults', 'info');
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 px-4 py-2 text-xs text-red-400 hover:bg-red-500/10"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Preview Data
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
