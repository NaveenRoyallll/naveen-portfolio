import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_PORTFOLIO_DATA } from '../data/initialData';
import { isDevPreviewAllowed, isSupabaseConfigured, STORAGE_BUCKET, supabase } from '../lib/supabase';
import { uid } from '../lib/utils';
import type {
  ActivityLog,
  ContactMessage,
  MediaAsset,
  PortfolioData,
  Profile,
  SiteSettings,
} from '../types/portfolio';
import { useAuth } from './AuthContext';

type CollectionKey =
  | 'timeline'
  | 'education'
  | 'skillCategories'
  | 'skills'
  | 'projects'
  | 'projectImages'
  | 'experiences'
  | 'certificates'
  | 'achievements'
  | 'codingProfiles'
  | 'resumes'
  | 'blogPosts'
  | 'learningItems'
  | 'galleryAlbums'
  | 'galleryImages'
  | 'socialLinks'
  | 'contactMessages'
  | 'mediaAssets';

const TABLE_MAP: Record<CollectionKey, string> = {
  timeline: 'timeline_items',
  education: 'education',
  skillCategories: 'skill_categories',
  skills: 'skills',
  projects: 'projects',
  projectImages: 'project_images',
  experiences: 'experiences',
  certificates: 'certificates',
  achievements: 'achievements',
  codingProfiles: 'coding_profiles',
  resumes: 'resumes',
  blogPosts: 'blog_posts',
  learningItems: 'learning_items',
  galleryAlbums: 'gallery_albums',
  galleryImages: 'gallery_images',
  socialLinks: 'social_links',
  contactMessages: 'contact_messages',
  mediaAssets: 'media_assets',
};

const LOCAL_DATA_KEY = 'naveen_portfolio_data_v1';

interface PortfolioContextValue {
  data: PortfolioData;
  loading: boolean;
  syncError: string | null;
  mode: 'supabase' | 'local';
  refresh: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<{ error: string | null }>;
  updateSettings: (patch: Partial<SiteSettings>) => Promise<{ error: string | null }>;
  upsertItem: <K extends CollectionKey>(
    collection: K,
    item: PortfolioData[K][number],
    label?: string
  ) => Promise<{ error: string | null }>;
  deleteItem: <K extends CollectionKey>(
    collection: K,
    id: string,
    label?: string
  ) => Promise<{ error: string | null }>;
  submitContactMessage: (input: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<{ error: string | null }>;
  uploadMediaFile: (
    file: File,
    category: string,
    altText?: string
  ) => Promise<{ asset: MediaAsset | null; error: string | null }>;
  deleteMediaAsset: (asset: MediaAsset) => Promise<{ error: string | null }>;
  syncGitHubProfile: (username: string, profileId: string) => Promise<{ error: string | null }>;
  exportBackupJson: () => void;
  resetLocalPreview: () => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function loadLocalData(): PortfolioData {
  try {
    const raw = window.localStorage.getItem(LOCAL_DATA_KEY);
    if (!raw) return INITIAL_PORTFOLIO_DATA;
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    return {
      ...INITIAL_PORTFOLIO_DATA,
      ...parsed,
      profile: { ...INITIAL_PORTFOLIO_DATA.profile, ...(parsed.profile || {}) },
      settings: { ...INITIAL_PORTFOLIO_DATA.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return INITIAL_PORTFOLIO_DATA;
  }
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const { userEmail, isAdmin, isLocalPreview, userId } = useAuth();
  const [data, setData] = useState<PortfolioData>(() =>
    isSupabaseConfigured ? INITIAL_PORTFOLIO_DATA : loadLocalData()
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [syncError, setSyncError] = useState<string | null>(null);
  const refreshVersion = useRef(0);

  const adminSessionError = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return null;
    if (!isAdmin || isLocalPreview || !userId) {
      return 'A verified Supabase administrator session is required.';
    }
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error) return error.message;
    if (!user || user.id !== userId) {
      return 'The authenticated session no longer matches the administrator account. Sign in again.';
    }
    return null;
  }, [isAdmin, isLocalPreview, userId]);

  const persistLocal = useCallback((next: PortfolioData) => {
    setData(next);
    if (isDevPreviewAllowed) {
      try {
        window.localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors in local dev preview
      }
    }
  }, []);

  const appendActivity = useCallback(
    async (action: string, entity: string, summary: string) => {
      const log: ActivityLog = {
        id: uid('log'),
        action,
        entity,
        summary,
        actor_email: userEmail || 'admin',
        created_at: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase && isAdmin) {
        try {
          const { error } = await supabase.from('activity_logs').insert({
            action: log.action,
            entity: log.entity,
            summary: log.summary,
            actor_email: log.actor_email,
          });
          if (error) setSyncError(`activity_logs: ${error.message}`);
        } catch (err) {
          setSyncError(
            `activity_logs: ${err instanceof Error ? err.message : 'Unable to write activity log.'}`
          );
        }
      }
      setData((prev) => ({
        ...prev,
        activityLogs: [log, ...prev.activityLogs].slice(0, 40),
      }));
    },
    [isAdmin, userEmail]
  );

  const refresh = useCallback(async () => {
    const version = ++refreshVersion.current;
    if (!isSupabaseConfigured || !supabase) {
      setData(loadLocalData());
      setLoading(false);
      return;
    }

    setLoading(true);
    setSyncError(null);
    try {
      const [
        profileRes,
        settingsRes,
        timelineRes,
        educationRes,
        catRes,
        skillsRes,
        projectsRes,
        projImgRes,
        expRes,
        certRes,
        achRes,
        cpRes,
        resumesRes,
        blogRes,
        learnRes,
        albumsRes,
        galImgRes,
        socialRes,
        mediaRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*').limit(1).maybeSingle(),
        supabase.from('site_settings').select('*').limit(1).maybeSingle(),
        supabase.from('timeline_items').select('*').order('sort_order', { ascending: true }),
        supabase.from('education').select('*').order('sort_order', { ascending: true }),
        supabase.from('skill_categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('skills').select('*').order('sort_order', { ascending: true }),
        supabase.from('projects').select('*').order('sort_order', { ascending: true }),
        supabase.from('project_images').select('*').order('sort_order', { ascending: true }),
        supabase.from('experiences').select('*').order('sort_order', { ascending: true }),
        supabase.from('certificates').select('*').order('sort_order', { ascending: true }),
        supabase.from('achievements').select('*').order('sort_order', { ascending: true }),
        supabase.from('coding_profiles').select('*').order('sort_order', { ascending: true }),
        supabase.from('resumes').select('*').order('created_at', { ascending: false }),
        supabase.from('blog_posts').select('*').order('created_at', { ascending: false }),
        supabase.from('learning_items').select('*').order('sort_order', { ascending: true }),
        supabase.from('gallery_albums').select('*').order('sort_order', { ascending: true }),
        supabase.from('gallery_images').select('*').order('sort_order', { ascending: true }),
        supabase.from('social_links').select('*').order('sort_order', { ascending: true }),
        supabase.from('media_assets').select('*').order('created_at', { ascending: false }),
      ]);

      let contactMessages = [] as ContactMessage[];
      let activityLogs = [] as ActivityLog[];
      const readErrors: string[] = [];
      if (isAdmin) {
        const [msgRes, logRes] = await Promise.all([
          supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
          supabase.from('activity_logs').select('*').order('created_at', { ascending: false }).limit(40),
        ]);
        if (msgRes.error) readErrors.push(`contact_messages: ${msgRes.error.message}`);
        if (logRes.error) readErrors.push(`activity_logs: ${logRes.error.message}`);
        contactMessages = (msgRes.data as ContactMessage[]) || [];
        activityLogs = (logRes.data as ActivityLog[]) || [];
      }

      if (resumesRes.error) readErrors.push(`resumes: ${resumesRes.error.message}`);
      if (mediaRes.error) readErrors.push(`media_assets: ${mediaRes.error.message}`);
      if (version !== refreshVersion.current) return;

      setData({
        profile: (profileRes.data as Profile) || INITIAL_PORTFOLIO_DATA.profile,
        settings: (settingsRes.data as SiteSettings) || INITIAL_PORTFOLIO_DATA.settings,
        timeline: timelineRes.data || [],
        education: educationRes.data || [],
        skillCategories: catRes.data || [],
        skills: skillsRes.data || [],
        projects: projectsRes.data || [],
        projectImages: projImgRes.data || [],
        experiences: expRes.data || [],
        certificates: certRes.data || [],
        achievements: achRes.data || [],
        codingProfiles: cpRes.data || [],
        resumes: resumesRes.error ? [] : resumesRes.data || [],
        blogPosts: blogRes.data || [],
        learningItems: learnRes.data || [],
        galleryAlbums: albumsRes.data || [],
        galleryImages: galImgRes.data || [],
        socialLinks: socialRes.data || [],
        mediaAssets: mediaRes.error ? [] : mediaRes.data || [],
        contactMessages,
        activityLogs,
      });
      if (readErrors.length) setSyncError(readErrors.join(' · '));
    } catch (err) {
      if (version === refreshVersion.current) {
        setSyncError(err instanceof Error ? err.message : 'Unable to fetch portfolio data.');
      }
    } finally {
      if (version === refreshVersion.current) setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      if (!isSupabaseConfigured && !isDevPreviewAllowed) {
        return { error: 'Production Supabase backend is not configured.' };
      }
      const nextProfile: Profile = {
        ...data.profile,
        ...patch,
        updated_at: new Date().toISOString(),
      };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('profiles').upsert(nextProfile);
        if (error) return { error: error.message };
      }
      const nextData = { ...data, profile: nextProfile };
      persistLocal(nextData);
      await appendActivity('Updated', 'Profile', `Updated profile details for ${nextProfile.display_name}`);
      return { error: null };
    },
    [appendActivity, data, persistLocal]
  );

  const updateSettings = useCallback(
    async (patch: Partial<SiteSettings>) => {
      if (!isSupabaseConfigured && !isDevPreviewAllowed) {
        return { error: 'Production Supabase backend is not configured.' };
      }
      const nextSettings: SiteSettings = { ...data.settings, ...patch };
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('site_settings').upsert(nextSettings);
        if (error) return { error: error.message };
      }
      const nextData = { ...data, settings: nextSettings };
      persistLocal(nextData);
      await appendActivity('Updated', 'Settings', 'Updated site settings & SEO metadata');
      return { error: null };
    },
    [appendActivity, data, persistLocal]
  );

  const upsertItem = useCallback(
    async <K extends CollectionKey>(
      collection: K,
      item: PortfolioData[K][number],
      label?: string
    ) => {
      if (!isSupabaseConfigured && !isDevPreviewAllowed) {
        return { error: 'Production Supabase backend is not configured.' };
      }
      const list = data[collection] as Array<{ id: string }>;
      const existingIdx = list.findIndex((x) => x.id === item.id);

      if (isSupabaseConfigured && supabase) {
        const sessionError = await adminSessionError();
        if (sessionError) return { error: sessionError };
        const { error } = await supabase
          .from(TABLE_MAP[collection])
          .upsert(item as unknown as Record<string, unknown>);
        if (error) return { error: error.message };
      }

      const nextList =
        existingIdx >= 0
          ? list.map((x, idx) => (idx === existingIdx ? item : x))
          : [item, ...list];

      const nextData = { ...data, [collection]: nextList } as PortfolioData;
      persistLocal(nextData);
      await appendActivity(
        existingIdx >= 0 ? 'Updated' : 'Created',
        collection,
        label || `${existingIdx >= 0 ? 'Updated' : 'Created'} item in ${collection}`
      );
      return { error: null };
    },
    [adminSessionError, appendActivity, data, persistLocal]
  );

  const deleteItem = useCallback(
    async <K extends CollectionKey>(collection: K, id: string, label?: string) => {
      if (!isSupabaseConfigured && !isDevPreviewAllowed) {
        return { error: 'Production Supabase backend is not configured.' };
      }
      if (isSupabaseConfigured && supabase) {
        const sessionError = await adminSessionError();
        if (sessionError) return { error: sessionError };
        const { error } = await supabase.from(TABLE_MAP[collection]).delete().eq('id', id);
        if (error) return { error: error.message };
      }
      if (!isSupabaseConfigured && !isDevPreviewAllowed) {
        return { error: 'Production Supabase backend is not configured.' };
      }
      const list = data[collection] as Array<{ id: string }>;
      const nextData = {
        ...data,
        [collection]: list.filter((x) => x.id !== id),
      } as PortfolioData;
      persistLocal(nextData);
      await appendActivity('Deleted', collection, label || `Removed item from ${collection}`);
      return { error: null };
    },
    [adminSessionError, appendActivity, data, persistLocal]
  );

  const submitContactMessage = useCallback(
    async (input: { name: string; email: string; subject: string; message: string }) => {
      const record: ContactMessage = {
        id: uid('msg'),
        name: input.name,
        email: input.email,
        subject: input.subject,
        message: input.message,
        is_read: false,
        is_archived: false,
        created_at: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('contact_messages').insert({
          name: record.name,
          email: record.email,
          subject: record.subject,
          message: record.message,
        });
        if (error) return { error: error.message };
      } else if (isDevPreviewAllowed) {
        const nextData: PortfolioData = {
          ...data,
          contactMessages: [record, ...data.contactMessages],
        };
        persistLocal(nextData);
      } else {
        return { error: 'Contact service is not configured yet. Please email directly.' };
      }

      // Optional notification webhook (non-blocking)
      const webhookUrl = (import.meta.env.VITE_CONTACT_WEBHOOK_URL as string | undefined)?.trim();
      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(record),
          });
        } catch {
          // Do not fail submission if optional webhook is unreachable
        }
      }

      return { error: null };
    },
    [data, persistLocal]
  );

  const uploadMediaFile = useCallback(
    async (
      file: File,
      category: string,
      altText = ''
    ): Promise<{ asset: MediaAsset | null; error: string | null }> => {
      const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-');
      const safeCategory = category.replace(/[^a-zA-Z0-9_-]/g, '-') || 'general';
      const storagePath = `${safeCategory}/${uid()}-${cleanName}`;

      if (isSupabaseConfigured && supabase) {
        const client = supabase;
        const sessionError = await adminSessionError();
        if (sessionError) return { asset: null, error: sessionError };

        const cleanupUploadedFile = async () => {
          try {
            const { error } = await client.storage.from(STORAGE_BUCKET).remove([storagePath]);
            return error?.message ?? null;
          } catch (err) {
            return err instanceof Error ? err.message : 'Unknown Storage cleanup error.';
          }
        };

        let uploaded = false;
        try {
          const { error: uploadErr } = await supabase.storage
            .from(STORAGE_BUCKET)
            .upload(storagePath, file, { upsert: false, contentType: file.type });

          if (uploadErr) return { asset: null, error: uploadErr.message };
          uploaded = true;

          const { data: pubData } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
          const asset: MediaAsset = {
            id: uid('media'),
            file_name: file.name,
            storage_path: storagePath,
            public_url: pubData.publicUrl,
            mime_type: file.type,
            size_bytes: file.size,
            category: safeCategory,
            alt_text: altText || file.name,
            created_at: new Date().toISOString(),
          };

          const { error: dbErr } = await supabase.from('media_assets').insert(asset);
          if (dbErr) {
            const cleanupError = await cleanupUploadedFile();
            return {
              asset: null,
              error: cleanupError
                ? `${dbErr.message}; uploaded file cleanup also failed: ${cleanupError}`
                : dbErr.message,
            };
          }

          uploaded = false;
          persistLocal({ ...data, mediaAssets: [asset, ...data.mediaAssets] });
          await appendActivity('Uploaded', 'Media Library', `Uploaded ${file.name}`);
          return { asset, error: null };
        } catch (err) {
          let error = err instanceof Error ? err.message : 'Media upload failed.';
          if (uploaded) {
            const cleanupError = await cleanupUploadedFile();
            if (cleanupError) error += `; uploaded file cleanup also failed: ${cleanupError}`;
          }
          return { asset: null, error };
        }
      }

      if (!isSupabaseConfigured && !isDevPreviewAllowed) {
        return { asset: null, error: 'Supabase Storage is not configured in production.' };
      }
      // Local dev preview fallback: store small files as data URL so preview works across refreshes
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read file.'));
        reader.readAsDataURL(file);
      });

      const asset: MediaAsset = {
        id: uid('media'),
        file_name: file.name,
        storage_path: storagePath,
        public_url: dataUrl,
        mime_type: file.type,
        size_bytes: file.size,
        category,
        alt_text: altText || file.name,
        created_at: new Date().toISOString(),
      };

      persistLocal({ ...data, mediaAssets: [asset, ...data.mediaAssets] });
      await appendActivity('Uploaded', 'Media Library', `Uploaded ${file.name} (local preview)`);
      return { asset, error: null };
    },
    [adminSessionError, appendActivity, data, persistLocal]
  );

  const deleteMediaAsset = useCallback(
    async (asset: MediaAsset) => {
      if (isSupabaseConfigured && supabase) {
        const sessionError = await adminSessionError();
        if (sessionError) return { error: sessionError };
        const { error: storageError } = await supabase.storage.from(STORAGE_BUCKET).remove([asset.storage_path]);
        if (storageError) return { error: storageError.message };
        const { error } = await supabase.from('media_assets').delete().eq('id', asset.id);
        if (error) return { error: error.message };
      }
      persistLocal({
        ...data,
        mediaAssets: data.mediaAssets.filter((m) => m.id !== asset.id),
      });
      await appendActivity('Deleted', 'Media Library', `Deleted ${asset.file_name}`);
      return { error: null };
    },
    [adminSessionError, appendActivity, data, persistLocal]
  );

  const syncGitHubProfile = useCallback(
    async (username: string, profileId: string) => {
      const clean = username.trim().replace(/^@/, '');
      if (!clean) return { error: 'Enter a valid GitHub username first.' };

      try {
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(clean)}`),
          fetch(`https://api.github.com/users/${encodeURIComponent(clean)}/repos?per_page=100&sort=updated`),
        ]);
        if (!userRes.ok) {
          return { error: `GitHub API returned ${userRes.status}. Verify the username "${clean}".` };
        }
        const userJson = (await userRes.json()) as {
          public_repos?: number;
          followers?: number;
          html_url?: string;
        };
        const reposJson = reposRes.ok
          ? ((await reposRes.json()) as Array<{ language?: string | null }>)
          : [];

        const langCounts = new Map<string, number>();
        reposJson.forEach((r) => {
          if (r.language) langCounts.set(r.language, (langCounts.get(r.language) || 0) + 1);
        });
        const topLangs = [...langCounts.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([lang]) => lang);

        const existing = data.codingProfiles.find((cp) => cp.id === profileId);
        if (!existing) return { error: 'Profile record not found.' };

        return await upsertItem(
          'codingProfiles',
          {
            ...existing,
            username: clean,
            profile_url: userJson.html_url || `https://github.com/${clean}`,
            public_repos: userJson.public_repos ?? null,
            followers: userJson.followers ?? null,
            top_languages: topLangs,
            stats_verified: true,
            last_synced_at: new Date().toISOString(),
            highlight_note: `Synced from GitHub public API (${clean}).`,
          },
          `Synced GitHub stats for @${clean}`
        );
      } catch (err) {
        return { error: err instanceof Error ? err.message : 'GitHub sync failed.' };
      }
    },
    [data.codingProfiles, upsertItem]
  );

  const exportBackupJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `naveen-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [data]);

  const resetLocalPreview = useCallback(() => {
    if (isSupabaseConfigured) return;
    window.localStorage.removeItem(LOCAL_DATA_KEY);
    setData(INITIAL_PORTFOLIO_DATA);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        syncError,
        mode: isSupabaseConfigured ? 'supabase' : 'local',
        refresh,
        updateProfile,
        updateSettings,
        upsertItem,
        deleteItem,
        submitContactMessage,
        uploadMediaFile,
        deleteMediaAsset,
        syncGitHubProfile,
        exportBackupJson,
        resetLocalPreview,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used inside PortfolioProvider');
  return ctx;
}
