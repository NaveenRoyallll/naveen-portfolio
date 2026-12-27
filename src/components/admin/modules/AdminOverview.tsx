import {
  Award,
  BookOpen,
  Briefcase,
  FileCheck2,
  FolderGit2,
  Images,
  Mail,
  Plus,
} from 'lucide-react';
import { usePortfolio } from '../../../context/PortfolioContext';
import { AdminHeader } from '../AdminUI';
import { formatDate } from '../../../lib/utils';

export function AdminOverview({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const { data, mode } = usePortfolio();

  const publishedProjects = data.projects.filter((p) => p.is_published).length;
  const unreadMessages = data.contactMessages.filter((m) => !m.is_read && !m.is_archived).length;

  const stats = [
    { label: 'Published Projects', value: publishedProjects, sub: `${data.projects.length} total`, icon: FolderGit2, tab: 'projects' },
    { label: 'Certificates', value: data.certificates.length, sub: `${data.certificates.filter((c) => c.is_published).length} published`, icon: FileCheck2, tab: 'certificates' },
    { label: 'Experience Entries', value: data.experiences.length, sub: `${data.experiences.filter((e) => e.is_published).length} published`, icon: Briefcase, tab: 'experience' },
    { label: 'Achievements', value: data.achievements.length, sub: `${data.achievements.filter((a) => a.is_published).length} published`, icon: Award, tab: 'achievements' },
    { label: 'Blog Articles', value: data.blogPosts.length, sub: `${data.blogPosts.filter((b) => b.is_published).length} published`, icon: BookOpen, tab: 'blog' },
    { label: 'Gallery Images', value: data.galleryImages.length, sub: `${data.galleryAlbums.length} albums`, icon: Images, tab: 'gallery' },
    { label: 'Unread Messages', value: unreadMessages, sub: `${data.contactMessages.length} total`, icon: Mail, tab: 'messages' },
  ];

  return (
    <div>
      <AdminHeader
        title="Overview"
        description={`Live snapshot from ${mode === 'supabase' ? 'Supabase PostgreSQL' : 'Local Configuration Preview'}.`}
        actions={
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent text-accent-ink px-4 py-2 text-xs font-semibold hover:opacity-90"
          >
            <Plus className="w-3.5 h-3.5" />
            Manage Projects
          </button>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <button
              key={st.label}
              type="button"
              onClick={() => onNavigate(st.tab)}
              className="editorial-card rounded-2xl p-5 text-left hover:border-accent/60 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <Icon className="w-4 h-4 text-accent" />
                <span className="text-[10px] font-mono-tech text-muted">{st.sub}</span>
              </div>
              <p className="font-display text-3xl font-semibold text-ink">{st.value}</p>
              <p className="text-xs text-muted mt-1">{st.label}</p>
            </button>
          );
        })}
      </div>

      {/* Activity & Messages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="editorial-card rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-ink mb-4">Recent Activity</h2>
          {data.activityLogs.length === 0 ? (
            <p className="text-sm text-muted">No recent edits recorded yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.activityLogs.slice(0, 8).map((log) => (
                <li key={log.id} className="border-b border-line pb-3 last:border-b-0 last:pb-0 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <p className="text-ink font-medium">
                      <span className="text-accent font-mono-tech mr-1.5">{log.action}</span>
                      {log.entity}
                    </p>
                    <p className="text-muted mt-0.5">{log.summary}</p>
                  </div>
                  <span className="font-mono-tech text-[10px] text-subtle shrink-0">
                    {formatDate(log.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="editorial-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-ink">Latest Messages</h2>
            <button
              type="button"
              onClick={() => onNavigate('messages')}
              className="text-xs font-mono-tech text-accent hover:underline"
            >
              Open Inbox
            </button>
          </div>
          {data.contactMessages.length === 0 ? (
            <p className="text-sm text-muted">No contact messages received yet.</p>
          ) : (
            <ul className="space-y-3">
              {data.contactMessages.slice(0, 5).map((m) => (
                <li key={m.id} className="border-b border-line pb-3 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink truncate">
                      {!m.is_read && <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent mr-2" />}
                      {m.subject}
                    </p>
                    <span className="text-[10px] font-mono-tech text-muted shrink-0">
                      {formatDate(m.created_at)}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-0.5 truncate">
                    {m.name} ({m.email})
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
