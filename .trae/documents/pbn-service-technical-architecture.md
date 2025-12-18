## 1. Architecture design

```mermaid
graph TD
  A[Client Browser] --> B[React Manager App]
  A --> C[React Blog Template]
  B --> D[Supabase SDK]
  C --> D
  D --> E[Supabase Auth]
  D --> F[Supabase Database]
  D --> G[Supabase Storage]

  subgraph "Frontend Layer"
      B
      C
  end

  subgraph "Service Layer (Supabase)"
      E
      F
      G
  end
```

## 2. Technology Description
- Frontend: React@18 + tailwindcss@3 + vite
- Initialization Tool: vite-init
- Backend: Supabase (PostgreSQL, Auth, Storage)
- Additional Libraries: 
  - framer-motion (animations)
  - three.js + @react-three/fiber (3D effects)
  - react-router-dom (routing)
  - lucide-react (icons)

## 3. Route definitions
| Route | Purpose |
|-------|---------|
| /dashboard | Manager dashboard for campaign overview and creation |
| /campaign/:id | Individual campaign management and blog configuration |
| /analytics | Performance metrics and network analytics |
| /blog/:slug | Individual blog instance (template system) |
| /blog/:slug/:article | Article page within blog instance |
| /login | User authentication |
| /register | New user registration |

## 4. API definitions

### 4.1 Campaign Management
```
POST /api/campaigns
```

Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| client_website  | string      | true        | Target website URL |
| niche  | string      | true        | Primary niche/category |
| keywords  | array      | true        | Target keywords for SEO |
| backlink_strategy  | string      | false        | Type of backlink network |
| design_preference  | object      | false        | Custom styling options |

Response:
| Param Name| Param Type  | Description |
|-----------|-------------|-------------|
| campaign_id    | string     | Unique campaign identifier |
| status    | string     | Campaign creation status |
| blog_instances    | array     | Generated blog URLs |

### 4.2 Blog Configuration
```
PUT /api/campaigns/:id/blogs
```

Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| template_style  | string      | true        | Selected template variant |
| color_scheme  | object      | false        | Custom color overrides |
| content_structure  | object      | true        | Article categories and structure |

## 5. Server architecture diagram
```mermaid
graph TD
  A[Client / Frontend] --> B[Supabase Edge Functions]
  B --> C[Database Layer]
  B --> D[Storage Layer]
  B --> E[Auth Layer]

  subgraph "Supabase Services"
      B
      C
      D
      E
  end
```

## 6. Data model

### 6.1 Data model definition
```mermaid
erDiagram
  USER ||--o{ CAMPAIGN : creates
  CAMPAIGN ||--o{ BLOG_INSTANCE : generates
  BLOG_INSTANCE ||--o{ ARTICLE : contains
  CAMPAIGN ||--o{ BACKLINK : configures

  USER {
      uuid id PK
      string email
      string role
      timestamp created_at
  }
  CAMPAIGN {
      uuid id PK
      uuid user_id FK
      string client_website
      string niche
      json keywords
      string status
      timestamp created_at
  }
  BLOG_INSTANCE {
      uuid id PK
      uuid campaign_id FK
      string domain
      json configuration
      string template_style
      timestamp deployed_at
  }
  ARTICLE {
      uuid id PK
      uuid blog_id FK
      string title
      string slug
      json content_structure
      boolean is_static
      timestamp created_at
  }
  BACKLINK {
      uuid id PK
      uuid campaign_id FK
      string source_url
      string target_url
      string anchor_text
      integer priority
  }
```

### 6.2 Data Definition Language
**Users Table**
```sql
-- create table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'client' CHECK (role IN ('client', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
```

**Campaigns Table**
```sql
-- create table
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    client_website VARCHAR(500) NOT NULL,
    niche VARCHAR(100) NOT NULL,
    keywords JSONB NOT NULL,
    backlink_strategy VARCHAR(50) DEFAULT 'standard',
    design_preference JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'completed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- create index
CREATE INDEX idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_created_at ON campaigns(created_at DESC);
```

**Blog Instances Table**
```sql
-- create table
CREATE TABLE blog_instances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    domain VARCHAR(255) UNIQUE NOT NULL,
    configuration JSONB NOT NULL,
    template_style VARCHAR(50) DEFAULT 'racing_neon',
    deployed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- create index
CREATE INDEX idx_blog_instances_campaign_id ON blog_instances(campaign_id);
CREATE INDEX idx_blog_instances_domain ON blog_instances(domain);
```

**Articles Table**
```sql
-- create table
CREATE TABLE articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blog_id UUID REFERENCES blog_instances(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    content_structure JSONB NOT NULL,
    is_static BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    published_at TIMESTAMP WITH TIME ZONE
);

-- create index
CREATE INDEX idx_articles_blog_id ON articles(blog_id);
CREATE INDEX idx_articles_slug ON articles(slug);
CREATE INDEX idx_articles_created_at ON articles(created_at DESC);
```

**Supabase Row Level Security Policies**
```sql
-- Enable RLS
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;

-- Campaign policies
CREATE POLICY "Users can view own campaigns" ON campaigns
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create campaigns" ON campaigns
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own campaigns" ON campaigns
    FOR UPDATE USING (auth.uid() = user_id);

-- Grant permissions
GRANT SELECT ON campaigns TO anon;
GRANT ALL ON campaigns TO authenticated;
GRANT SELECT ON blog_instances TO anon;
GRANT ALL ON blog_instances TO authenticated;
GRANT SELECT ON articles TO anon;
GRANT ALL ON articles TO authenticated;
```