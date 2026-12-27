import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, FileText, Images } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { formatDate } from '../../lib/utils';

export function EditorialExtrasSection() {
  const { data } = usePortfolio();
  const posts = data.blogPosts
    .filter((p) => p.is_published)
    .slice(0, 3);
  const gallery = data.galleryImages
    .filter((g) => g.is_published)
    .slice(0, 4);
  const resumes = data.resumes.filter((r) => r.is_published);

  return (
    <section className="py-24 border-t border-line">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Blog / Writing Card */}
          <div className="editorial-card rounded-3xl p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="section-eyebrow text-accent">Writing</span>
                <BookOpen className="w-4 h-4 text-muted" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-ink">Blog &amp; Notes</h3>
              {posts.length > 0 ? (
                <ul className="mt-5 space-y-3.5">
                  {posts.map((post) => (
                    <li key={post.id} className="border-b border-line pb-3 last:border-b-0 last:pb-0">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="group block"
                      >
                        <p className="text-sm font-medium text-ink group-hover:text-accent transition-colors leading-snug">
                          {post.title}
                        </p>
                        <p className="text-[11px] font-mono-tech text-muted mt-1">
                          {post.category} · {post.reading_time_minutes} min · {formatDate(post.published_at)}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted mt-3 leading-relaxed">
                  Technical articles, AI/ML tutorials, and project engineering notes are authored in
                  Markdown and published directly from Admin → Blog.
                </p>
              )}
            </div>
            <Link
              to="/blog"
              className="mt-8 pt-4 border-t border-line inline-flex items-center justify-between text-sm font-medium text-ink hover:text-accent transition-colors"
            >
              Read Articles
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Photo Gallery Card */}
          <div className="editorial-card rounded-3xl p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="section-eyebrow text-accent">Moments</span>
                <Images className="w-4 h-4 text-muted" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-ink">Photo Gallery</h3>
              <p className="text-sm text-muted mt-2 leading-relaxed">
                Campus events, hackathons, workshops, and personal photographs organized in albums.
              </p>

              {gallery.length > 0 && (
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  {gallery.map((img) => (
                    <div
                      key={img.id}
                      className="aspect-square rounded-xl overflow-hidden border border-line bg-elevated"
                    >
                      <img
                        src={img.image_url}
                        alt={img.title || 'Gallery photo'}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Link
              to="/gallery"
              className="mt-8 pt-4 border-t border-line inline-flex items-center justify-between text-sm font-medium text-ink hover:text-accent transition-colors"
            >
              Explore Gallery
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Resume Hub Card */}
          <div className="editorial-card rounded-3xl p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="section-eyebrow text-accent">Documents</span>
                <FileText className="w-4 h-4 text-muted" />
              </div>
              <h3 className="font-display text-2xl font-semibold text-ink">Resume Versions</h3>
              <p className="text-sm text-muted mt-2 leading-relaxed">
                Role-tailored PDF resumes for Software Engineering, AI/ML, and Full-Stack tracks.
              </p>
              <ul className="mt-5 space-y-2.5">
                {resumes.map((r) => (
                  <li
                    key={r.id}
                    className="rounded-xl border border-line bg-canvas px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{r.track}</p>
                      <p className="text-[11px] font-mono-tech text-muted">{r.last_updated_label}</p>
                    </div>
                    {r.is_default && (
                      <span className="text-[10px] font-mono-tech uppercase tracking-wider text-accent shrink-0">
                        Default
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <Link
              to="/resume"
              className="mt-8 pt-4 border-t border-line inline-flex items-center justify-between text-sm font-medium text-ink hover:text-accent transition-colors"
            >
              Open Resume Hub
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
