
-- Create role enum
CREATE TYPE public.app_role AS ENUM ('creator', 'consumer');

-- Create content type enum
CREATE TYPE public.content_type AS ENUM ('music', 'art', 'photography', 'design');

-- Create license type enum
CREATE TYPE public.license_type AS ENUM ('pay-per-use', 'subscription', 'full-purchase');

-- Create transaction type enum
CREATE TYPE public.transaction_type AS ENUM ('purchase', 'license', 'royalty');

-- Create notification type enum
CREATE TYPE public.notification_type AS ENUM ('usage', 'payment', 'system');

-- Timestamp updater function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT '',
  bio TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  wallet_address TEXT DEFAULT '',
  verified BOOLEAN DEFAULT false,
  total_earnings NUMERIC(18,6) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- User roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', ''));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'creator');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Content items table
CREATE TABLE public.content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  type content_type NOT NULL,
  file_url TEXT DEFAULT '',
  thumbnail_url TEXT DEFAULT '',
  price NUMERIC(18,6) NOT NULL DEFAULT 0,
  royalty_percent NUMERIC(5,2) NOT NULL DEFAULT 10,
  sha256_hash TEXT NOT NULL,
  phash TEXT,
  audio_fingerprint TEXT,
  ipfs_cid TEXT DEFAULT '',
  minted_nft BOOLEAN DEFAULT false,
  usage_count INTEGER DEFAULT 0,
  license license_type NOT NULL DEFAULT 'pay-per-use',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.content_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Content is viewable by everyone" ON public.content_items FOR SELECT USING (true);
CREATE POLICY "Creators can insert their own content" ON public.content_items FOR INSERT WITH CHECK (
  creator_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);
CREATE POLICY "Creators can update their own content" ON public.content_items FOR UPDATE USING (
  creator_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);
CREATE POLICY "Creators can delete their own content" ON public.content_items FOR DELETE USING (
  creator_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);

CREATE INDEX idx_content_sha256 ON public.content_items (sha256_hash);
CREATE INDEX idx_content_phash ON public.content_items (phash) WHERE phash IS NOT NULL;
CREATE INDEX idx_content_audio_fp ON public.content_items (audio_fingerprint) WHERE audio_fingerprint IS NOT NULL;
CREATE INDEX idx_content_type ON public.content_items (type);
CREATE INDEX idx_content_tags ON public.content_items USING GIN (tags);

CREATE TRIGGER update_content_updated_at BEFORE UPDATE ON public.content_items
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Transactions table
CREATE TABLE public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id UUID NOT NULL REFERENCES public.content_items(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES public.profiles(id),
  amount NUMERIC(18,6) NOT NULL,
  creator_share NUMERIC(18,6) NOT NULL,
  platform_fee NUMERIC(18,6) NOT NULL,
  type transaction_type NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view transactions they are involved in" ON public.transactions FOR SELECT USING (
  buyer_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
  OR content_id IN (SELECT id FROM public.content_items WHERE creator_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid()))
);
CREATE POLICY "Authenticated users can create transactions" ON public.transactions FOR INSERT WITH CHECK (
  buyer_id IN (SELECT id FROM public.profiles WHERE user_id = auth.uid())
);

CREATE INDEX idx_transactions_content ON public.transactions (content_id);
CREATE INDEX idx_transactions_buyer ON public.transactions (buyer_id);

-- Notifications table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  type notification_type NOT NULL DEFAULT 'system',
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

CREATE INDEX idx_notifications_user ON public.notifications (user_id);

-- Storage bucket for content files
INSERT INTO storage.buckets (id, name, public) VALUES ('content', 'content', true);

CREATE POLICY "Content files are publicly accessible" ON storage.objects FOR SELECT USING (bucket_id = 'content');
CREATE POLICY "Authenticated users can upload content" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'content' AND auth.role() = 'authenticated');
CREATE POLICY "Users can update their own uploads" ON storage.objects FOR UPDATE USING (bucket_id = 'content' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Users can delete their own uploads" ON storage.objects FOR DELETE USING (bucket_id = 'content' AND auth.uid()::text = (storage.foldername(name))[1]);
