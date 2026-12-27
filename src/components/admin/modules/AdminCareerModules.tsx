import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { useToast } from '../../../context/ToastContext';
import { csvToList, linesToList, uid } from '../../../lib/utils';
import type {
  Achievement,
  AchievementCategory,
  Certificate,
  EmploymentType,
  Experience,
} from '../../../types/portfolio';
import {
  AdminHeader,
  AdminInput,
  AdminTextarea,
  Field,
  MediaUploadInput,
  StatusPill,
  ToggleSwitch,
} from '../AdminUI';

export function AdminExperienceModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [form, setForm] = useState({
    company: '',
    position: '',
    employment_type: 'Internship' as EmploymentType,
    location: '',
    start_date: '',
    end_date: '',
    is_current: false,
    description: '',
    responsibilities: '',
    tech_stack: '',
    external_url: '',
    logo_url: null as string | null,
    is_published: true,
  });

  const add = async () => {
    if (!form.company.trim() || !form.position.trim() || !form.start_date.trim()) {
      notify('Company, position, and start date are required', 'error');
      return;
    }
    const item: Experience = {
      id: uid('exp'),
      company: form.company.trim(),
      position: form.position.trim(),
      employment_type: form.employment_type,
      location: form.location.trim(),
      start_date: form.start_date.trim(),
      end_date: form.is_current ? null : form.end_date.trim() || null,
      is_current: form.is_current,
      description: form.description.trim(),
      responsibilities: linesToList(form.responsibilities),
      achievements: [],
      tech_stack: csvToList(form.tech_stack),
      external_url: form.external_url.trim() || null,
      logo_url: form.logo_url,
      sort_order: data.experiences.length + 1,
      is_published: form.is_published,
    };
    const { error } = await upsertItem('experiences', item, `Added experience at ${item.company}`);
    if (error) notify('Failed', 'error', error);
    else {
      notify('Experience added', 'success');
      setForm({ ...form, company: '', position: '', start_date: '', end_date: '', description: '', responsibilities: '', tech_stack: '', external_url: '', logo_url: null });
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Experience & Internships"
        description="Only publish real internships, freelance, research, volunteering, or leadership roles."
      />

      <div className="editorial-card rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Company / Organization">
            <AdminInput value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          </Field>
          <Field label="Position / Role">
            <AdminInput value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} />
          </Field>
          <Field label="Type">
            <select
              value={form.employment_type}
              onChange={(e) => setForm({ ...form, employment_type: e.target.value as EmploymentType })}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink"
            >
              <option>Internship</option>
              <option>Employment</option>
              <option>Freelance</option>
              <option>Research</option>
              <option>Volunteering</option>
              <option>Leadership</option>
            </select>
          </Field>
          <Field label="Location">
            <AdminInput value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </Field>
          <Field label="Start Date">
            <AdminInput placeholder="May 2026" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
          </Field>
          <Field label="End Date">
            <AdminInput disabled={form.is_current} placeholder="Aug 2026" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
          </Field>
        </div>
        <ToggleSwitch checked={form.is_current} onChange={(is_current) => setForm({ ...form, is_current })} label="Currently working here" />
        <Field label="Description">
          <AdminTextarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Responsibilities (one per line)">
            <AdminTextarea rows={2} value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} />
          </Field>
          <Field label="Tech Stack (comma-separated)">
            <AdminInput value={form.tech_stack} onChange={(e) => setForm({ ...form, tech_stack: e.target.value })} />
          </Field>
        </div>
        <Field label="Company Logo">
          <MediaUploadInput value={form.logo_url} onChange={(url) => setForm({ ...form, logo_url: url })} category="experience" accept="image/jpeg,image/png,image/webp" />
        </Field>
        <div className="flex items-center justify-between">
          <ToggleSwitch checked={form.is_published} onChange={(is_published) => setForm({ ...form, is_published })} label="Publish immediately" />
          <button type="button" onClick={add} className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> Add Experience
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {data.experiences.map((exp) => (
          <div key={exp.id} className="editorial-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-display text-base font-semibold text-ink">{exp.position}</p>
                <StatusPill active={exp.is_published} />
              </div>
              <p className="text-xs text-muted">{exp.company} · {exp.employment_type} · {exp.start_date} – {exp.is_current ? 'Present' : exp.end_date}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => upsertItem('experiences', { ...exp, is_published: !exp.is_published })}
                className="text-xs border border-line rounded-lg px-2.5 py-1 text-muted hover:text-ink"
              >
                {exp.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button type="button" onClick={() => deleteItem('experiences', exp.id)} className="p-1.5 text-red-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {data.experiences.length === 0 && (
          <p className="text-xs text-muted">No experience entries added yet.</p>
        )}
      </div>
    </div>
  );
}

export function AdminCertificatesModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [form, setForm] = useState({
    title: '',
    issuer: '',
    issue_date: '',
    credential_id: '',
    verification_url: '',
    category: 'Technical',
    description: '',
    skills: '',
    file_url: null as string | null,
    file_type: 'image' as 'image' | 'pdf',
    is_featured: false,
    is_published: true,
  });

  const add = async () => {
    if (!form.title.trim() || !form.issuer.trim()) {
      notify('Title and issuer are required', 'error');
      return;
    }
    const cert: Certificate = {
      id: uid('cert'),
      title: form.title.trim(),
      issuer: form.issuer.trim(),
      issue_date: form.issue_date.trim() || '2026',
      credential_id: form.credential_id.trim(),
      verification_url: form.verification_url.trim() || null,
      description: form.description.trim(),
      skills: csvToList(form.skills),
      category: form.category.trim() || 'Technical',
      file_url: form.file_url,
      file_type: form.file_type,
      is_featured: form.is_featured,
      is_published: form.is_published,
      sort_order: data.certificates.length + 1,
    };
    const { error } = await upsertItem('certificates', cert, `Added certificate "${cert.title}"`);
    if (error) notify('Failed', 'error', error);
    else {
      notify('Certificate added', 'success');
      setForm({ ...form, title: '', issuer: '', issue_date: '', credential_id: '', verification_url: '', description: '', skills: '', file_url: null });
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Certificates" description="Upload certificate images or PDF files with credential IDs and verification URLs." />

      <div className="editorial-card rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field label="Certificate Title">
            <AdminInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Issuer">
            <AdminInput value={form.issuer} onChange={(e) => setForm({ ...form, issuer: e.target.value })} />
          </Field>
          <Field label="Issue Date">
            <AdminInput placeholder="Mar 2026" value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} />
          </Field>
          <Field label="Credential ID">
            <AdminInput value={form.credential_id} onChange={(e) => setForm({ ...form, credential_id: e.target.value })} />
          </Field>
          <Field label="Verification URL">
            <AdminInput placeholder="https://..." value={form.verification_url} onChange={(e) => setForm({ ...form, verification_url: e.target.value })} />
          </Field>
          <Field label="Category">
            <AdminInput value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          </Field>
        </div>
        <Field label="Description">
          <AdminTextarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <Field label="Certificate File (Image or PDF)">
          <MediaUploadInput
            value={form.file_url}
            onChange={(url, mime) =>
              setForm({ ...form, file_url: url, file_type: mime === 'application/pdf' || url?.toLowerCase().endsWith('.pdf') ? 'pdf' : 'image' })
            }
            category="certificates"
          />
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-5">
            <ToggleSwitch checked={form.is_published} onChange={(is_published) => setForm({ ...form, is_published })} label="Published" />
            <ToggleSwitch checked={form.is_featured} onChange={(is_featured) => setForm({ ...form, is_featured })} label="Featured" />
          </div>
          <button type="button" onClick={add} className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> Add Certificate
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {data.certificates.map((cert) => (
          <div key={cert.id} className="editorial-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-display text-base font-semibold text-ink">{cert.title}</p>
                <StatusPill active={cert.is_published} />
              </div>
              <p className="text-xs text-muted">{cert.issuer} · {cert.issue_date} · {cert.file_type.toUpperCase()}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => upsertItem('certificates', { ...cert, is_published: !cert.is_published })}
                className="text-xs border border-line rounded-lg px-2.5 py-1 text-muted hover:text-ink"
              >
                {cert.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button type="button" onClick={() => deleteItem('certificates', cert.id)} className="p-1.5 text-red-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAchievementsModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [form, setForm] = useState({
    title: '',
    organization: '',
    achievement_date: '',
    category: 'Academic' as AchievementCategory,
    description: '',
    evidence_url: '',
    is_featured: false,
    is_published: true,
  });

  const add = async () => {
    if (!form.title.trim() || !form.organization.trim()) {
      notify('Title and organization are required', 'error');
      return;
    }
    const ach: Achievement = {
      id: uid('ach'),
      title: form.title.trim(),
      organization: form.organization.trim(),
      achievement_date: form.achievement_date.trim() || '2026',
      category: form.category,
      description: form.description.trim(),
      evidence_url: form.evidence_url.trim() || null,
      image_url: null,
      is_featured: form.is_featured,
      is_published: form.is_published,
      sort_order: data.achievements.length + 1,
    };
    const { error } = await upsertItem('achievements', ach, `Added achievement "${ach.title}"`);
    if (error) notify('Failed', 'error', error);
    else {
      notify('Achievement added', 'success');
      setForm({ ...form, title: '', organization: '', achievement_date: '', description: '', evidence_url: '' });
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Achievements & Awards" description="Manage verified academic honors, scholarships, hackathons, and research milestones." />

      <div className="editorial-card rounded-2xl p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Title">
            <AdminInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </Field>
          <Field label="Organization">
            <AdminInput value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} />
          </Field>
          <Field label="Date">
            <AdminInput placeholder="2026" value={form.achievement_date} onChange={(e) => setForm({ ...form, achievement_date: e.target.value })} />
          </Field>
          <Field label="Category">
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value as AchievementCategory })}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink"
            >
              <option>Academic</option>
              <option>Scholarship</option>
              <option>Hackathon</option>
              <option>Competition</option>
              <option>Ranking</option>
              <option>Coding</option>
              <option>Research</option>
              <option>Publication</option>
              <option>Leadership</option>
            </select>
          </Field>
        </div>
        <Field label="Description">
          <AdminTextarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </Field>
        <Field label="Supporting Evidence URL">
          <AdminInput placeholder="https://..." value={form.evidence_url} onChange={(e) => setForm({ ...form, evidence_url: e.target.value })} />
        </Field>
        <div className="flex items-center justify-between">
          <ToggleSwitch checked={form.is_published} onChange={(is_published) => setForm({ ...form, is_published })} label="Published" />
          <button type="button" onClick={add} className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> Add Achievement
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {data.achievements.map((a) => (
          <div key={a.id} className="editorial-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-display text-base font-semibold text-ink">{a.title}</p>
                <StatusPill active={a.is_published} />
              </div>
              <p className="text-xs text-muted">{a.organization} · {a.category} · {a.achievement_date}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => upsertItem('achievements', { ...a, is_published: !a.is_published })} className="text-xs border border-line rounded-lg px-2.5 py-1 text-muted hover:text-ink">
                {a.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button type="button" onClick={() => deleteItem('achievements', a.id)} className="p-1.5 text-red-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
