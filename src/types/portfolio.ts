export type ProjectCategory = 'AI/ML' | 'Full-Stack' | 'Frontend' | 'Backend' | 'Other';
export type ProjectStatus = 'Planning' | 'In Progress' | 'Prototype' | 'Completed' | 'Deployed' | 'Archived';
export type EmploymentType = 'Internship' | 'Employment' | 'Freelance' | 'Research' | 'Volunteering' | 'Leadership';
export type AchievementCategory = 'Academic' | 'Scholarship' | 'Hackathon' | 'Competition' | 'Ranking' | 'Coding' | 'Research' | 'Publication' | 'Leadership';
export type TimelineCategory = 'Academic' | 'Learning' | 'Project' | 'Internship' | 'Hackathon' | 'Milestone';
export type LearningStatus = 'Exploring' | 'Active' | 'Practicing' | 'Completed' | 'Paused';
export type CodingPlatform = 'GitHub' | 'LeetCode' | 'HackerRank' | 'CodeChef' | 'GeeksforGeeks' | 'Other';
export type ResumeTrack = 'Software Engineering' | 'AI/ML' | 'Full-Stack Development' | 'General';
export type PortraitShape = 'circle' | 'portrait' | 'square';

export interface Profile {
  id: string;
  full_name: string;
  display_name: string;
  short_brand: string;
  monogram: string;
  intro_label: string;
  headline: string;
  subheadline: string;
  bio: string;
  about_intro: string;
  academic_background: string;
  technical_interests: string[];
  career_goals: string;
  engineering_philosophy: string;
  editorial_statement: string;
  interests_outside_coding: string[];
  location: string;
  availability_status: string;
  is_available: boolean;
  degree_label: string;
  graduation_year: string;
  email: string;
  portrait_url: string | null;
  portrait_shape: PortraitShape;
  portrait_focal_x: number;
  portrait_focal_y: number;
  is_published: boolean;
  updated_at?: string;
}

export interface TimelineItem {
  id: string;
  year_label: string;
  title: string;
  category: TimelineCategory;
  description: string;
  sort_order: number;
  is_published: boolean;
}

export interface SemesterResult {
  semester: string;
  sgpa: string;
  notes?: string;
  is_public: boolean;
  document_url?: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  specialization: string;
  initial_track?: string;
  current_track?: string;
  track_transition?: string;
  location: string;
  start_year: string;
  end_year: string;
  cgpa: string;
  cgpa_scale: string;
  description: string;
  logo_url: string | null;
  campus_photo_url: string | null;
  highlights: string[];
  scholarships: string[];
  semester_results: SemesterResult[];
  sort_order: number;
  is_published: boolean;
}

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_published: boolean;
}

export interface Skill {
  id: string;
  category_id: string;
  name: string;
  icon_key: string;
  proficiency_label: string;
  related_project_slug: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  caption: string;
  sort_order: number;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  category: ProjectCategory;
  status: ProjectStatus;
  thumbnail_url: string | null;
  tech_stack: string[];
  overview: string;
  problem_statement: string;
  objectives: string[];
  proposed_solution: string;
  individual_contribution?: string;
  key_features: string[];
  technical_architecture: string;
  demo_video_url: string | null;
  github_url: string | null;
  live_url: string | null;
  challenges: string[];
  lessons_learned: string[];
  future_improvements: string[];
  contributors: string[];
  images?: ProjectImage[];
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Experience {
  id: string;
  company: string;
  logo_url: string | null;
  position: string;
  employment_type: EmploymentType;
  location: string;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  description: string;
  responsibilities: string[];
  achievements: string[];
  tech_stack: string[];
  external_url: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  issue_date: string;
  credential_id: string;
  verification_url: string | null;
  description: string;
  skills: string[];
  category: string;
  file_url: string | null;
  file_type: 'image' | 'pdf';
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface Achievement {
  id: string;
  title: string;
  organization: string;
  achievement_date: string;
  category: AchievementCategory;
  description: string;
  evidence_url: string | null;
  image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface CodingProfile {
  id: string;
  platform: CodingPlatform;
  username: string;
  profile_url: string;
  problems_solved: number | null;
  contest_rating: number | null;
  public_repos: number | null;
  followers: number | null;
  top_languages: string[];
  highlight_note: string;
  stats_verified: boolean;
  last_synced_at: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface Resume {
  id: string;
  title: string;
  track: ResumeTrack;
  version_label: string;
  file_url: string | null;
  notes: string;
  is_default: boolean;
  is_published: boolean;
  last_updated_label: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content_markdown: string;
  cover_image_url: string | null;
  category: string;
  tags: string[];
  reading_time_minutes: number;
  seo_title: string;
  seo_description: string;
  published_at: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface LearningItem {
  id: string;
  topic: string;
  status: LearningStatus;
  description: string;
  start_date: string;
  resource_label: string;
  resource_url: string | null;
  related_project_slug: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  cover_image_url: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface GalleryImage {
  id: string;
  album_id: string | null;
  image_url: string;
  title: string;
  caption: string;
  taken_at: string;
  sort_order: number;
  is_published: boolean;
}

export interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon_key: string;
  show_in_hero: boolean;
  show_in_footer: boolean;
  sort_order: number;
  is_published: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  is_archived: boolean;
  created_at: string;
}

export interface MediaAsset {
  id: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  mime_type: string;
  size_bytes: number;
  category: string;
  alt_text: string;
  created_at: string;
}

export interface SiteSettings {
  id: string;
  site_title: string;
  meta_description: string;
  keywords: string;
  canonical_url: string;
  og_image_url: string | null;
  announcement_text: string;
  announcement_active: boolean;
  default_theme: 'dark' | 'light';
  enable_command_palette: boolean;
  enable_terminal: boolean;
  enable_assistant: boolean;
  footer_note: string;
  analytics_id: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity: string;
  summary: string;
  actor_email: string;
  created_at: string;
}

export interface PortfolioData {
  profile: Profile;
  timeline: TimelineItem[];
  education: Education[];
  skillCategories: SkillCategory[];
  skills: Skill[];
  projects: Project[];
  projectImages: ProjectImage[];
  experiences: Experience[];
  certificates: Certificate[];
  achievements: Achievement[];
  codingProfiles: CodingProfile[];
  resumes: Resume[];
  blogPosts: BlogPost[];
  learningItems: LearningItem[];
  galleryAlbums: GalleryAlbum[];
  galleryImages: GalleryImage[];
  socialLinks: SocialLink[];
  contactMessages: ContactMessage[];
  mediaAssets: MediaAsset[];
  settings: SiteSettings;
  activityLogs: ActivityLog[];
}
