import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { useToast } from '../../../context/ToastContext';
import { csvToList, listToCsv, uid } from '../../../lib/utils';
import type { PortraitShape, Profile, TimelineCategory, TimelineItem } from '../../../types/portfolio';
import {
  AdminHeader,
  AdminInput,
  AdminTextarea,
  Field,
  MediaUploadInput,
  StatusPill,
  ToggleSwitch,
} from '../AdminUI';
import { PortraitFrame } from '../../shared/PortraitFrame';

export function AdminProfileModule() {
  const { data, updateProfile } = usePortfolio();
  const { notify } = useToast();
  const [draft, setDraft] = useState<Profile>(data.profile);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const { error } = await updateProfile(draft);
    setSaving(false);
    if (error) notify('Save failed', 'error', error);
    else notify('Profile updated', 'success', 'Changes are live on the public portfolio.');
  };

  return (
    <div>
      <AdminHeader
        title="Profile & Portrait"
        description="Manage hero copy, identity, availability badge, and portrait crop focal point."
        actions={
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold hover:opacity-90 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 editorial-card rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Full Name">
              <AdminInput value={draft.full_name} onChange={(e) => setDraft({ ...draft, full_name: e.target.value })} />
            </Field>
            <Field label="Display Name">
              <AdminInput value={draft.display_name} onChange={(e) => setDraft({ ...draft, display_name: e.target.value })} />
            </Field>
            <Field label="Short Brand">
              <AdminInput value={draft.short_brand} onChange={(e) => setDraft({ ...draft, short_brand: e.target.value })} />
            </Field>
            <Field label="Monogram">
              <AdminInput value={draft.monogram} onChange={(e) => setDraft({ ...draft, monogram: e.target.value })} />
            </Field>
            <Field label="Intro Eyebrow Label">
              <AdminInput value={draft.intro_label} onChange={(e) => setDraft({ ...draft, intro_label: e.target.value })} />
            </Field>
            <Field label="Contact Email">
              <AdminInput type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
            </Field>
            <Field label="Location">
              <AdminInput value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
            </Field>
            <Field label="Degree Label">
              <AdminInput value={draft.degree_label} onChange={(e) => setDraft({ ...draft, degree_label: e.target.value })} />
            </Field>
            <Field label="Graduation Year">
              <AdminInput value={draft.graduation_year} onChange={(e) => setDraft({ ...draft, graduation_year: e.target.value })} />
            </Field>
            <Field label="Availability Text">
              <AdminInput value={draft.availability_status} onChange={(e) => setDraft({ ...draft, availability_status: e.target.value })} />
            </Field>
          </div>

          <ToggleSwitch
            checked={draft.is_available}
            onChange={(is_available) => setDraft({ ...draft, is_available })}
            label="Show live availability indicator in Hero"
          />

          <Field label="Primary Headline Statement">
            <AdminInput value={draft.headline} onChange={(e) => setDraft({ ...draft, headline: e.target.value })} />
          </Field>

          <Field label="Hero Bio Description">
            <AdminTextarea rows={3} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
          </Field>

          <Field label="Original Photograph">
            <MediaUploadInput
              value={draft.portrait_url}
              onChange={(url) => setDraft({ ...draft, portrait_url: url })}
              category="profile"
              accept="image/jpeg,image/png,image/webp"
              label="Upload Photograph"
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-line">
            <Field label="Frame Shape">
              <select
                value={draft.portrait_shape}
                onChange={(e) => setDraft({ ...draft, portrait_shape: e.target.value as PortraitShape })}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              >
                <option value="circle">Circle (ideal for round cutout)</option>
                <option value="portrait">Portrait 4:5 (rectangular photo)</option>
                <option value="square">Square 1:1</option>
              </select>
            </Field>
            <Field label={`Focal Point X (${draft.portrait_focal_x}%)`}>
              <input
                type="range"
                min={0}
                max={100}
                value={draft.portrait_focal_x}
                onChange={(e) => setDraft({ ...draft, portrait_focal_x: Number(e.target.value) })}
                className="w-full accent-[#b6f36a]"
              />
            </Field>
            <Field label={`Focal Point Y (${draft.portrait_focal_y}%)`}>
              <input
                type="range"
                min={0}
                max={100}
                value={draft.portrait_focal_y}
                onChange={(e) => setDraft({ ...draft, portrait_focal_y: Number(e.target.value) })}
                className="w-full accent-[#b6f36a]"
              />
            </Field>
          </div>
        </div>

        <div className="xl:col-span-4 space-y-3">
          <p className="section-eyebrow">Live Hero Portrait Preview</p>
          <PortraitFrame profile={draft} />
        </div>
      </div>
    </div>
  );
}

export function AdminAboutModule() {
  const { data, updateProfile, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [draft, setDraft] = useState<Profile>(data.profile);
  const [interestsCsv, setInterestsCsv] = useState(listToCsv(data.profile.technical_interests));
  const [outsideCsv, setOutsideCsv] = useState(listToCsv(data.profile.interests_outside_coding));

  const [newItem, setNewItem] = useState<Partial<TimelineItem>>({
    year_label: '',
    title: '',
    category: 'Milestone',
    description: '',
    is_published: true,
  });

  const saveAbout = async () => {
    const { error } = await updateProfile({
      ...draft,
      technical_interests: csvToList(interestsCsv),
      interests_outside_coding: csvToList(outsideCsv),
    });
    if (error) notify('Failed to save', 'error', error);
    else notify('About section updated', 'success');
  };

  const addTimeline = async () => {
    if (!newItem.year_label?.trim() || !newItem.title?.trim()) {
      notify('Enter a year and title', 'error');
      return;
    }
    const item: TimelineItem = {
      id: uid('tl'),
      year_label: newItem.year_label.trim(),
      title: newItem.title.trim(),
      category: (newItem.category as TimelineCategory) || 'Milestone',
      description: newItem.description?.trim() || '',
      sort_order: data.timeline.length + 1,
      is_published: newItem.is_published ?? true,
    };
    const { error } = await upsertItem('timeline', item, `Added timeline milestone "${item.title}"`);
    if (error) notify('Failed to add milestone', 'error', error);
    else {
      notify('Milestone added', 'success');
      setNewItem({ year_label: '', title: '', category: 'Milestone', description: '', is_published: true });
    }
  };

  return (
    <div className="space-y-8">
      <AdminHeader
        title="About & Timeline"
        description="Edit your story, philosophy, interests, and chronological journey."
        actions={
          <button
            type="button"
            onClick={saveAbout}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" />
            Save About Copy
          </button>
        }
      />

      <div className="editorial-card rounded-2xl p-6 space-y-4">
        <Field label="Large Editorial Statement">
          <AdminInput
            value={draft.editorial_statement}
            onChange={(e) => setDraft({ ...draft, editorial_statement: e.target.value })}
          />
        </Field>
        <Field label="Personal Introduction">
          <AdminTextarea
            rows={3}
            value={draft.about_intro}
            onChange={(e) => setDraft({ ...draft, about_intro: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Academic Background">
            <AdminTextarea
              rows={3}
              value={draft.academic_background}
              onChange={(e) => setDraft({ ...draft, academic_background: e.target.value })}
            />
          </Field>
          <Field label="Career Goals">
            <AdminTextarea
              rows={3}
              value={draft.career_goals}
              onChange={(e) => setDraft({ ...draft, career_goals: e.target.value })}
            />
          </Field>
        </div>
        <Field label="Engineering Philosophy">
          <AdminTextarea
            rows={2}
            value={draft.engineering_philosophy}
            onChange={(e) => setDraft({ ...draft, engineering_philosophy: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Technical Interests (comma-separated)">
            <AdminInput value={interestsCsv} onChange={(e) => setInterestsCsv(e.target.value)} />
          </Field>
          <Field label="Interests Outside Coding (comma-separated)">
            <AdminInput value={outsideCsv} onChange={(e) => setOutsideCsv(e.target.value)} />
          </Field>
        </div>
      </div>

      {/* Timeline CRUD */}
      <div className="editorial-card rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-xl font-semibold text-ink">Journey Timeline</h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-xl border border-line bg-canvas">
          <AdminInput
            placeholder="Year (e.g. 2026)"
            value={newItem.year_label || ''}
            onChange={(e) => setNewItem({ ...newItem, year_label: e.target.value })}
            className="md:col-span-2"
          />
          <AdminInput
            placeholder="Milestone title"
            value={newItem.title || ''}
            onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
            className="md:col-span-4"
          />
          <select
            value={newItem.category || 'Milestone'}
            onChange={(e) => setNewItem({ ...newItem, category: e.target.value as TimelineCategory })}
            className="md:col-span-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs text-ink"
          >
            <option>Academic</option>
            <option>Learning</option>
            <option>Project</option>
            <option>Internship</option>
            <option>Hackathon</option>
            <option>Milestone</option>
          </select>
          <AdminInput
            placeholder="Short description"
            value={newItem.description || ''}
            onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
            className="md:col-span-3"
          />
          <button
            type="button"
            onClick={addTimeline}
            className="md:col-span-1 inline-flex items-center justify-center rounded-xl bg-accent text-accent-ink px-3 py-2 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5">
          {data.timeline
            .slice()
            .sort((a, b) => a.sort_order - b.sort_order)
            .map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono-tech text-accent">{item.year_label}</span>
                    <span className="text-sm font-medium text-ink">{item.title}</span>
                    <StatusPill active={item.is_published} />
                  </div>
                  <p className="text-xs text-muted mt-0.5">{item.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      upsertItem('timeline', { ...item, is_published: !item.is_published })
                    }
                    className="text-xs border border-line rounded-lg px-2.5 py-1 text-muted hover:text-ink"
                  >
                    {item.is_published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem('timeline', item.id, `Deleted timeline item "${item.title}"`)}
                    aria-label="Delete timeline item"
                    className="p-1.5 text-red-400 hover:bg-red-500/10 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
