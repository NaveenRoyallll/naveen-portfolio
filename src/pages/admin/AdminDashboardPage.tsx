import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  ExternalLink,
  FileCheck2,
  FileText,
  FolderGit2,
  Globe,
  GraduationCap,
  Image as ImageIcon,
  Images,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePortfolio } from '../../context/PortfolioContext';
import { SeoHead } from '../../components/shared/SeoHead';
import { cn } from '../../lib/utils';
import { AdminOverview } from '../../components/admin/modules/AdminOverview';
import { AdminAboutModule, AdminProfileModule } from '../../components/admin/modules/AdminProfileAndAbout';
import { AdminEducationModule, AdminSkillsModule } from '../../components/admin/modules/AdminEducationAndSkills';
import { AdminProjectsModule } from '../../components/admin/modules/AdminProjectsModule';
import {
  AdminAchievementsModule,
  AdminCertificatesModule,
  AdminExperienceModule,
} from '../../components/admin/modules/AdminCareerModules';
import {
  AdminCodingProfilesModule,
  AdminLearningModule,
  AdminResumeModule,
} from '../../components/admin/modules/AdminGrowthModules';
import { AdminBlogModule, AdminGalleryModule } from '../../components/admin/modules/AdminContentModules';
import {
  AdminMediaLibraryModule,
  AdminMessagesModule,
  AdminSeoModule,
  AdminSettingsModule,
} from '../../components/admin/modules/AdminSystemModules';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'about', label: 'About', icon: Layers },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'certificates', label: 'Certificates', icon: FileCheck2 },
  { id: 'achievements', label: 'Achievements', icon: Award },
  { id: 'coding', label: 'Coding Profiles', icon: Code2 },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'blog', label: 'Blog', icon: BookOpen },
  { id: 'learning', label: 'Currently Learning', icon: Compass },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
  { id: 'media', label: 'Media Library', icon: ImageIcon },
  { id: 'seo', label: 'SEO', icon: Globe },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

type TabId = (typeof SIDEBAR_ITEMS)[number]['id'];

export function AdminDashboardPage() {
  const { isAuthenticated, isLocalPreview, userEmail, loading, signOut } = useAuth();
  const { data, refresh, syncError } = usePortfolio();
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center text-sm text-muted">
        Verifying admin authorization...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const unreadCount = data.contactMessages.filter((m) => !m.is_read && !m.is_archived).length;

  const renderModule = () => {
    switch (activeTab) {
      case 'overview':
        return <AdminOverview onNavigate={(t) => setActiveTab(t as TabId)} />;
      case 'profile':
        return <AdminProfileModule />;
      case 'about':
        return <AdminAboutModule />;
      case 'education':
        return <AdminEducationModule />;
      case 'skills':
        return <AdminSkillsModule />;
      case 'projects':
        return <AdminProjectsModule />;
      case 'experience':
        return <AdminExperienceModule />;
      case 'certificates':
        return <AdminCertificatesModule />;
      case 'achievements':
        return <AdminAchievementsModule />;
      case 'coding':
        return <AdminCodingProfilesModule />;
      case 'resume':
        return <AdminResumeModule />;
      case 'blog':
        return <AdminBlogModule />;
      case 'learning':
        return <AdminLearningModule />;
      case 'gallery':
        return <AdminGalleryModule />;
      case 'messages':
        return <AdminMessagesModule />;
      case 'media':
        return <AdminMediaLibraryModule />;
      case 'seo':
        return <AdminSeoModule />;
      case 'settings':
        return <AdminSettingsModule />;
      default:
        return <AdminOverview onNavigate={(t) => setActiveTab(t as TabId)} />;
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      <SeoHead title="Admin Console — Naveen Portfolio" />

      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 border-r border-line bg-surface flex flex-col transition-transform duration-200',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="h-16 px-5 border-b border-line flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-full border border-line-strong bg-canvas flex items-center justify-center text-[10px] font-mono-tech text-accent">
              {data.profile.monogram}
            </span>
            <span className="font-display text-sm font-semibold tracking-wider uppercase">
              CMS Console
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden text-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav aria-label="Admin Navigation" className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={cn(
                  'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-colors',
                  active
                    ? 'bg-accent text-accent-ink'
                    : 'text-muted hover:text-ink hover:bg-canvas'
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'messages' && unreadCount > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-1.5 py-0.5 text-[10px] font-mono-tech',
                      active ? 'bg-accent-ink/20 text-accent-ink' : 'bg-accent text-accent-ink'
                    )}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-line space-y-2">
          <div className="px-3 py-2 rounded-xl bg-canvas border border-line text-[11px]">
            <p className="text-muted truncate">{userEmail}</p>
            <p className="font-mono-tech text-[10px] text-accent mt-0.5">
              {isLocalPreview ? 'LOCAL PREVIEW' : 'SUPABASE AUTH'}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <Link
              to="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-canvas py-2 text-[11px] text-ink hover:border-accent"
            >
              <ExternalLink className="w-3 h-3" /> View Site
            </Link>
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              className="inline-flex items-center justify-center rounded-xl border border-line bg-canvas px-3 py-2 text-[11px] text-red-400 hover:bg-red-500/10"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-line bg-canvas/90 backdrop-blur-md px-5 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="lg:hidden rounded-lg border border-line p-2 text-ink"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-muted">
              Admin / {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
            </span>
          </div>

          {isLocalPreview && (
            <span className="hidden sm:inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[10px] font-mono-tech uppercase tracking-wider text-amber-300">
              Local Preview · Connect Supabase for Production
            </span>
          )}
        </header>

        <main className="flex-1 p-5 sm:p-8 lg:p-10 max-w-6xl w-full">
          {syncError && (
            <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-300">
              <span>Portfolio data sync failed: {syncError}</span>
              <button type="button" onClick={() => void refresh()} className="underline underline-offset-2">
                Retry
              </button>
            </div>
          )}
          {renderModule()}
        </main>
      </div>
    </div>
  );
}
