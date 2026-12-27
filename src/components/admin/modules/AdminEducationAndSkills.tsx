import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { useToast } from '../../../context/ToastContext';
import { linesToList, listToLines, slugify, uid } from '../../../lib/utils';
import type { Education, SemesterResult, Skill, SkillCategory } from '../../../types/portfolio';
import { AdminHeader, AdminInput, AdminTextarea, Field, MediaUploadInput, ToggleSwitch } from '../AdminUI';

export function AdminEducationModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [editing, setEditing] = useState<Education>(
    data.education[0] || {
      id: uid('edu'),
      institution: '',
      degree: '',
      specialization: '',
      initial_track: 'CSE Core',
      current_track: 'CSE – Artificial Intelligence and Machine Learning (AI/ML)',
      track_transition: 'From the beginning of the 3rd year onwards',
      location: '',
      start_year: '2024',
      end_year: '2028',
      cgpa: '',
      cgpa_scale: '10.0',
      description: '',
      logo_url: null,
      campus_photo_url: null,
      highlights: [],
      scholarships: [],
      semester_results: [],
      sort_order: 1,
      is_published: true,
    }
  );
  const [highlightsText, setHighlightsText] = useState(listToLines(editing.highlights));
  const [semLabel, setSemLabel] = useState('');
  const [semSgpa, setSemSgpa] = useState('');

  const save = async () => {
    const next: Education = { ...editing, highlights: linesToList(highlightsText) };
    const { error } = await upsertItem('education', next, `Saved education: ${next.institution}`);
    if (error) notify('Failed to save', 'error', error);
    else notify('Education updated', 'success');
  };

  const addSemester = () => {
    if (!semLabel.trim() || !semSgpa.trim()) return;
    const nextSem: SemesterResult = { semester: semLabel.trim(), sgpa: semSgpa.trim(), is_public: false };
    setEditing({ ...editing, semester_results: [...(editing.semester_results || []), nextSem] });
    setSemLabel('');
    setSemSgpa('');
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Education & Academics"
        description="Manage degree details, CGPA, logos, and semester results (private by default)."
        actions={
          <button
            type="button"
            onClick={save}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" />
            Save Education
          </button>
        }
      />

      {data.education.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {data.education.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => {
                setEditing(e);
                setHighlightsText(listToLines(e.highlights));
              }}
              className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs text-ink"
            >
              {e.institution}
            </button>
          ))}
        </div>
      )}

      <div className="editorial-card rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Institution">
            <AdminInput value={editing.institution} onChange={(e) => setEditing({ ...editing, institution: e.target.value })} />
          </Field>
          <Field label="Location">
            <AdminInput value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} />
          </Field>
          <Field label="Degree">
            <AdminInput value={editing.degree} onChange={(e) => setEditing({ ...editing, degree: e.target.value })} />
          </Field>
          <Field label="Specialization / Summary">
            <AdminInput value={editing.specialization} onChange={(e) => setEditing({ ...editing, specialization: e.target.value })} />
          </Field>
          <Field label="Initial Academic Track">
            <AdminInput
              placeholder="e.g. CSE Core"
              value={editing.initial_track || ''}
              onChange={(e) => setEditing({ ...editing, initial_track: e.target.value })}
            />
          </Field>
          <Field label="Current Academic Track">
            <AdminInput
              placeholder="e.g. CSE – AI/ML"
              value={editing.current_track || ''}
              onChange={(e) => setEditing({ ...editing, current_track: e.target.value })}
            />
          </Field>
          <Field label="Track Transition Timing" className="sm:col-span-2">
            <AdminInput
              placeholder="e.g. From the beginning of the 3rd year onwards"
              value={editing.track_transition || ''}
              onChange={(e) => setEditing({ ...editing, track_transition: e.target.value })}
            />
          </Field>
          <Field label="Start Year">
            <AdminInput value={editing.start_year} onChange={(e) => setEditing({ ...editing, start_year: e.target.value })} />
          </Field>
          <Field label="End Year">
            <AdminInput value={editing.end_year} onChange={(e) => setEditing({ ...editing, end_year: e.target.value })} />
          </Field>
          <Field label="CGPA">
            <AdminInput value={editing.cgpa} onChange={(e) => setEditing({ ...editing, cgpa: e.target.value })} />
          </Field>
          <Field label="Scale">
            <AdminInput value={editing.cgpa_scale} onChange={(e) => setEditing({ ...editing, cgpa_scale: e.target.value })} />
          </Field>
        </div>

        <Field label="Description">
          <AdminTextarea rows={3} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
        </Field>

        <Field label="Academic Highlights (one per line)">
          <AdminTextarea rows={3} value={highlightsText} onChange={(e) => setHighlightsText(e.target.value)} />
        </Field>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Field label="University Logo">
            <MediaUploadInput
              value={editing.logo_url}
              onChange={(url) => setEditing({ ...editing, logo_url: url })}
              category="education"
              accept="image/jpeg,image/png,image/webp"
            />
          </Field>
          <Field label="Campus Photograph">
            <MediaUploadInput
              value={editing.campus_photo_url}
              onChange={(url) => setEditing({ ...editing, campus_photo_url: url })}
              category="education"
              accept="image/jpeg,image/png,image/webp"
            />
          </Field>
        </div>

        {/* Semester results privacy control */}
        <div className="pt-4 border-t border-line space-y-3">
          <p className="section-eyebrow text-accent">Semester Results (Hidden unless marked Public)</p>
          <div className="flex flex-wrap gap-2">
            <AdminInput placeholder="Semester 1" value={semLabel} onChange={(e) => setSemLabel(e.target.value)} className="w-40" />
            <AdminInput placeholder="SGPA" value={semSgpa} onChange={(e) => setSemSgpa(e.target.value)} className="w-28" />
            <button type="button" onClick={addSemester} className="inline-flex items-center gap-1 rounded-xl bg-surface border border-line-strong px-3.5 py-2 text-xs text-ink">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {(editing.semester_results || []).map((sem, idx) => (
            <div key={`${sem.semester}-${idx}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-4 py-2.5 text-xs">
              <span className="font-medium text-ink">
                {sem.semester} — <span className="font-mono-tech text-accent">{sem.sgpa}</span>
              </span>
              <div className="flex items-center gap-3">
                <ToggleSwitch
                  checked={sem.is_public}
                  onChange={(pub) => {
                    const next = editing.semester_results.map((s, i) => (i === idx ? { ...s, is_public: pub } : s));
                    setEditing({ ...editing, semester_results: next });
                  }}
                  label={sem.is_public ? 'Public' : 'Private'}
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({ ...editing, semester_results: editing.semester_results.filter((_, i) => i !== idx) })
                  }
                  className="text-red-400 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-3 flex items-center justify-between">
          <ToggleSwitch
            checked={editing.is_published}
            onChange={(is_published) => setEditing({ ...editing, is_published })}
            label="Published on public portfolio"
          />
          {data.education.length > 1 && (
            <button
              type="button"
              onClick={() => deleteItem('education', editing.id)}
              className="text-xs text-red-400 hover:underline"
            >
              Delete entry
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminSkillsModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [skillName, setSkillName] = useState('');
  const [skillCat, setSkillCat] = useState(data.skillCategories[0]?.id || '');
  const [skillProf, setSkillProf] = useState('');
  const [skillProj, setSkillProj] = useState('');

  const addCategory = async () => {
    if (!catName.trim()) return;
    const cat: SkillCategory = {
      id: uid('cat'),
      name: catName.trim(),
      slug: slugify(catName),
      description: catDesc.trim(),
      sort_order: data.skillCategories.length + 1,
      is_published: true,
    };
    const { error } = await upsertItem('skillCategories', cat, `Added skill category "${cat.name}"`);
    if (error) notify('Failed', 'error', error);
    else {
      notify('Category created', 'success');
      setCatName('');
      setCatDesc('');
    }
  };

  const addSkill = async () => {
    if (!skillName.trim() || !skillCat) {
      notify('Enter a skill name and category', 'error');
      return;
    }
    const sk: Skill = {
      id: uid('sk'),
      category_id: skillCat,
      name: skillName.trim(),
      icon_key: 'code',
      proficiency_label: skillProf.trim(),
      related_project_slug: skillProj || null,
      sort_order: data.skills.length + 1,
      is_published: true,
    };
    const { error } = await upsertItem('skills', sk, `Added skill "${sk.name}"`);
    if (error) notify('Failed', 'error', error);
    else {
      notify('Skill added', 'success');
      setSkillName('');
      setSkillProf('');
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Skills & Categories"
        description="Add unlimited skill categories, proficiency labels, and link skills directly to projects."
      />

      {/* Add Category */}
      <div className="editorial-card rounded-2xl p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-ink">New Skill Category</h2>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <AdminInput placeholder="Category name (e.g. Cloud)" value={catName} onChange={(e) => setCatName(e.target.value)} className="md:col-span-4" />
          <AdminInput placeholder="Short description" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} className="md:col-span-6" />
          <button type="button" onClick={addCategory} className="md:col-span-2 rounded-xl bg-accent text-accent-ink py-2.5 text-xs font-semibold">
            Add Category
          </button>
        </div>
      </div>

      {/* Add Skill */}
      <div className="editorial-card rounded-2xl p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-ink">Add Skill</h2>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <AdminInput placeholder="Skill (e.g. PyTorch)" value={skillName} onChange={(e) => setSkillName(e.target.value)} className="md:col-span-3" />
          <select
            value={skillCat}
            onChange={(e) => setSkillCat(e.target.value)}
            className="md:col-span-3 rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-ink"
          >
            {data.skillCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <AdminInput placeholder="Label (optional)" value={skillProf} onChange={(e) => setSkillProf(e.target.value)} className="md:col-span-2" />
          <select
            value={skillProj}
            onChange={(e) => setSkillProj(e.target.value)}
            className="md:col-span-2 rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-ink"
          >
            <option value="">Link project (opt)</option>
            {data.projects.map((p) => (
              <option key={p.id} value={p.slug}>{p.title}</option>
            ))}
          </select>
          <button type="button" onClick={addSkill} className="md:col-span-2 rounded-xl bg-accent text-accent-ink py-2.5 text-xs font-semibold">
            Add Skill
          </button>
        </div>
      </div>

      {/* Category Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.skillCategories.map((cat) => {
          const list = data.skills.filter((s) => s.category_id === cat.id);
          return (
            <div key={cat.id} className="editorial-card rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-ink">{cat.name}</h3>
                <button
                  type="button"
                  onClick={() => deleteItem('skillCategories', cat.id, `Deleted category ${cat.name}`)}
                  className="text-xs text-red-400 hover:underline"
                >
                  Remove
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {list.map((sk) => (
                  <span key={sk.id} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1 text-xs text-ink">
                    {sk.name}
                    <button
                      type="button"
                      onClick={() => deleteItem('skills', sk.id, `Deleted skill ${sk.name}`)}
                      aria-label={`Remove ${sk.name}`}
                      className="text-muted hover:text-red-400"
                    >
                      ×
                    </button>
                  </span>
                ))}
                {list.length === 0 && <span className="text-xs text-muted">No skills yet.</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
