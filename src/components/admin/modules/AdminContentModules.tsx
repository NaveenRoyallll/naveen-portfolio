import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Plus, Save, Trash2, X } from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { useToast } from '../../../context/ToastContext';
import { csvToList, estimateReadingTime, listToCsv, slugify, uid } from '../../../lib/utils';
import type { BlogPost, GalleryAlbum, GalleryImage } from '../../../types/portfolio';
import {
  AdminHeader,
  AdminInput,
  AdminTextarea,
  Field,
  MediaUploadInput,
  StatusPill,
  ToggleSwitch,
} from '../AdminUI';

export function AdminBlogModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [tagsCsv, setTagsCsv] = useState('');

  const createNew = () => {
    setEditing({
      id: uid('post'),
      slug: '',
      title: '',
      excerpt: '',
      content_markdown: '## Introduction\n\nStart writing your technical article here in **Markdown**.\n',
      cover_image_url: null,
      category: 'Engineering',
      tags: [],
      reading_time_minutes: 2,
      seo_title: '',
      seo_description: '',
      published_at: null,
      is_featured: false,
      is_published: false,
    });
    setTagsCsv('');
  };

  const savePost = async () => {
    if (!editing || !editing.title.trim()) {
      notify('Article title is required', 'error');
      return;
    }
    const next: BlogPost = {
      ...editing,
      slug: editing.slug.trim() ? slugify(editing.slug) : slugify(editing.title),
      tags: csvToList(tagsCsv),
      reading_time_minutes: estimateReadingTime(editing.content_markdown),
      published_at: editing.is_published ? editing.published_at || new Date().toISOString() : editing.published_at,
    };
    const { error } = await upsertItem('blogPosts', next, `Saved article "${next.title}"`);
    if (error) notify('Save failed', 'error', error);
    else {
      notify('Article saved', 'success', next.is_published ? 'Published live.' : 'Saved as draft.');
      setEditing(null);
    }
  };

  if (editing) {
    return (
      <div className="space-y-6">
        <AdminHeader
          title={editing.title || 'New Article'}
          description="Rich Markdown editor with safe live preview and SEO fields."
          actions={
            <>
              <button type="button" onClick={() => setEditing(null)} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-4 py-2 text-xs text-muted hover:text-ink">
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
              <button type="button" onClick={savePost} className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold">
                <Save className="w-3.5 h-3.5" /> Save Article
              </button>
            </>
          }
        />

        <div className="editorial-card rounded-2xl p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Title" className="md:col-span-2">
              <AdminInput value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </Field>
            <Field label="Category">
              <AdminInput value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
            </Field>
            <Field label="Slug">
              <AdminInput placeholder="auto-from-title" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
            </Field>
            <Field label="Tags (comma-separated)" className="md:col-span-2">
              <AdminInput value={tagsCsv} onChange={(e) => setTagsCsv(e.target.value)} />
            </Field>
          </div>
          <Field label="Excerpt">
            <AdminTextarea rows={2} value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} />
          </Field>
          <Field label="Cover Image">
            <MediaUploadInput value={editing.cover_image_url} onChange={(url) => setEditing({ ...editing, cover_image_url: url })} category="blog" accept="image/jpeg,image/png,image/webp" />
          </Field>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Field label="Markdown Content">
              <AdminTextarea
                rows={14}
                value={editing.content_markdown}
                onChange={(e) => setEditing({ ...editing, content_markdown: e.target.value })}
                className="font-mono-tech text-xs"
              />
            </Field>
            <div>
              <span className="block text-[11px] font-mono-tech uppercase tracking-[0.12em] text-muted mb-1.5">
                Live Preview
              </span>
              <div className="h-[310px] overflow-y-auto rounded-xl border border-line bg-canvas p-4 text-sm leading-relaxed space-y-3 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-semibold [&_code]:font-mono-tech [&_code]:bg-surface [&_code]:px-1 [&_ul]:list-disc [&_ul]:pl-5">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{editing.content_markdown}</ReactMarkdown>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-6 pt-2">
            <ToggleSwitch checked={editing.is_published} onChange={(is_published) => setEditing({ ...editing, is_published })} label="Publish article" />
            <ToggleSwitch checked={editing.is_featured} onChange={(is_featured) => setEditing({ ...editing, is_featured })} label="Featured" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminHeader
        title="Blog & Articles"
        description="Draft, preview, and publish Markdown engineering articles and AI/ML tutorials."
        actions={
          <button type="button" onClick={createNew} className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-5 py-2 text-xs font-semibold">
            <Plus className="w-3.5 h-3.5" /> New Article
          </button>
        }
      />

      <div className="space-y-3">
        {data.blogPosts.map((post) => (
          <div key={post.id} className="editorial-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-display text-base font-semibold text-ink">{post.title}</p>
                <StatusPill active={post.is_published} />
              </div>
              <p className="text-xs text-muted">{post.category} · {post.reading_time_minutes} min read</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(post);
                  setTagsCsv(listToCsv(post.tags));
                }}
                className="rounded-lg border border-line-strong px-3 py-1.5 text-xs text-ink"
              >
                Edit
              </button>
              <button type="button" onClick={() => deleteItem('blogPosts', post.id)} className="p-1.5 text-red-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        {data.blogPosts.length === 0 && (
          <p className="text-sm text-muted">No articles yet — click "New Article" to write your first post.</p>
        )}
      </div>
    </div>
  );
}

export function AdminGalleryModule() {
  const { data, upsertItem, deleteItem } = usePortfolio();
  const { notify } = useToast();
  const [albumTitle, setAlbumTitle] = useState('');
  const [imgTitle, setImgTitle] = useState('');
  const [imgCaption, setImgCaption] = useState('');
  const [selectedAlbum, setSelectedAlbum] = useState(data.galleryAlbums[0]?.id || '');

  const addAlbum = async () => {
    if (!albumTitle.trim()) return;
    const alb: GalleryAlbum = {
      id: uid('alb'),
      title: albumTitle.trim(),
      slug: slugify(albumTitle),
      category: 'Events',
      description: '',
      cover_image_url: null,
      sort_order: data.galleryAlbums.length + 1,
      is_published: true,
    };
    await upsertItem('galleryAlbums', alb, `Created album "${alb.title}"`);
    setAlbumTitle('');
    setSelectedAlbum(alb.id);
    notify('Album created', 'success');
  };

  const addPhoto = async (url: string | null) => {
    if (!url) return;
    const img: GalleryImage = {
      id: uid('gimg'),
      album_id: selectedAlbum || null,
      image_url: url,
      title: imgTitle.trim() || 'Untitled photo',
      caption: imgCaption.trim(),
      taken_at: String(new Date().getFullYear()),
      sort_order: data.galleryImages.length + 1,
      is_published: true,
    };
    await upsertItem('galleryImages', img, `Added photo "${img.title}"`);
    setImgTitle('');
    setImgCaption('');
    notify('Photo added to gallery', 'success');
  };

  return (
    <div className="space-y-6">
      <AdminHeader title="Personal Photo Gallery" description="Organize personal photos, campus events, hackathons, and workshops into albums." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="editorial-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-ink">Create Album</h2>
          <div className="flex gap-2">
            <AdminInput placeholder="e.g. Hackathons 2026" value={albumTitle} onChange={(e) => setAlbumTitle(e.target.value)} />
            <button type="button" onClick={addAlbum} className="rounded-xl bg-accent text-accent-ink px-4 text-xs font-semibold shrink-0">
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {data.galleryAlbums.map((alb) => (
              <span key={alb.id} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-canvas px-3 py-1 text-xs">
                {alb.title}
                <button type="button" onClick={() => deleteItem('galleryAlbums', alb.id)} className="text-muted hover:text-red-400">×</button>
              </span>
            ))}
          </div>
        </div>

        <div className="editorial-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-ink">Add Photograph</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <AdminInput placeholder="Title" value={imgTitle} onChange={(e) => setImgTitle(e.target.value)} />
            <select value={selectedAlbum} onChange={(e) => setSelectedAlbum(e.target.value)} className="rounded-xl border border-line bg-canvas px-3 py-2 text-xs text-ink">
              <option value="">No album</option>
              {data.galleryAlbums.map((a) => (
                <option key={a.id} value={a.id}>{a.title}</option>
              ))}
            </select>
          </div>
          <AdminInput placeholder="Caption (optional)" value={imgCaption} onChange={(e) => setImgCaption(e.target.value)} />
          <MediaUploadInput value={null} onChange={addPhoto} category="gallery" accept="image/jpeg,image/png,image/webp" label="Upload Photo" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {data.galleryImages.map((img) => (
          <div key={img.id} className="editorial-card rounded-2xl overflow-hidden">
            <img src={img.image_url} alt={img.title} className="w-full h-40 object-cover" />
            <div className="p-3 flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-ink truncate">{img.title}</p>
              <button type="button" onClick={() => deleteItem('galleryImages', img.id)} className="text-red-400">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
