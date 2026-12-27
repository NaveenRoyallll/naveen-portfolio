import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Search } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { SeoHead } from '../components/shared/SeoHead';
import { cn, formatDate } from '../lib/utils';

export function BlogPage() {
  const { data } = usePortfolio();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const published = useMemo(
    () => data.blogPosts.filter((p) => p.is_published),
    [data.blogPosts]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(published.map((p) => p.category)))],
    [published]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return published.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [category, published, query]);

  return (
    <div className="pt-28 pb-24 editorial-container min-h-[75vh]">
      <SeoHead
        title={`Articles & Notes | ${data.profile.display_name}`}
        description="Technical writing, AI/ML tutorials, and engineering notes."
      />

      <div className="max-w-2xl mb-12">
        <p className="section-eyebrow text-accent mb-3">Writing</p>
        <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight text-ink">
          Blog &amp; Engineering Notes
        </h1>
        <p className="text-base text-muted mt-4 leading-relaxed">
          Articles, project breakdowns, and lessons learned across Computer Science, full-stack engineering, and the AI/ML track.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles or tags..."
            className="w-full rounded-full border border-line bg-surface pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-subtle focus:border-accent focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs border transition-colors',
                category === cat
                  ? 'bg-accent text-accent-ink border-accent font-medium'
                  : 'bg-surface text-muted border-line hover:text-ink'
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="editorial-card rounded-3xl p-14 text-center">
          <BookOpen className="w-8 h-8 text-muted mx-auto mb-3" />
          <p className="font-display text-xl text-ink">No articles published yet</p>
          <p className="text-sm text-muted mt-2 max-w-md mx-auto">
            Draft and publish Markdown articles, tutorials, and case studies directly from Admin → Blog.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post) => (
            <Link
              key={post.id}
              to={`/blog/${post.slug}`}
              className="group editorial-card rounded-3xl overflow-hidden flex flex-col"
            >
              {post.cover_image_url && (
                <div className="h-48 overflow-hidden bg-elevated">
                  <img
                    src={post.cover_image_url}
                    alt={post.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
              )}
              <div className="p-6 flex flex-col flex-1 justify-between">
                <div>
                  <p className="text-[10px] font-mono-tech uppercase tracking-[0.14em] text-accent">
                    {post.category} · {post.reading_time_minutes} min read
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-ink mt-2 leading-snug group-hover:text-accent transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-sm text-muted mt-2.5 leading-relaxed">{post.excerpt}</p>
                </div>
                <div className="pt-5 mt-5 border-t border-line flex items-center justify-between text-xs text-muted">
                  <span>{formatDate(post.published_at || post.created_at)}</span>
                  <ArrowUpRight className="w-4 h-4 text-ink group-hover:text-accent" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
