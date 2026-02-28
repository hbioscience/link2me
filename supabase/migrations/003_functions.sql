-- 003_functions.sql
-- Database functions and triggers

-- ============================================
-- Auto-update updated_at timestamp
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER links_updated_at
    BEFORE UPDATE ON public.links
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER subscriptions_updated_at
    BEFORE UPDATE ON public.subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- Create user profile on signup
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================
-- Increment link click count (atomic)
-- ============================================
CREATE OR REPLACE FUNCTION increment_click_count(target_link_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.links
    SET click_count = click_count + 1
    WHERE id = target_link_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- Enforce free plan profile limit
-- ============================================
CREATE OR REPLACE FUNCTION check_profile_limit()
RETURNS TRIGGER AS $$
DECLARE
    user_plan_val user_plan;
    profile_count INTEGER;
BEGIN
    SELECT plan INTO user_plan_val FROM public.users WHERE id = NEW.user_id;
    SELECT COUNT(*) INTO profile_count FROM public.profiles WHERE user_id = NEW.user_id;

    IF user_plan_val = 'free' AND profile_count >= 1 THEN
        RAISE EXCEPTION 'Free plan allows only 1 profile. Upgrade to Pro for more.';
    END IF;

    IF user_plan_val = 'pro' AND profile_count >= 5 THEN
        RAISE EXCEPTION 'Pro plan allows up to 5 profiles. Upgrade to Business for more.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_profile_limit
    BEFORE INSERT ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION check_profile_limit();

-- ============================================
-- Check slug availability
-- ============================================
CREATE OR REPLACE FUNCTION is_slug_available(check_slug TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN NOT EXISTS (
        SELECT 1 FROM public.profiles WHERE slug = check_slug
    ) AND NOT EXISTS (
        SELECT 1 FROM public.reserved_slugs WHERE slug = check_slug
    );
END;
$$ LANGUAGE plpgsql;
