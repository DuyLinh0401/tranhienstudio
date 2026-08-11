-- PostgreSQL schema for Interior Design Website
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE content_status AS ENUM ('DRAFT','PUBLISHED','ARCHIVED');
CREATE TYPE lead_status AS ENUM ('NEW','CONTACTED','CONSULTING','QUOTED','COMPLETED','REJECTED');

CREATE TABLE roles (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(100) NOT NULL UNIQUE,
 code VARCHAR(50) NOT NULL UNIQUE, description TEXT, status BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE permissions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(100) NOT NULL,
 code VARCHAR(100) NOT NULL UNIQUE, module VARCHAR(50), description TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE role_permissions (
 role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
 permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
 PRIMARY KEY(role_id, permission_id)
);
CREATE TABLE users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), role_id UUID REFERENCES roles(id) ON DELETE SET NULL,
 full_name VARCHAR(150) NOT NULL, email VARCHAR(255) NOT NULL UNIQUE, phone VARCHAR(30),
 password_hash VARCHAR(255) NOT NULL, avatar_url TEXT, status BOOLEAN NOT NULL DEFAULT TRUE,
 last_login_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE company_profiles (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), company_name VARCHAR(255) NOT NULL,
 legal_name VARCHAR(255), tax_code VARCHAR(50), slogan VARCHAR(255), description TEXT,
 logo_url TEXT, favicon_url TEXT, address TEXT, working_hours VARCHAR(255),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE contact_settings (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), label VARCHAR(100), phone VARCHAR(30),
 hotline VARCHAR(30), email VARCHAR(255), address TEXT, google_map_embed TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE social_links (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), platform VARCHAR(50) NOT NULL,
 url TEXT NOT NULL, icon VARCHAR(100), sort_order INT NOT NULL DEFAULT 0, status BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE site_settings (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), setting_key VARCHAR(100) NOT NULL UNIQUE,
 setting_value JSONB, setting_group VARCHAR(50), description TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE seo_settings (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), page_key VARCHAR(100) NOT NULL UNIQUE,
 title VARCHAR(255), meta_description VARCHAR(500), keywords TEXT, canonical_url TEXT,
 og_title VARCHAR(255), og_description VARCHAR(500), og_image_url TEXT, robots VARCHAR(100),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE media (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), file_name VARCHAR(255) NOT NULL,
 original_name VARCHAR(255), file_url TEXT NOT NULL, provider VARCHAR(50),
 public_id VARCHAR(255), mime_type VARCHAR(100), file_size BIGINT, width INT, height INT,
 alt_text VARCHAR(255), caption TEXT, created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE banners (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), title VARCHAR(255), subtitle TEXT,
 image_id UUID REFERENCES media(id) ON DELETE SET NULL, mobile_image_id UUID REFERENCES media(id) ON DELETE SET NULL,
 button_text VARCHAR(100), button_url TEXT, position VARCHAR(50) NOT NULL DEFAULT 'HOME_HERO',
 sort_order INT NOT NULL DEFAULT 0, status BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE menus (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(100) NOT NULL,
 code VARCHAR(50) NOT NULL UNIQUE, status BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE menu_items (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), menu_id UUID NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
 parent_id UUID REFERENCES menu_items(id) ON DELETE CASCADE, label VARCHAR(100) NOT NULL,
 url TEXT, target VARCHAR(20) NOT NULL DEFAULT '_self', sort_order INT NOT NULL DEFAULT 0,
 status BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE services (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(255) NOT NULL, slug VARCHAR(255) NOT NULL UNIQUE,
 short_description TEXT, content TEXT, thumbnail_id UUID REFERENCES media(id) ON DELETE SET NULL,
 banner_id UUID REFERENCES media(id) ON DELETE SET NULL, status content_status NOT NULL DEFAULT 'DRAFT',
 featured BOOLEAN NOT NULL DEFAULT FALSE, sort_order INT NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE service_features (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
 title VARCHAR(255) NOT NULL, description TEXT, icon VARCHAR(100), sort_order INT NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE pricing_packages (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), service_id UUID REFERENCES services(id) ON DELETE SET NULL,
 name VARCHAR(255) NOT NULL, description TEXT, price NUMERIC(15,2), price_unit VARCHAR(50),
 features JSONB, sort_order INT NOT NULL DEFAULT 0, status BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE project_categories (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(150) NOT NULL, slug VARCHAR(150) NOT NULL UNIQUE,
 description TEXT, image_id UUID REFERENCES media(id) ON DELETE SET NULL, sort_order INT NOT NULL DEFAULT 0,
 status BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE design_styles (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(150) NOT NULL, slug VARCHAR(150) NOT NULL UNIQUE,
 description TEXT, content TEXT, image_id UUID REFERENCES media(id) ON DELETE SET NULL,
 status BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE style_features (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), style_id UUID NOT NULL REFERENCES design_styles(id) ON DELETE CASCADE,
 title VARCHAR(255) NOT NULL, description TEXT, icon VARCHAR(100), sort_order INT NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE projects (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), category_id UUID REFERENCES project_categories(id) ON DELETE SET NULL,
 name VARCHAR(255) NOT NULL, slug VARCHAR(255) NOT NULL UNIQUE, location VARCHAR(255),
 area NUMERIC(10,2), area_unit VARCHAR(20) DEFAULT 'm2', bedrooms INT, completion_year INT,
 short_description TEXT, content TEXT, thumbnail_id UUID REFERENCES media(id) ON DELETE SET NULL,
 status content_status NOT NULL DEFAULT 'DRAFT', featured BOOLEAN NOT NULL DEFAULT FALSE,
 sort_order INT NOT NULL DEFAULT 0, created_by UUID REFERENCES users(id) ON DELETE SET NULL,
 published_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE project_images (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
 media_id UUID NOT NULL REFERENCES media(id) ON DELETE CASCADE, room_name VARCHAR(100),
 caption TEXT, sort_order INT NOT NULL DEFAULT 0, is_cover BOOLEAN NOT NULL DEFAULT FALSE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(project_id, media_id)
);
CREATE TABLE project_styles (
 project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
 style_id UUID NOT NULL REFERENCES design_styles(id) ON DELETE CASCADE,
 PRIMARY KEY(project_id, style_id)
);
CREATE TABLE project_tags (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL UNIQUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE project_tag_maps (
 project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
 tag_id UUID NOT NULL REFERENCES project_tags(id) ON DELETE CASCADE,
 PRIMARY KEY(project_id, tag_id)
);
CREATE TABLE videos (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
 title VARCHAR(255) NOT NULL, video_url TEXT NOT NULL, provider VARCHAR(50),
 thumbnail_id UUID REFERENCES media(id) ON DELETE SET NULL, description TEXT,
 sort_order INT NOT NULL DEFAULT 0, status BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE post_categories (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(150) NOT NULL, slug VARCHAR(150) NOT NULL UNIQUE,
 description TEXT, sort_order INT NOT NULL DEFAULT 0, status BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE posts (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), category_id UUID REFERENCES post_categories(id) ON DELETE SET NULL,
 author_id UUID REFERENCES users(id) ON DELETE SET NULL, title VARCHAR(255) NOT NULL,
 slug VARCHAR(255) NOT NULL UNIQUE, summary TEXT, content TEXT NOT NULL,
 thumbnail_id UUID REFERENCES media(id) ON DELETE SET NULL, status content_status NOT NULL DEFAULT 'DRAFT',
 featured BOOLEAN NOT NULL DEFAULT FALSE, published_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE tags (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(100) NOT NULL, slug VARCHAR(100) NOT NULL UNIQUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE post_tag_maps (
 post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
 tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
 PRIMARY KEY(post_id, tag_id)
);
CREATE TABLE faq_categories (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(150) NOT NULL, slug VARCHAR(150) NOT NULL UNIQUE,
 description TEXT, sort_order INT NOT NULL DEFAULT 0, status BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE faqs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), category_id UUID REFERENCES faq_categories(id) ON DELETE SET NULL,
 question TEXT NOT NULL, answer TEXT NOT NULL, sort_order INT NOT NULL DEFAULT 0,
 status BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE testimonials (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), customer_name VARCHAR(150) NOT NULL,
 customer_position VARCHAR(150), content TEXT NOT NULL, rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
 avatar_id UUID REFERENCES media(id) ON DELETE SET NULL, project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
 status BOOLEAN NOT NULL DEFAULT TRUE, sort_order INT NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE work_processes (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), step_number INT NOT NULL, title VARCHAR(255) NOT NULL,
 description TEXT, icon VARCHAR(100), image_id UUID REFERENCES media(id) ON DELETE SET NULL,
 sort_order INT NOT NULL DEFAULT 0, status BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE customers (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), full_name VARCHAR(150) NOT NULL, phone VARCHAR(30),
 email VARCHAR(255), address TEXT, notes TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE leads (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
 full_name VARCHAR(150) NOT NULL, phone VARCHAR(30) NOT NULL, email VARCHAR(255),
 property_type VARCHAR(100), area NUMERIC(10,2), budget_min NUMERIC(15,2),
 budget_max NUMERIC(15,2), message TEXT, source VARCHAR(100), status lead_status NOT NULL DEFAULT 'NEW',
 assigned_to UUID REFERENCES users(id) ON DELETE SET NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE lead_services (
 lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
 service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
 PRIMARY KEY(lead_id, service_id)
);
CREATE TABLE lead_notes (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
 user_id UUID REFERENCES users(id) ON DELETE SET NULL, content TEXT NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE activity_logs (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 action VARCHAR(100) NOT NULL, entity_type VARCHAR(100), entity_id UUID,
 description TEXT, ip_address INET, user_agent TEXT, metadata JSONB,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_category ON projects(category_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_posts_category ON posts(category_id);
CREATE INDEX idx_posts_status ON posts(status);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_created_at ON leads(created_at);
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
