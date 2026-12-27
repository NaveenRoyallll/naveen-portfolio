import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink, Plus, Save, Search, Star, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { useToast } from '../../../context/ToastContext';
import {
  csvToList,
  linesToList,
  listToCsv,
  listToLines,
  slugify,
  uid,
} from '../../../lib/utils';
import type { Project, ProjectCategory, ProjectImage, ProjectStatus } from '../../../types/portfolio';
import {
  AdminHeader,
  AdminInput,
  AdminTextarea,
  Field,
  MediaUploadInput,
  StatusPill,
  ToggleSwitch,
} from '../AdminUI';

function createBlankProject(order: number): Project {
  return {
    id: uid('proj'),
    slug: '',
    title: '',
    tagline: '',
    category: 'Full-Stack',
    status: 'In Progress',
    thumbnail_url: null,
    tech_stack: [],
    overview: '',
    problem_statement: '',
    objectives: [],
    proposed_solution: '',
    individual_contribution: '',
    key_features: [],
    technical_architecture: '',
    demo_video_url: null,
    github_url: null,
    live_url: null,
    challenges: [],
    lessons_learned: [],
    future_improvements: [],
    contributors: ['Naveen Kumar Veeramsetty'],
    is_featured: false,
    is_published: false,
    sort_order: order,
  };
}

export function AdminProjectsModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Project | null>(null);
  const [techCsv, setTechCsv] = useState('');
  const [objectivesText, setObjectivesText] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [challengesText, setChallengesText] = useState('');
  const [lessonsText, setLessonsText] = useState('');
  const [futureText, setFutureText] = useState('');
  const [contribCsv, setContribCsv] = useState('');
  const [newImgCaption, setNewImgCaption] = useState('');

  const openEditor = (proj: Project) => {
    setEditing({ ...proj });
    setTechCsv(listToCsv(proj.tech_stack));
    setObjectivesText(listToLines(proj.objectives));
    setFeaturesText(listToLines(proj.key_features));
    setChallengesText(listToLines(proj.challenges));
    setLessonsText(listToLines(proj.lessons_learned));
    setFutureText(listToLines(proj.future_improvements));
    setContribCsv(listToCsv(proj.contributors));
  };

  const saveProject = async () => {
    if (!editing) return;
    if (!editing.title.trim()) {
      notify('Project title is required', 'error');
      return;
    }
    const next: Project = {
      ...editing,
      slug: editing.slug.trim() ? slugify(editing.slug) : slugify(editing.title),
      tech_stack: csvToList(techCsv),
      objectives: linesToList(objectivesText),
      key_features: linesToList(featuresText),
      challenges: linesToList(challengesText),
      lessons_learned: linesToList(lessonsText),
      future_improvements: linesToList(futureText),
      contributors: csvToList(contribCsv),
    };
    const { error } = await upsertItem('projects', next, `Saved project "${next.title}"`);
    if (error) notify('Save failed', 'error', error);
    else {
      notify('Project saved', 'success', next.is_published ? 'Published live.' : 'Saved as draft.');
      setEditing(null);
    }
  };

  const moveOrder = async (proj: Project, dir: -1 | 1) => {
    const sorted = [...data.projects].sort((a, b) => a.sort_order - b.sort_order);
    const idx = sorted.findIndex((p) => p.id === proj.id);
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const other = sorted[targetIdx];
    await upsertItem('projects', { ...proj, sort_order: other.sort_order });
    await upsertItem('projects', { ...other, sort_order: proj.sort_order });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...data.projects]
      .sort((a, b) => a.sort_order - b.sort_order)
      .filter((p) => !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
  }, [data.projects, query]);

  const addGalleryImage = async (url: string | null) => {
    if (!url || !editing) return;
    const img: ProjectImage = {
      id: uid('pimg'),
      project_id: editing.id,
      image_url: url,
      caption: newImgCaption.trim(),
      sort_order: data.projectImages.filter((x) => x.project_id === editing.id).length + 1,
    };
    const { error } = await upsertItem('projectImages', img, `Added screenshot to ${editing.title}`);
    if (error) notify('Failed', 'error', error);
    else {
      setNewImgCaption('');
      notify('Screenshot attached', 'success');
    }
  };

  if (editing) {
    const gallery = data.projectImages.filter((x) => x.project_id === editing.id);
    return (
      <div className="space-y-6">
        <AdminHeader
          title={editing.title ? `Edit: ${editing.title}` : 'New Project Case Study'}
          description="All 15 case study fields persist cleanly to PostgreSQL."
          actions={
            <>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-xs text-muted hover:text-ink"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
              <button
                type="button"
                onClick={saveProject}
                className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" /> Save Project
              </button>
            </>
          }
        />

        <div className="editorial-card rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Field label="Title" className="lg:col-span-2">
              <AdminInput value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </Field>
            <Field label="Slug (URL)">
              <AdminInput
                placeholder="auto-from-title"
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              />
            </Field>
            <Field label="Category">
              <select
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value as ProjectCategory })}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink"
              >
                <option>AI/ML</option>
                <option>Full-Stack</option>
                <option>Frontend</option>
                <option>Backend</option>
                <option>Other</option>
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Short Tagline" className="sm:col-span-2">
              <AdminInput value={editing.tagline} onChange={(e) => setEditing({ ...editing, tagline: e.target.value })} />
            </Field>
            <Field label="Status">
              <select
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value as ProjectStatus })}
                className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink"
              >
                <option>Planning</option>
                <option>In Progress</option>
                <option>Prototype</option>
                <option>Completed</option>
                <option>Deployed</option>
                <option>Archived</option>
              </select>
            </Field>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <ToggleSwitch
              checked={editing.is_published}
              onChange={(is_published) => setEditing({ ...editing, is_published })}
              label="Published publicly"
            />
            <ToggleSwitch
              checked={editing.is_featured}
              onChange={(is_featured) => setEditing({ ...editing, is_featured })}
              label="Featured project"
            />
          </div>

          <Field label="Thumbnail Image">
            <MediaUploadInput
              value={editing.thumbnail_url}
              onChange={(url) => setEditing({ ...editing, thumbnail_url: url })}
              category="projects"
              accept="image/jpeg,image/png,image/webp"
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="GitHub URL">
              <AdminInput placeholder="https://github.com/..." value={editing.github_url || ''} onChange={(e) => setEditing({ ...editing, github_url: e.target.value || null })} />
            </Field>
            <Field label="Live Demo URL">
              <AdminInput placeholder="https://..." value={editing.live_url || ''} onChange={(e) => setEditing({ ...editing, live_url: e.target.value || null })} />
            </Field>
            <Field label="Demo Video URL (MP4)">
              <AdminInput placeholder="https://..." value={editing.demo_video_url || ''} onChange={(e) => setEditing({ ...editing, demo_video_url: e.target.value || null })} />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Technology Stack (comma-separated)">
              <AdminInput value={techCsv} onChange={(e) => setTechCsv(e.target.value)} />
            </Field>
            <Field label="Contributors (comma-separated)">
              <AdminInput value={contribCsv} onChange={(e) => setContribCsv(e.target.value)} />
            </Field>
          </div>

          <Field label="Overview">
            <AdminTextarea rows={3} value={editing.overview} onChange={(e) => setEditing({ ...editing, overview: e.target.value })} />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Problem Statement">
              <AdminTextarea rows={3} value={editing.problem_statement} onChange={(e) => setEditing({ ...editing, problem_statement: e.target.value })} />
            </Field>
            <Field label="Proposed Solution">
              <AdminTextarea rows={3} value={editing.proposed_solution} onChange={(e) => setEditing({ ...editing, proposed_solution: e.target.value })} />
            </Field>
          </div>
          <Field label="My Individual Contribution">
            <AdminTextarea
              rows={2}
              placeholder="Describe what you personally designed, built, or researched."
              value={editing.individual_contribution || ''}
              onChange={(e) => setEditing({ ...editing, individual_contribution: e.target.value })}
            />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Objectives (one per line)">
              <AdminTextarea rows={3} value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} />
            </Field>
            <Field label="Key Features (one per line)">
              <AdminTextarea rows={3} value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
            </Field>
          </div>
          <Field label="Technical Architecture">
            <AdminTextarea rows={3} value={editing.technical_architecture} onChange={(e) => setEditing({ ...editing, technical_architecture: e.target.value })} />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Challenges (one per line)">
              <AdminTextarea rows={3} value={challengesText} onChange={(e) => setChallengesText(e.target.value)} />
            </Field>
            <Field label="Lessons Learned (one per line)">
              <AdminTextarea rows={3} value={lessonsText} onChange={(e) => setLessonsText(e.target.value)} />
            </Field>
            <Field label="Future Improvements (one per line)">
              <AdminTextarea rows={3} value={futureText} onChange={(e) => setFutureText(e.target.value)} />
            </Field>
          </div>

          {/* Multi-image Gallery */}
          <div className="pt-4 border-t border-line space-y-3">
            <p className="section-eyebrow text-accent">Project Screenshots Gallery</p>
            <AdminInput
              placeholder="Optional caption for next uploaded screenshot"
              value={newImgCaption}
              onChange={(e) => setNewImgCaption(e.target.value)}
            />
            <MediaUploadInput
              value={null}
              onChange={addGalleryImage}
              category="projects"
              accept="image/jpeg,image/png,image/webp"
              label="Attach Screenshot"
            />
            {gallery.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {gallery.map((img) => (
                  <div key={img.id} className="rounded-xl border border-line bg-canvas overflow-hidden">
                    <img src={img.image_url} alt={img.caption} className="w-full h-24 object-cover" />
                    <div className="p-2 flex items-center justify-between gap-2 text-[10px]">
                      <span className="truncate text-muted">{img.caption || 'Screenshot'}</span>
                      <button
                        type="button"
                        onClick={() => deleteItem('projectImages', img.id)}
                        className="text-red-400"
                      >
                        Del
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Projects & Case Studies"
        description="Full CRUD with search, reordering, featured toggle, publish workflow, and multi-image galleries."
        actions={
          <button
            type="button"
            onClick={() => openEditor(createBlankProject(data.projects.length + 1))}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            New Project
          </button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
        <AdminInput
          placeholder="Search projects..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="space-y-3">
        {filtered.map((proj) => (
          <div
            key={proj.id}
            className="editorial-card rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="font-display text-lg font-semibold text-ink">{proj.title}</h3>
                <StatusPill active={proj.is_published} />
                <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[10px] font-mono-tech text-muted">
                  {proj.category} · {proj.status}
                </span>
                {proj.is_featured && (
                  <Star className="w-3.5 h-3.5 text-accent fill-accent" />
                )}
              </div>
              <p className="text-xs text-muted truncate">{proj.tagline}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button type="button" onClick={() => moveOrder(proj, -1)} aria-label="Move up" className="p-2 rounded-lg border border-line text-muted hover:text-ink">
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => moveOrder(proj, 1)} aria-label="Move down" className="p-2 rounded-lg border border-line text-muted hover:text-ink">
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => upsertItem('projects', { ...proj, is_featured: !proj.is_featured })}
                className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-muted hover:text-accent"
              >
                {proj.is_featured ? 'Unfeature' : 'Feature'}
              </button>
              <button
                type="button"
                onClick={() => upsertItem('projects', { ...proj, is_published: !proj.is_published })}
                className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-muted hover:text-ink"
              >
                {proj.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button
                type="button"
                onClick={() => openEditor(proj)}
                className="rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-accent"
              >
                Edit
              </button>
              {proj.is_published && (
                <a
                  href={`/projects/${proj.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Preview live page"
                  className="p-2 rounded-lg border border-line text-muted hover:text-accent"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Delete project "${proj.title}"? This action cannot be undone.`)) {
                    deleteItem('projects', proj.id, `Deleted project "${proj.title}"`);
                  }
                }}
                aria-label="Delete project"
                className="p-2 rounded-lg text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
