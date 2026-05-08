-- OpenClaw FULL STACK v6.3 - Supabase Schema
-- Relationship Intelligence SaaS

-- ============================================
-- 1. 用户表 (Extends Supabase Auth)
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  email TEXT UNIQUE,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 2. 人设档案表
-- ============================================
CREATE TABLE IF NOT EXISTS public.personas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  birth_date DATE,
  gender TEXT,
  traits TEXT[] DEFAULT '{}',
  zodiac_sign TEXT,
  attachment_style TEXT,
  behavior_profile JSONB DEFAULT '{}',
  decision_bias JSONB DEFAULT '{}',
  communication_style TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, name)
);

-- ============================================
-- 3. 关系表
-- ============================================
CREATE TABLE IF NOT EXISTS public.relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  target_name TEXT NOT NULL,
  relationship_type TEXT NOT NULL CHECK (
    relationship_type IN ('romantic', 'family', 'friend', 'colleague', 'acquaintance')
  ),
  confidence FLOAT DEFAULT 0.5 CHECK (confidence BETWEEN 0 AND 1),
  risk_level TEXT DEFAULT 'low' CHECK (risk_level IN ('low', 'medium', 'high', 'critical')),
  risk_score FLOAT DEFAULT 0.0 CHECK (risk_score BETWEEN 0 AND 1),
  current_phase TEXT DEFAULT 'initiating',
  frequency_modifier FLOAT DEFAULT 1.0,
  emotion_trend TEXT DEFAULT 'stable',
  tags TEXT[] DEFAULT '{}',
  last_interaction TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 4. 记忆存储 (pgvector)
-- ============================================
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE IF NOT EXISTS public.memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  target_name TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding vector(768),
  emotion TEXT,
  intensity FLOAT DEFAULT 0.5,
  tags TEXT[] DEFAULT '{}',
  source TEXT DEFAULT 'manual',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 5. 对话会话表
-- ============================================
CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  target_name TEXT NOT NULL,
  relationship_id UUID REFERENCES public.relationships(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ DEFAULT now(),
  ended_at TIMESTAMPTZ,
  message_count INT DEFAULT 0,
  summary TEXT,
  emotion_summary JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 6. 分析记录表
-- ============================================
CREATE TABLE IF NOT EXISTS public.analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  relationship_id UUID REFERENCES public.relationships(id) ON DELETE SET NULL,
  input_message TEXT NOT NULL,
  context TEXT,
  classification JSONB NOT NULL DEFAULT '{}',
  emotion JSONB DEFAULT '{}',
  timing JSONB DEFAULT '{}',
  risk JSONB DEFAULT '{}',
  policy JSONB DEFAULT '{}',
  suggested_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 7. 时间线事件表
-- ============================================
CREATE TABLE IF NOT EXISTS public.timeline_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  relationship_id UUID REFERENCES public.relationships(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (
    event_type IN ('interaction', 'insight', 'milestone', 'alert')
  ),
  title TEXT NOT NULL,
  description TEXT,
  emotion TEXT,
  metadata JSONB DEFAULT '{}',
  occurred_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- Indexes
-- ============================================
CREATE INDEX idx_personas_user_id ON public.personas(user_id);
CREATE INDEX idx_relationships_user_id ON public.relationships(user_id);
CREATE INDEX idx_relationships_target ON public.relationships(user_id, target_name);
CREATE INDEX idx_memories_user_target ON public.memories(user_id, target_name);
CREATE INDEX idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX idx_analyses_user_id ON public.analyses(user_id);
CREATE INDEX idx_timeline_user_id ON public.timeline_events(user_id);
CREATE INDEX idx_timeline_relationship ON public.timeline_events(relationship_id);

-- Vector similarity search index (HNSW)
CREATE INDEX idx_memories_embedding ON public.memories
  USING hnsw (embedding vector_cosine_ops);

-- ============================================
-- Row Level Security (RLS)
-- ============================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;

-- Users can only access their own data
CREATE POLICY "Users access own data" ON public.users
  FOR ALL USING (auth_id = auth.uid());

CREATE POLICY "Users access own personas" ON public.personas
  FOR ALL USING (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));

CREATE POLICY "Users access own relationships" ON public.relationships
  FOR ALL USING (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));

CREATE POLICY "Users access own memories" ON public.memories
  FOR ALL USING (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));

CREATE POLICY "Users access own sessions" ON public.sessions
  FOR ALL USING (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));

CREATE POLICY "Users access own analyses" ON public.analyses
  FOR ALL USING (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));

CREATE POLICY "Users access own timeline" ON public.timeline_events
  FOR ALL USING (user_id IN (SELECT id FROM public.users WHERE auth_id = auth.uid()));

-- ============================================
-- Updated_at trigger
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_personas_updated_at BEFORE UPDATE ON public.personas
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER set_relationships_updated_at BEFORE UPDATE ON public.relationships
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- Vector similarity search function
-- ============================================
CREATE OR REPLACE FUNCTION search_memories(
  query_embedding vector(768),
  match_user_id UUID,
  match_target TEXT DEFAULT NULL,
  match_count INT DEFAULT 5
)
RETURNS TABLE (
  id UUID,
  content TEXT,
  emotion TEXT,
  intensity FLOAT,
  tags TEXT[],
  similarity FLOAT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    m.id,
    m.content,
    m.emotion,
    m.intensity,
    m.tags,
    1 - (m.embedding <=> query_embedding) AS similarity
  FROM public.memories m
  WHERE m.user_id = match_user_id
    AND (match_target IS NULL OR m.target_name = match_target)
  ORDER BY m.embedding <=> query_embedding
  LIMIT match_count;
END;
$$ LANGUAGE plpgsql;