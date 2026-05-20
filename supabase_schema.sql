-- ==========================================
-- MASTER SUPABASE SQL SCHEMA: PORTFOLIO CMS
-- ==========================================

-- Clean up existing schemas if needed (WARNING: Only for fresh rebuilds)
-- DROP TABLE IF EXISTS activity_logs CASCADE;
-- DROP TABLE IF EXISTS visitor_logs CASCADE;
-- DROP TABLE IF EXISTS contact_messages CASCADE;
-- DROP TABLE IF EXISTS homepage_sections CASCADE;
-- DROP TABLE IF EXISTS settings CASCADE;
-- DROP TABLE IF EXISTS certifications CASCADE;
-- DROP TABLE IF EXISTS education CASCADE;
-- DROP TABLE IF EXISTS experiences CASCADE;
-- DROP TABLE IF EXISTS skills CASCADE;
-- DROP TABLE IF EXISTS blogs CASCADE;
-- DROP TABLE IF EXISTS projects CASCADE;
-- DROP TABLE IF EXISTS social_links CASCADE;
-- DROP TABLE IF EXISTS profiles CASCADE;

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ==========================================
-- 1. PROFILES TABLE (Core user identities)
-- ==========================================
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null unique,
  full_name text,
  avatar_url text,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  bio text,
  title text,
  location text,
  resume_url text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 2. SOCIAL LINKS TABLE
-- ==========================================
create table social_links (
  id bigint primary key generated always as identity,
  profile_id uuid references profiles(id) on delete cascade not null,
  platform text not null,
  url text not null,
  is_visible boolean default true not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 3. PROJECTS TABLE
-- ==========================================
create table projects (
  id bigint primary key generated always as identity,
  slug text unique not null,
  title text not null,
  description text not null,
  content_markdown text,
  thumbnail_url text,
  gallery_urls text[] default '{}'::text[] not null,
  tech_stack text[] default '{}'::text[] not null,
  category text not null check (category in ('web', 'automation', 'iot', 'other')),
  github_url text,
  live_url text,
  featured boolean default false not null,
  pinned boolean default false not null,
  seo_title text,
  seo_description text,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 4. BLOGS TABLE
-- ==========================================
create table blogs (
  id bigint primary key generated always as identity,
  slug text unique not null,
  title text not null,
  excerpt text not null,
  content_markdown text not null,
  cover_image_url text,
  tags text[] default '{}'::text[] not null,
  category text not null,
  published boolean default false not null,
  views_count int default 0 not null,
  reading_time_minutes int default 1 not null,
  seo_title text,
  seo_description text,
  published_at timestamp with time zone,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 5. SKILLS TABLE
-- ==========================================
create table skills (
  id bigint primary key generated always as identity,
  name text not null,
  category text not null check (category in ('frontend', 'backend', 'devops', 'iot', 'other')),
  proficiency_percent int not null check (proficiency_percent between 0 and 100),
  icon_name text, -- Name of Lucide icon to render dynamically
  display_order int default 0 not null
);

-- ==========================================
-- 6. EXPERIENCES TABLE
-- ==========================================
create table experiences (
  id bigint primary key generated always as identity,
  company_name text not null,
  role_title text not null,
  description text,
  start_date text not null, -- formatted 'YYYY-MM' or similar
  end_date text default 'Sekarang' not null,
  is_current boolean default false not null,
  location text,
  skills_utilized text[] default '{}'::text[] not null,
  display_order int default 0 not null
);

-- ==========================================
-- 7. EDUCATION TABLE
-- ==========================================
create table education (
  id bigint primary key generated always as identity,
  institution text not null,
  degree text not null,
  field_of_study text,
  start_date text not null,
  end_date text,
  grade text,
  description text,
  display_order int default 0 not null
);

-- ==========================================
-- 8. CERTIFICATIONS TABLE
-- ==========================================
create table certifications (
  id bigint primary key generated always as identity,
  name text not null,
  issuing_organization text not null,
  issue_date text not null,
  expiration_date text,
  credential_id text,
  credential_url text,
  display_order int default 0 not null
);

-- ==========================================
-- 9. SYSTEM SETTINGS TABLE (Global config)
-- ==========================================
create table settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 10. HOMEPAGE SECTIONS (For dynamic live edits)
-- ==========================================
create table homepage_sections (
  section_id text primary key, -- 'hero', 'about', 'skills', 'experience', etc.
  title text not null,
  subtitle text,
  content jsonb not null default '{}'::jsonb,
  is_visible boolean default true not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 11. CONTACT MESSAGES (From Contact Form)
-- ==========================================
create table contact_messages (
  id bigint primary key generated always as identity,
  name text not null,
  email text not null,
  message text not null,
  priority text default 'normal' check (priority in ('low', 'normal', 'high')),
  read boolean default false not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 12. TRAFFIC / VISITOR LOGS
-- ==========================================
create table visitor_logs (
  id bigint primary key generated always as identity,
  ip_address text,
  user_agent text,
  path text not null,
  referrer text,
  country_code text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- 13. AUDIT / ACTIVITY LOGS
-- ==========================================
create table activity_logs (
  id bigint primary key generated always as identity,
  user_id uuid references auth.users(id) on delete set null,
  action text not null, -- 'CREATE_PROJECT', 'UPDATE_HERO', etc.
  details jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- INDEXES FOR HIGH-PERFORMANCE SEARCH
-- ==========================================
create index idx_projects_slug on projects(slug);
create index idx_projects_featured on projects(featured) where featured = true;
create index idx_blogs_slug on blogs(slug);
create index idx_blogs_published on blogs(published) where published = true;
create index idx_skills_category on skills(category);
create index idx_experiences_order on experiences(display_order);

-- ==========================================
-- AUTOMATIC updated_at TRIGGERS
-- ==========================================
create or replace function update_modified_column()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger update_profiles_modtime before update on profiles for each row execute procedure update_modified_column();
create trigger update_projects_modtime before update on projects for each row execute procedure update_modified_column();
create trigger update_blogs_modtime before update on blogs for each row execute procedure update_modified_column();
create trigger update_settings_modtime before update on settings for each row execute procedure update_modified_column();
create trigger update_homepage_sections_modtime before update on homepage_sections for each row execute procedure update_modified_column();

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table social_links enable row level security;
alter table projects enable row level security;
alter table blogs enable row level security;
alter table skills enable row level security;
alter table experiences enable row level security;
alter table education enable row level security;
alter table certifications enable row level security;
alter table settings enable row level security;
alter table homepage_sections enable row level security;
alter table contact_messages enable row level security;
alter table visitor_logs enable row level security;
alter table activity_logs enable row level security;

-- Setup RLS Policies (Public read-only / Admin read-write)

-- profiles: Public can read, authenticated admin/editor can write their own
create policy "Allow public read profile" on profiles for select using (true);
create policy "Allow admins to update profiles" on profiles for update using (auth.role() = 'authenticated');

-- social_links: Public can read, auth can write
create policy "Allow public read social_links" on social_links for select using (true);
create policy "Allow auth manage social_links" on social_links for all using (auth.role() = 'authenticated');

-- projects: Public can read, auth can manage
create policy "Allow public read projects" on projects for select using (true);
create policy "Allow auth manage projects" on projects for all using (auth.role() = 'authenticated');

-- blogs: Public can read published blogs, auth can manage all
create policy "Allow public read published blogs" on blogs for select using (published = true);
create policy "Allow auth manage blogs" on blogs for all using (auth.role() = 'authenticated');

-- skills: Public can read, auth can manage
create policy "Allow public read skills" on skills for select using (true);
create policy "Allow auth manage skills" on skills for all using (auth.role() = 'authenticated');

-- experiences: Public can read, auth can manage
create policy "Allow public read experiences" on experiences for select using (true);
create policy "Allow auth manage experiences" on experiences for all using (auth.role() = 'authenticated');

-- education: Public can read, auth can manage
create policy "Allow public read education" on education for select using (true);
create policy "Allow auth manage education" on education for all using (auth.role() = 'authenticated');

-- certifications: Public can read, auth can manage
create policy "Allow public read certifications" on certifications for select using (true);
create policy "Allow auth manage certifications" on certifications for all using (auth.role() = 'authenticated');

-- settings: Public can read, auth can manage
create policy "Allow public read settings" on settings for select using (true);
create policy "Allow auth manage settings" on settings for all using (auth.role() = 'authenticated');

-- homepage_sections: Public can read, auth can manage
create policy "Allow public read homepage_sections" on homepage_sections for select using (true);
create policy "Allow auth manage homepage_sections" on homepage_sections for all using (auth.role() = 'authenticated');

-- contact_messages: Public can insert, auth can select/delete
create policy "Allow public write contact_messages" on contact_messages for insert with check (true);
create policy "Allow auth manage contact_messages" on contact_messages for all using (auth.role() = 'authenticated');

-- visitor_logs: Public can insert, auth can select
create policy "Allow public write visitor_logs" on visitor_logs for insert with check (true);
create policy "Allow auth select visitor_logs" on visitor_logs for select using (auth.role() = 'authenticated');

-- activity_logs: Auth can manage
create policy "Allow auth manage activity_logs" on activity_logs for all using (auth.role() = 'authenticated');


-- ==========================================
-- SAMPLE SEED DATA
-- ==========================================
insert into homepage_sections (section_id, title, subtitle, content, is_visible) values
('hero', 'Membangun Solusi Digital & Integrasi Cerdas', 'Full-Stack Developer & Automation Architect', '{"name": "Khoirul Azkia", "bio": "Halo! Saya Khoirul Azkia, seorang Full-Stack Developer yang fokus pada pembuatan aplikasi web modern berbasis React/Next.js serta sistem integrasi API dan IoT yang tangguh."}'::jsonb, true),
('about', 'Tentang Saya', 'Software Engineer & IoT Enthusiast', '{"long_bio": "Saya adalah pengembang perangkat lunak yang berdedikasi untuk menciptakan kode yang bersih dan arsitektur aplikasi yang efisien. Memiliki ketertarikan tinggi pada integrasi sistem pihak ketiga, otomatisasi API, dan pemanfaatan Computer Vision untuk teknologi pintar (IoT) seperti License Plate Recognition.", "projects_completed": "10+", "client_satisfaction": "99%"}'::jsonb, true);

insert into skills (name, category, proficiency_percent, icon_name, display_order) values
('Next.js / React', 'frontend', 90, 'Layers', 1),
('Tailwind CSS', 'frontend', 95, 'Palette', 2),
('FastAPI / Python', 'backend', 85, 'Cpu', 3),
('PostgreSQL', 'backend', 80, 'Database', 4),
('Docker', 'devops', 75, 'Container', 5),
('OpenCV / YOLO', 'iot', 70, 'Eye', 6);
