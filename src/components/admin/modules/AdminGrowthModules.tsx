import { useState } from 'react';
import { Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { useToast } from '../../../context/ToastContext';
import { uid } from '../../../lib/utils';
import type { CodingProfile, LearningItem, LearningStatus, Resume, ResumeTrack } from '../../../types/portfolio';
import { AdminHeader, AdminInput, AdminTextarea, Field, MediaUploadInput, ToggleSwitch } from '../AdminUI';

export function AdminCodingProfilesModule() {
  const { data, upsertItem, syncGitHubProfile } = usePortfolio();
  const { notify } = useToast();
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const handleSync = async (cp: CodingProfile) => {
    setSyncingId(cp.id);
    const { error } = await syncGitHubProfile(cp.username, cp.id);
    setSyncingId(null);
    if (error) notify('GitHub sync failed', 'error', error);
    else notify('GitHub stats synced', 'success', `Verified public data for @${cp.username}`);
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Coding Profiles"
        description="Connect real handles, sync GitHub public repos & followers directly, and never invent metrics."
      />

      <div className="space-y-4">
        {data.codingProfiles.map((cp) => (
          <CodingProfileCard
            key={cp.id}
            profile={cp}
            syncing={syncingId === cp.id}
            onSync={() => handleSync(cp)}
            onSave={async (next) => {
              const { error } = await upsertItem('codingProfiles', next, `Updated ${next.platform} profile`);
              if (error) notify('Save failed', 'error', error);
              else notify(`${next.platform} saved`, 'success');
            }}
          />
        ))}
      </div>
    </div>
  );
}

function CodingProfileCard({
  profile,
  syncing,
  onSync,
  onSave,
}: {
  profile: CodingProfile;
  syncing: boolean;
  onSync: () => void;
  onSave: (next: CodingProfile) => Promise<void>;
}) {
  const [draft, setDraft] = useState<CodingProfile>(profile);
  return (
    <div className="editorial-card rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-semibold text-ink">{draft.platform}</h3>
        <div className="flex items-center gap-2">
          {draft.platform === 'GitHub' && (
            <button
              type="button"
              onClick={onSync}
              disabled={syncing || !draft.username.trim()}
              className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1.5 text-xs font-medium text-accent disabled:opacity-40"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Sync GitHub API
            </button>
          )}
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-4 py-1.5 text-xs font-semibold"
          >
            <Save className="w-3 h-3" /> Save
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <Field label="Username">
          <AdminInput value={draft.username} onChange={(e) => setDraft({ ...draft, username: e.target.value })} />
        </Field>
        <Field label="Profile URL" className="sm:col-span-2">
          <AdminInput value={draft.profile_url} onChange={(e) => setDraft({ ...draft, profile_url: e.target.value })} />
        </Field>
        <Field label="Problems Solved">
          <AdminInput
            type="number"
            value={draft.problems_solved ?? ''}
            onChange={(e) => setDraft({ ...draft, problems_solved: e.target.value === '' ? null : Number(e.target.value) })}
          />
        </Field>
        <Field label="Contest Rating">
          <AdminInput
            type="number"
            value={draft.contest_rating ?? ''}
            onChange={(e) => setDraft({ ...draft, contest_rating: e.target.value === '' ? null : Number(e.target.value) })}
          />
        </Field>
        <Field label="Note" className="sm:col-span-3">
          <AdminInput value={draft.highlight_note} onChange={(e) => setDraft({ ...draft, highlight_note: e.target.value })} />
        </Field>
      </div>
      <ToggleSwitch
        checked={draft.stats_verified}
        onChange={(stats_verified) => setDraft({ ...draft, stats_verified })}
        label="Mark stats as verified"
      />
    </div>
  );
}

export function AdminResumeModule() {
  const { data, loading, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [title, setTitle] = useState('');
  const [track, setTrack] = useState<ResumeTrack>('Software Engineering');
  const [saving, setSaving] = useState(false);

  const addResume = async () => {
    if (!title.trim() || saving) return;
    setSaving(true);
    const item: Resume = {
      id: uid('res'),
      title: title.trim(),
      track,
      version_label: 'v1.0',
      file_url: null,
      notes: '',
      is_default: false,
      is_published: false,
      last_updated_label: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
    };
    try {
      const { error } = await upsertItem('resumes', item, `Created resume track "${item.title}"`);
      if (error) notify('Resume save failed', 'error', error);
      else {
        setTitle('');
        notify('Resume track added', 'success');
      }
    } catch (err) {
      notify('Resume save failed', 'error', err instanceof Error ? err.message : 'Unexpected save error.');
    } finally {
      setSaving(false);
    }
  };

  const setDefault = async (target: Resume) => {
    try {
      let error: string | null = null;
      for (const r of data.resumes) {
        if (r.is_default !== (r.id === target.id)) {
          const result = await upsertItem('resumes', { ...r, is_default: r.id === target.id });
          if (result.error) {
            error = result.error;
            break;
          }
        }
      }
      if (error) notify('Default resume update failed', 'error', error);
      else notify('Default resume updated', 'success', target.title);
    } catch (err) {
      notify('Default resume update failed', 'error', err instanceof Error ? err.message : 'Unexpected save error.');
    }
  };

  const removeResume = async (resume: Resume) => {
    try {
      const { error } = await deleteItem('resumes', resume.id);
      if (error) notify('Resume delete failed', 'error', error);
      else notify('Resume removed', 'success', resume.title);
    } catch (err) {
      notify('Resume delete failed', 'error', err instanceof Error ? err.message : 'Unexpected delete error.');
    }
  };

  if (loading) {
    return <p className="text-sm text-muted">Loading resume records...</p>;
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Resume Management"
        description="Upload separate PDF resumes for Software Engineering, AI/ML, and Full-Stack tracks."
      />

      <div className="editorial-card rounded-2xl p-5 flex flex-wrap gap-3 items-end">
        <Field label="New Resume Title" className="flex-1 min-w-[200px]">
          <AdminInput value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. SWE Internship Resume 2026" />
        </Field>
        <Field label="Track">
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value as ResumeTrack)}
            className="rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink"
          >
            <option>Software Engineering</option>
            <option>AI/ML</option>
            <option>Full-Stack Development</option>
            <option>General</option>
          </select>
        </Field>
        <button type="button" onClick={addResume} disabled={saving || !title.trim()} className="inline-flex items-center gap-1.5 rounded-xl bg-accent text-accent-ink px-4 py-2.5 text-xs font-semibold disabled:opacity-50">
          <Plus className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Add Track'}
        </button>
      </div>

      <div className="space-y-4">
        {data.resumes.map((r) => (
          <div key={r.id} className="editorial-card rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-ink">{r.title}</h3>
                <p className="text-xs text-muted">{r.track} · {r.version_label} · {r.last_updated_label}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDefault(r)}
                  className={
                    r.is_default
                      ? 'rounded-full bg-accent/15 border border-accent/40 px-3 py-1 text-[11px] font-mono-tech text-accent'
                      : 'rounded-full border border-line px-3 py-1 text-[11px] text-muted hover:text-ink'
                  }
                >
                  {r.is_default ? 'Default' : 'Set Default'}
                </button>
                <button type="button" onClick={() => void removeResume(r)} className="p-1.5 text-red-400">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <MediaUploadInput
              value={r.file_url}
              onChange={async (url) => {
                const { error } = await upsertItem('resumes', {
                  ...r,
                  file_url: url,
                  version_label: url ? 'Published' : 'Draft',
                  is_published: Boolean(url),
                  last_updated_label: url
                    ? `Updated ${new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}`
                    : 'Pending PDF upload',
                });
                if (error) throw new Error(error);
              }}
              category="resumes"
              accept="application/pdf"
              label="Upload PDF Resume"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminLearningModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState<LearningStatus>('Exploring');
  const [description, setDescription] = useState('');
  const [resourceLabel, setResourceLabel] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');

  const add = async () => {
    if (!topic.trim()) return;
    const item: LearningItem = {
      id: uid('lrn'),
      topic: topic.trim(),
      status,
      description: description.trim(),
      start_date: String(new Date().getFullYear()),
      resource_label: resourceLabel.trim(),
      resource_url: resourceUrl.trim() || null,
      related_project_slug: null,
      sort_order: data.learningItems.length + 1,
      is_published: true,
    };
    const { error } = await upsertItem('learningItems', item, `Added learning topic "${item.topic}"`);
    if (error) notify('Failed', 'error', error);
    else {
      setTopic('');
      setDescription('');
      setResourceLabel('');
      setResourceUrl('');
      notify('Topic added', 'success');
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Currently Exploring" description="Track ongoing engineering topics, resources, and related projects." />

      <div className="editorial-card rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Topic">
            <AdminInput value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="e.g. Kubernetes" />
          </Field>
          <Field label="Status">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as LearningStatus)}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink"
            >
              <option>Exploring</option>
              <option>Active</option>
              <option>Practicing</option>
              <option>Completed</option>
              <option>Paused</option>
            </select>
          </Field>
          <Field label="Resource Label">
            <AdminInput value={resourceLabel} onChange={(e) => setResourceLabel(e.target.value)} placeholder="Official Docs" />
          </Field>
        </div>
        <Field label="Description">
          <AdminTextarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Field label="Resource URL (optional)" className="flex-1 min-w-[220px]">
            <AdminInput value={resourceUrl} onChange={(e) => setResourceUrl(e.target.value)} placeholder="https://..." />
          </Field>
          <button type="button" onClick={add} className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2.5 text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> Add Topic
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.learningItems.map((item) => (
          <div key={item.id} className="editorial-card rounded-2xl p-5 flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono-tech uppercase tracking-wider text-accent">{item.status}</span>
              <h3 className="font-display text-base font-semibold text-ink mt-0.5">{item.topic}</h3>
              <p className="text-xs text-muted mt-1">{item.description}</p>
            </div>
            <button type="button" onClick={() => deleteItem('learningItems', item.id)} className="p-1.5 text-red-400 shrink-0">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
