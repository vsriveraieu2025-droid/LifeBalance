-- ============================================================================
-- LifeBalance Database Schema for Supabase Auth with Row-Level Security (RLS)
-- Based on LifeBalance PRD Section 5: Backend Requirements
-- ============================================================================
-- Specifically tailored for Supabase Auth:
-- - Uses native auth.uid() for user identity
-- - No session fallbacks or credentials
-- - Enables signed-in users to safely create and manage their own user and profile records
-- - RLS enabled on 100% of tables
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. CORE TABLES (PRD Section 5 Entities)
-- ============================================================================

-- Table 1: users
-- References Supabase auth.users(id). A signed-in user can insert their own record.
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table 2: profiles
-- User preferences, role type, dietary habits, and fitness level.
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  display_name TEXT NOT NULL,
  role_type TEXT NOT NULL DEFAULT 'undergraduate',
  dietary_preferences TEXT[] DEFAULT '{}',
  fitness_level TEXT NOT NULL DEFAULT 'moderate',
  interests TEXT[] DEFAULT '{}',
  reminder_preferences JSONB NOT NULL DEFAULT '{"in_app": true, "push": false, "email": false}'::jsonb,
  onboarding_complete BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table 3: commitments
-- Fixed classes, lab sessions, recurring shifts, and personal responsibilities.
CREATE TABLE IF NOT EXISTS public.commitments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('study', 'movement', 'rest', 'social', 'fixed_academic', 'work', 'other')),
  is_fixed BOOLEAN NOT NULL DEFAULT false,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  recurrence TEXT NOT NULL DEFAULT 'none' CHECK (recurrence IN ('none', 'daily', 'weekly', 'weekdays', 'biweekly', 'custom')),
  deadline TIMESTAMPTZ,
  location TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_commitment_times CHECK (ends_at >= starts_at)
);

-- Table 4: goals
-- Target frequencies across life areas (study, movement, rest, social).
CREATE TABLE IF NOT EXISTS public.goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  life_area TEXT NOT NULL CHECK (life_area IN ('study', 'movement', 'rest', 'social')),
  title TEXT NOT NULL,
  target_frequency INTEGER NOT NULL DEFAULT 3,
  target_minutes_per_week INTEGER DEFAULT 180,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table 5: weekly_plans
-- Weekly schedule snapshot that places activities around fixed commitments.
CREATE TABLE IF NOT EXISTS public.weekly_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  week_end DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'proposed', 'active', 'completed', 'archived')),
  generation_summary TEXT,
  balance_health_score NUMERIC(5,2) DEFAULT 88.00,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_user_weekly_plan UNIQUE (user_id, week_start),
  CONSTRAINT chk_plan_dates CHECK (week_end >= week_start)
);

-- Table 6: plan_items
-- Specific scheduled blocks with non-punitive "Make it easier" downscales & swaps.
CREATE TABLE IF NOT EXISTS public.plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.weekly_plans(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES public.goals(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('study', 'movement', 'rest', 'social')),
  starts_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60 CHECK (duration_minutes > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'adjusted', 'rescheduled', 'skipped')),
  difficulty TEXT NOT NULL DEFAULT 'standard' CHECK (difficulty IN ('standard', 'gentle', 'challenging')),
  alternative_text TEXT,      -- Non-punitive "Make it easier" alternative
  swap_alternative_text TEXT, -- Non-punitive gentle swap alternative
  rescheduled_from_id UUID REFERENCES public.plan_items(id) ON DELETE SET NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table 7: check_ins
-- Daily headspace, mood, and energy reflection records.
CREATE TABLE IF NOT EXISTS public.check_ins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  mood_score TEXT NOT NULL CHECK (mood_score IN ('Energized', 'Steady', 'Low', 'Overload', 'Reflective')),
  energy_score INTEGER CHECK (energy_score BETWEEN 1 AND 10),
  note TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_user_checkin_per_day UNIQUE (user_id, date)
);

-- Table 8: recommendations
-- Explainable AI pattern suggestions (e.g. "You complete 40% more study before 12 PM").
CREATE TABLE IF NOT EXISTS public.recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  evidence_summary TEXT NOT NULL,
  suggestion TEXT NOT NULL,
  accepted BOOLEAN NOT NULL DEFAULT false,
  applied_at TIMESTAMPTZ,
  dismissed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 2. PERFORMANCE INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_commitments_user_id ON public.commitments(user_id);
CREATE INDEX IF NOT EXISTS idx_commitments_starts_at ON public.commitments(user_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_goals_user_id ON public.goals(user_id);
CREATE INDEX IF NOT EXISTS idx_weekly_plans_user_week ON public.weekly_plans(user_id, week_start);
CREATE INDEX IF NOT EXISTS idx_plan_items_plan_id ON public.plan_items(plan_id);
CREATE INDEX IF NOT EXISTS idx_plan_items_starts_at ON public.plan_items(plan_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_check_ins_user_date ON public.check_ins(user_id, date);
CREATE INDEX IF NOT EXISTS idx_recommendations_user_week ON public.recommendations(user_id, week_start);

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS across every table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commitments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weekly_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- RLS: public.users
-- Allows a signed-in user to select, insert, and update their own identity row.
-- ----------------------------------------------------------------------------
CREATE POLICY "users_select_own" ON public.users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT
  TO authenticated
  WITH CHECK (id = auth.uid());

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "users_delete_own" ON public.users
  FOR DELETE
  TO authenticated
  USING (id = auth.uid());

-- ----------------------------------------------------------------------------
-- RLS: public.profiles
-- Allows a signed-in user to create and manage their profile linked to auth.uid().
-- ----------------------------------------------------------------------------
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "profiles_delete_own" ON public.profiles
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- RLS: public.commitments
-- ----------------------------------------------------------------------------
CREATE POLICY "commitments_select_own" ON public.commitments
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "commitments_insert_own" ON public.commitments
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "commitments_update_own" ON public.commitments
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "commitments_delete_own" ON public.commitments
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- RLS: public.goals
-- ----------------------------------------------------------------------------
CREATE POLICY "goals_select_own" ON public.goals
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "goals_insert_own" ON public.goals
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "goals_update_own" ON public.goals
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "goals_delete_own" ON public.goals
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- RLS: public.weekly_plans
-- ----------------------------------------------------------------------------
CREATE POLICY "weekly_plans_select_own" ON public.weekly_plans
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "weekly_plans_insert_own" ON public.weekly_plans
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "weekly_plans_update_own" ON public.weekly_plans
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "weekly_plans_delete_own" ON public.weekly_plans
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- RLS: public.plan_items (Secured via parent weekly_plans ownership)
-- ----------------------------------------------------------------------------
CREATE POLICY "plan_items_select_own" ON public.plan_items
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.weekly_plans
      WHERE weekly_plans.id = plan_items.plan_id
        AND weekly_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "plan_items_insert_own" ON public.plan_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.weekly_plans
      WHERE weekly_plans.id = plan_items.plan_id
        AND weekly_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "plan_items_update_own" ON public.plan_items
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.weekly_plans
      WHERE weekly_plans.id = plan_items.plan_id
        AND weekly_plans.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.weekly_plans
      WHERE weekly_plans.id = plan_items.plan_id
        AND weekly_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "plan_items_delete_own" ON public.plan_items
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.weekly_plans
      WHERE weekly_plans.id = plan_items.plan_id
        AND weekly_plans.user_id = auth.uid()
    )
  );

-- ----------------------------------------------------------------------------
-- RLS: public.check_ins
-- ----------------------------------------------------------------------------
CREATE POLICY "check_ins_select_own" ON public.check_ins
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "check_ins_insert_own" ON public.check_ins
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "check_ins_update_own" ON public.check_ins
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "check_ins_delete_own" ON public.check_ins
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- ----------------------------------------------------------------------------
-- RLS: public.recommendations
-- ----------------------------------------------------------------------------
CREATE POLICY "recommendations_select_own" ON public.recommendations
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "recommendations_insert_own" ON public.recommendations
  FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "recommendations_update_own" ON public.recommendations
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "recommendations_delete_own" ON public.recommendations
  FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- ============================================================================
-- 4. AUTOMATIC SUPABASE USER PROVISIONING TRIGGER (Optional & Safe)
-- Automatically seeds public.users & a starter public.profiles on auth signup.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, timezone)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'timezone', 'UTC')
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email;

  INSERT INTO public.profiles (user_id, display_name, role_type)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(COALESCE(NEW.email, 'Student'), '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role_type', 'undergraduate')
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger execution on auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 5. AUTOMATIC TIMESTAMP TRIGGER
-- ============================================================================
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_commitments_updated_at BEFORE UPDATE ON public.commitments FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_goals_updated_at BEFORE UPDATE ON public.goals FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_weekly_plans_updated_at BEFORE UPDATE ON public.weekly_plans FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_plan_items_updated_at BEFORE UPDATE ON public.plan_items FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER trg_recommendations_updated_at BEFORE UPDATE ON public.recommendations FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
