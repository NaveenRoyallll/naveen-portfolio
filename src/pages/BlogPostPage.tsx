import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SeoHead } from '../components/shared/SeoHead';
import { formatDate } from '../lib/utils';

export function BlogPostPage() {
  const { slug } = useParams();
  const { data } = usePortfolio();

  const post = useMemo(
    () => data.blogPosts.find((p) => p.slug === slug && p.is_published),
    [data.blogPosts, slug]
  );

  const related = useMemo(
    () =>
      post
        ? data.blogPosts
            .filter((p) => p.is_published && p.id !== post.id)
            .slice(0, 3)
        : [],
    [data.blogPosts, post]
  );

  if (!post) {
    return (
      <div className="editorial-container pt-36 pb-24 text-center">
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-ink">
          Article not found
        </h1>
        <Link
          to="/blog"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent text-accent-ink px-6 py-2.5 text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Articles
        </Link>
      </div>
    );
  }

  return (
    <article className="pt-28 pb-24 editorial-container">
      <SeoHead
        title={post.seo_title || `${post.title} | ${data.profile.display_name}`}
        description={post.seo_description || post.excerpt}
      />

      <div className="max-w-3xl mx-auto">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-xs font-mono-tech uppercase tracking-[0.14em] text-muted hover:text-accent transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Articles
        </Link>

        <header className="mb-10">
          <p className="section-eyebrow text-accent mb-3">{post.category}</p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink leading-[1.08]">
            {post.title}
          </h1>
          <p className="text-lg text-muted mt-4 leading-relaxed">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-mono-tech text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {formatDate(post.published_at || post.created_at)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {post.reading_time_minutes} min read
            </span>
          </div>
          {post.cover_image_url && (
            <img
              src={post.cover_image_url}
              alt={post.title}
              className="mt-8 w-full max-h-[420px] object-cover rounded-3xl border border-line"
            />
          )}
        </header>

        {/* Safe Markdown Rendering (no dangerouslySetInnerHTML) */}
        <div className="space-y-5 text-base leading-[1.8] text-ink/90 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-semibold [&_h1]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:mt-8 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-medium [&_h3]:mt-6 [&_a]:text-accent [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-2 [&_blockquote]:border-accent [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted [&_code]:font-mono-tech [&_code]:text-sm [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_pre]:bg-surface [&_pre]:border [&_pre]:border-line [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_pre_code]:bg-transparent [&_pre_code]:p-0">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {post.content_markdown}
          </ReactMarkdown>
        </div>

        {post.tags?.length > 0 && (
          <div className="mt-12 pt-6 border-t border-line flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-mono-tech text-muted"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {related.length > 0 && (
          <section className="mt-16 pt-10 border-t border-line">
            <h2 className="section-eyebrow text-accent mb-5">More Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/blog/${r.slug}`}
                  className="editorial-card rounded-2xl p-5 hover:border-accent/50 transition-colors"
                >
                  <p className="text-[10px] font-mono-tech uppercase text-muted">{r.category}</p>
                  <p className="font-display text-base font-medium text-ink mt-1.5">{r.title}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
