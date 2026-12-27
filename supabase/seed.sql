-- =====================================================================
-- INITIAL EDITABLE SEED DATA (Accurate Academic Journey, Zero Fabrication)
-- =====================================================================
-- Run once after supabase/schema.sql.
-- Safe to edit later through /admin. Do not rerun without checking duplicates.
-- =====================================================================

insert into public.profiles (
  full_name, display_name, short_brand, monogram, intro_label,
  headline, subheadline, bio, about_intro, academic_background,
  technical_interests, career_goals, engineering_philosophy,
  editorial_statement, interests_outside_coding, location,
  availability_status, is_available, degree_label, graduation_year,
  email, portrait_url, portrait_shape, portrait_focal_x, portrait_focal_y, is_published
) values (
  'Naveen Kumar Veeramsetty',
  'Naveen Kumar Veeramsetty',
  'NAVEEN',
  'NKV',
  'HELLO, I''M',
  'Engineering ideas into intelligent experiences.',
  'Building intelligent applications, scalable software and products that solve real-world problems.',
  'B.Tech Computer Science and Engineering student at GITAM University, Bengaluru, initially pursuing the CSE Core curriculum and transitioning to the AI/ML track from the third year onwards.',
  'I''m Naveen Kumar Veeramsetty, a B.Tech Computer Science and Engineering student at GITAM University, Bengaluru. I built my foundation in the CSE Core curriculum and transitioned into the AI/ML track from the beginning of my third year onwards. I enjoy taking ideas from rough sketches and system diagrams to clean, working software.',
  'Bachelor of Technology (B.Tech) in Computer Science and Engineering (CSE) at GITAM University, Bengaluru (Expected Graduation: 2028) — initially pursuing the CSE Core curriculum, transitioning to the CSE – Artificial Intelligence and Machine Learning (AI/ML) track from the third year onwards. Current CGPA: 9.76 (editable in Admin).',
  array[
    'Computer Science & Engineering Fundamentals',
    'Artificial Intelligence & Machine Learning',
    'Full-Stack Engineering',
    'Software Development',
    'Data Structures & Algorithms',
    'Generative AI',
    'System Design',
    'Cloud Computing & DevOps'
  ],
  'Working toward impactful roles in Software Engineering, AI/ML Engineering, and product building — with long-term ambitions in technology entrepreneurship.',
  'Understand the problem deeply, keep the architecture simple and maintainable, measure honestly, and ship software that respects the person using it.',
  'Curious by nature. Driven by engineering. Focused on building what matters.',
  array['Product thinking', 'Technology entrepreneurship', 'Reading engineering write-ups', 'Design craft'],
  'Bengaluru, India',
  'Open to internships & collaborations',
  true,
  'CSE Undergraduate | AI/ML Track',
  '2028',
  'vnr8055@gmail.com',
  '/images/profile/naveen-portrait.png',
  'circle',
  50,
  28,
  true
) on conflict do nothing;

insert into public.site_settings (
  site_title, meta_description, keywords, canonical_url,
  announcement_text, announcement_active, default_theme,
  enable_command_palette, enable_terminal, enable_assistant, footer_note
) values (
  'Naveen Kumar Veeramsetty — CSE Undergraduate | AI/ML Track',
  'B.Tech Computer Science and Engineering student at GITAM University, Bengaluru, initially pursuing the CSE Core curriculum and transitioning to the AI/ML track from the third year onwards.',
  'Naveen Kumar Veeramsetty, CSE Core, AI/ML Track, Full-Stack Developer, Software Engineering, GITAM University Bengaluru',
  '',
  '',
  false,
  'dark',
  true,
  true,
  true,
  'Designed & engineered with restraint in Bengaluru, India.'
) on conflict do nothing;

insert into public.education (
  institution, degree, specialization, initial_track, current_track, track_transition,
  location, start_year, end_year, cgpa, cgpa_scale, description, highlights, sort_order, is_published
) values (
  'GITAM University',
  'Bachelor of Technology (B.Tech) — Computer Science and Engineering (CSE)',
  'CSE – Artificial Intelligence and Machine Learning (AI/ML)',
  'CSE Core',
  'CSE – Artificial Intelligence and Machine Learning (AI/ML)',
  'From the beginning of the 3rd year onwards',
  'Bengaluru, India',
  '2024',
  '2028',
  '9.76',
  '10.0',
  'Initially pursued the CSE Core curriculum to build a strong foundation in Computer Science and Engineering, transitioning into the Artificial Intelligence and Machine Learning (AI/ML) track from the beginning of the third year onwards.',
  array[
    'Initial academic track: CSE Core curriculum',
    'Current academic track: CSE – AI/ML (from 3rd year onwards)',
    'Current academic standing: 9.76 CGPA (editable in Admin)'
  ],
  1,
  true
) on conflict do nothing;

insert into public.timeline_items (year_label, title, category, description, sort_order, is_published) values
  ('Year 1–2', 'B.Tech CSE Core Foundations at GITAM University', 'Academic', 'Began undergraduate studies in Computer Science and Engineering (CSE Core curriculum) in Bengaluru, building core CS and programming fundamentals.', 1, true),
  ('Core Build', 'Software & Full-Stack Engineering Foundations', 'Learning', 'Strengthened fundamentals across Java, Python, C++, HTML/CSS, JavaScript, React, REST APIs, and database systems.', 2, true),
  ('Year 3 onwards', 'Transitioned to CSE – AI/ML Track', 'Academic', 'Moved from the CSE Core curriculum into the Artificial Intelligence and Machine Learning (AI/ML) track from the beginning of the third year onwards.', 3, true),
  ('Current', 'Applied AI, Full-Stack Projects & Internship Readiness', 'Project', 'Developing HeartCare AI, JARVIS AI, EduPortal, and frontend explorations including a Myntra Clone while preparing for software engineering internships (Expected Graduation: 2028).', 4, true)
on conflict do nothing;

-- Skill Categories (All editable in Admin)
insert into public.skill_categories (name, slug, description, sort_order, is_published) values
  ('Programming Languages', 'programming', 'Core languages used for coursework, problem solving, and software projects.', 1, true),
  ('Data Structures & Algorithms', 'dsa', 'Algorithmic thinking and core data structure fundamentals.', 2, true),
  ('Frontend Development', 'frontend', 'User interface engineering and responsive web development.', 3, true),
  ('Backend Development', 'backend', 'Server-side logic, APIs, and application architecture.', 4, true),
  ('Databases', 'databases', 'Relational and document data modeling.', 5, true),
  ('AI & Machine Learning', 'ai-ml', 'Artificial intelligence, machine learning, and generative AI areas.', 6, true),
  ('Developer Tools', 'tools', 'Version control, development environments, and API tooling.', 7, true),
  ('Cloud & DevOps', 'cloud-devops', 'Containerization and deployment fundamentals currently being explored.', 8, true),
  ('Core Computer Science', 'core-cs', 'Foundational CSE Core subjects underpinning engineering work.', 9, true)
on conflict (slug) do nothing;

-- Initial Projects (Honest status — editable in Admin)
insert into public.projects (
  slug, title, tagline, category, status, tech_stack, overview, problem_statement,
  objectives, proposed_solution, individual_contribution, key_features, technical_architecture,
  challenges, lessons_learned, future_improvements, contributors,
  is_featured, is_published, sort_order
) values
(
  'heartcare-ai',
  'HeartCare AI',
  'Intelligent Preventive Heart Health Platform.',
  'AI/ML',
  'In Progress',
  array['Python', 'Machine Learning', 'React', 'TypeScript', 'REST APIs'],
  'HeartCare AI is an AI/ML and full-stack project focused on preventive cardiovascular health awareness and structured risk assessment workflows.',
  'Many individuals lack an accessible, structured way to understand preventive heart-health indicators and organize lifestyle guidance before consulting a clinician.',
  array[
    'Design an interpretable preventive risk-awareness interface',
    'Combine ML prediction experiments with a clear full-stack web workflow',
    'Communicate model limitations responsibly (informational, not diagnostic)'
  ],
  'A modular web platform pairing clean input flows with backend inference APIs and human-readable educational insights.',
  'Led architecture planning, frontend interface prototyping, and ML workflow exploration.',
  array['Structured health-indicator intake flow', 'Educational preventive wellness summaries', 'Responsive dashboard layout', 'Clear medical disclaimer boundaries'],
  'React/TypeScript frontend communicating via REST APIs with a Python ML service layer.',
  array['Ensuring responsible UX framing for health-related predictions', 'Balancing model interpretability with usability'],
  array['Domain clarity matters as much as model selection', 'Designing for trust requires transparent disclaimers'],
  array['Add validated dataset benchmarks and documentation', 'Expand explainability charts and longitudinal tracking'],
  array['Naveen Kumar Veeramsetty'],
  true, true, 1
),
(
  'jarvis-ai',
  'JARVIS AI',
  'Personal AI Assistant.',
  'AI/ML',
  'In Progress',
  array['Python', 'Generative AI', 'AI Agents', 'NLP', 'Automation'],
  'JARVIS AI is a personal AI assistant project exploring generative AI workflows, natural language commands, and modular task automation.',
  'Everyday developer and student tasks often span fragmented apps and repetitive command sequences.',
  array[
    'Build a modular intent-routing and tool-calling pipeline',
    'Experiment with conversational memory and safe automation boundaries',
    'Keep integrations extensible as new tools are added'
  ],
  'An extensible assistant core that maps natural-language requests to explicit, auditable tools and response formatters.',
  'Designed the modular command pipeline and Python orchestration experiments.',
  array['Conversational command interface', 'Modular tool-execution architecture', 'Configurable workflow automation hooks'],
  'Python orchestration layer interfacing with LLM APIs and explicit tool adapters.',
  array['Managing ambiguous natural-language instructions safely', 'Designing predictable fallbacks when external APIs fail'],
  array['Tool schemas and strict input validation dramatically improve reliability'],
  array['Add voice I/O interface option', 'Improve context retrieval over personal notes'],
  array['Naveen Kumar Veeramsetty'],
  true, true, 2
),
(
  'eduportal',
  'EduPortal',
  'Education Discovery Platform.',
  'Full-Stack',
  'In Progress',
  array['HTML', 'CSS', 'JavaScript', 'Bootstrap 5.3', 'Alpine.js', 'PHP 8.x', 'Laravel', 'MySQL'],
  'EduPortal is an education discovery portal prototype designed to help users explore educational institutions and learning options through searchable, categorized listings.',
  'Information about educational institutions and learning options can be scattered across multiple websites and directories, making comparison and discovery difficult.',
  array[
    'Build a clear education-directory homepage with search and filtering',
    'Organize listings by education category and relevant attributes',
    'Develop the application using the assigned Laravel, PHP and MySQL stack'
  ],
  'A responsive education portal with categorized discovery, search filters and comparison-oriented interface patterns.',
  'Contributed to homepage planning and implementation, responsive UI, search/filter interactions, and project architecture discussions.',
  array['Education category discovery', 'Search by institution and location', 'Filter by education type and board', 'Compare up to three listings', 'Responsive homepage sections'],
  'Laravel and PHP application with MySQL as the intended relational database, using Blade, Bootstrap 5.3 and Alpine.js for the interface.',
  array['Keeping the discovery experience clear as education categories and filters expand'],
  array['A useful directory depends on consistent information architecture and reliable listing data'],
  array['Connect and validate the MySQL data layer', 'Expand listings to colleges, coaching centres and tuition providers', 'Add guided discovery and richer comparison'],
  array['Naveen Kumar Veeramsetty'],
  true, true, 3
),
(
  'myntra-clone',
  'Myntra Clone',
  'E-commerce frontend development project.',
  'Frontend',
  'In Progress',
  array['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS'],
  'A frontend engineering exercise replicating core e-commerce storefront layouts, product browsing flows, filtering, and cart interactions.',
  'Practicing production-style responsive grids, visual hierarchy, and stateful shopping UI patterns without relying on heavy templates.',
  array[
    'Recreate crisp e-commerce catalog cards and navigation patterns',
    'Practice responsive breakpoints from mobile to wide desktop',
    'Implement clean client-side filtering and cart state'
  ],
  'A component-driven frontend storefront focusing on typography, grid rhythm, and smooth client-side interaction states.',
  'Building the responsive storefront layout, component structure, and client-side bag/cart interactions.',
  array['Responsive navigation & storefront grid', 'Product listing and detail layout', 'Interactive bag / cart state'],
  'Modular React component architecture with Tailwind CSS utility styling.',
  array['Maintaining visual alignment and spacing consistency across varying aspect ratios'],
  array['Reusable layout primitives speed up multi-page UI builds significantly'],
  array['Connect to a REST product catalog API', 'Add search suggestions and checkout validation'],
  array['Naveen Kumar Veeramsetty'],
  false, true, 4
)
on conflict (slug) do nothing;

-- Currently Exploring
insert into public.learning_items (topic, status, description, start_date, resource_label, sort_order, is_published) values
  ('Java & DSA', 'Active', 'Strengthening problem-solving patterns, core data structures, and algorithmic complexity analysis in Java.', '2025', 'Practice & Coursework', 1, true),
  ('React & Full-Stack Development', 'Active', 'Building clean TypeScript + React interfaces backed by REST APIs, PostgreSQL, and authentication.', '2025', 'Project-driven learning', 2, true),
  ('Machine Learning', 'Active', 'Transitioning into the 3rd-year AI/ML track: supervised/unsupervised algorithms, evaluation metrics, and applied Python workflows.', '2026', '3rd-Year AI/ML Track & Labs', 3, true),
  ('System Design', 'Exploring', 'Understanding scalability fundamentals, API contracts, caching, data partitioning, and trade-offs.', '2026', 'Reading & Architecture notes', 4, true),
  ('Docker & Kubernetes', 'Exploring', 'Containerizing full-stack services, reproducible dev environments, and orchestration basics.', '2026', 'Documentation & Labs', 5, true),
  ('Cloud & DevOps', 'Exploring', 'Deployment pipelines, environment hygiene, observability, and cloud-native hosting fundamentals.', '2026', 'Hands-on deployments', 6, true)
on conflict do nothing;

-- Coding Profiles (verified handles; update stats from /admin when available)
insert into public.coding_profiles (platform, username, profile_url, highlight_note, stats_verified, sort_order, is_published) values
  ('GitHub', 'NaveenRoyallll', 'https://github.com/NaveenRoyallll', 'GitHub profile; repository and follower statistics should be synced or verified in Admin.', false, 1, true),
  ('LeetCode', 'Naveen_royallll', 'https://leetcode.com/u/Naveen_royallll/', 'LeetCode profile; add verified problem-solving and contest statistics in Admin.', false, 2, true),
  ('HackerRank', '', 'https://www.hackerrank.com/', 'Add your HackerRank profile in Admin when ready.', false, 3, true),
  ('CodeChef', '', 'https://www.codechef.com/', 'Add your CodeChef profile in Admin when ready.', false, 4, true),
  ('GeeksforGeeks', '', 'https://www.geeksforgeeks.org/', 'Add your GeeksforGeeks profile in Admin when ready.', false, 5, true)
on conflict do nothing;

-- Social Links (Editable in Admin -> Settings)
insert into public.social_links (platform, label, url, icon_key, show_in_hero, show_in_footer, sort_order, is_published) values
  ('GitHub', 'GitHub', 'https://github.com/NaveenRoyallll', 'github', true, true, 1, true),
  ('LinkedIn', 'LinkedIn', 'https://www.linkedin.com/', 'linkedin', true, true, 2, true),
  ('LeetCode', 'LeetCode', 'https://leetcode.com/u/Naveen_royallll/', 'code', true, true, 3, true),
  ('Email', 'Email', 'mailto:vnr8055@gmail.com', 'mail', true, true, 4, true)
on conflict do nothing;
