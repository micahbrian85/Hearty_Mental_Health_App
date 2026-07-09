/*
  # Hearty Mental Health App - Database Schema

  ## Overview
  Creates complete database schema for Hearty mental health app including user profiles,
  assessments, mood tracking, resources, counselors, community features, and secure messaging.

  ## New Tables

  ### 1. profiles
  Extended user profile information
  - `id` (uuid, references auth.users)
  - `display_name` (text) - User's display name
  - `is_anonymous` (boolean) - Whether user is using anonymous mode
  - `avatar_url` (text) - Profile picture URL
  - `preferences` (jsonb) - User preferences (notifications, dark mode, etc)
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. assessments
  Mental health self-assessment records (PHQ-9, GAD-7)
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `assessment_type` (text) - 'PHQ-9' or 'GAD-7'
  - `responses` (jsonb) - Array of question responses
  - `score` (integer) - Calculated score
  - `severity_level` (text) - 'minimal', 'mild', 'moderate', 'severe'
  - `recommendations` (text) - Generated recommendations
  - `created_at` (timestamptz)

  ### 3. mood_entries
  Daily mood and stress tracking
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `mood_level` (integer) - 1-5 scale
  - `stress_level` (integer) - 1-5 scale
  - `emotions` (text[]) - Array of emotion tags
  - `journal_entry` (text) - Optional journal text
  - `activities` (text[]) - Activities done that day
  - `entry_date` (date) - Date of entry
  - `created_at` (timestamptz)

  ### 4. resources
  Educational content (articles, videos, podcasts)
  - `id` (uuid, primary key)
  - `title` (text)
  - `content_type` (text) - 'article', 'video', 'podcast', 'tip'
  - `category` (text) - 'anxiety', 'depression', 'stress', 'mindfulness', etc
  - `description` (text)
  - `content_url` (text)
  - `thumbnail_url` (text)
  - `duration_minutes` (integer)
  - `tags` (text[])
  - `is_featured` (boolean)
  - `created_at` (timestamptz)

  ### 5. resource_bookmarks
  User saved resources
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `resource_id` (uuid, references resources)
  - `created_at` (timestamptz)

  ### 6. counselors
  Verified mental health professionals
  - `id` (uuid, primary key)
  - `name` (text)
  - `credentials` (text) - License/certification info
  - `specializations` (text[])
  - `bio` (text)
  - `avatar_url` (text)
  - `availability` (jsonb) - Schedule information
  - `rating` (numeric) - Average rating
  - `total_sessions` (integer)
  - `is_available` (boolean)
  - `contact_info` (jsonb) - Secure contact details
  - `created_at` (timestamptz)

  ### 7. counselor_sessions
  Scheduled sessions between users and counselors
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `counselor_id` (uuid, references counselors)
  - `session_date` (timestamptz)
  - `duration_minutes` (integer)
  - `status` (text) - 'scheduled', 'completed', 'cancelled'
  - `session_type` (text) - 'chat', 'call', 'video'
  - `notes` (text) - Private session notes
  - `created_at` (timestamptz)

  ### 8. counselor_reviews
  User feedback for counselors
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `counselor_id` (uuid, references counselors)
  - `session_id` (uuid, references counselor_sessions)
  - `rating` (integer) - 1-5 stars
  - `review_text` (text)
  - `created_at` (timestamptz)

  ### 9. community_topics
  Discussion forum topics
  - `id` (uuid, primary key)
  - `name` (text)
  - `description` (text)
  - `icon` (text)
  - `color` (text)
  - `post_count` (integer)
  - `is_active` (boolean)
  - `created_at` (timestamptz)

  ### 10. community_posts
  User posts in community forums
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `topic_id` (uuid, references community_topics)
  - `title` (text)
  - `content` (text)
  - `is_anonymous` (boolean)
  - `like_count` (integer)
  - `comment_count` (integer)
  - `is_flagged` (boolean) - For moderation
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 11. community_comments
  Comments on community posts
  - `id` (uuid, primary key)
  - `post_id` (uuid, references community_posts)
  - `user_id` (uuid, references auth.users)
  - `content` (text)
  - `is_anonymous` (boolean)
  - `like_count` (integer)
  - `is_flagged` (boolean)
  - `created_at` (timestamptz)

  ### 12. community_likes
  User likes on posts and comments
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `post_id` (uuid, nullable, references community_posts)
  - `comment_id` (uuid, nullable, references community_comments)
  - `created_at` (timestamptz)

  ### 13. chat_conversations
  Private conversations (user-counselor or peer support)
  - `id` (uuid, primary key)
  - `conversation_type` (text) - 'counselor', 'peer', 'emergency'
  - `participant_ids` (uuid[]) - Array of user IDs
  - `is_anonymous` (boolean)
  - `last_message_at` (timestamptz)
  - `created_at` (timestamptz)

  ### 14. chat_messages
  Individual messages in conversations
  - `id` (uuid, primary key)
  - `conversation_id` (uuid, references chat_conversations)
  - `sender_id` (uuid, references auth.users)
  - `content` (text) - Encrypted content
  - `message_type` (text) - 'text', 'image', 'audio'
  - `is_read` (boolean)
  - `created_at` (timestamptz)

  ### 15. emergency_contacts
  User's trusted emergency contacts
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users)
  - `name` (text)
  - `phone` (text)
  - `relationship` (text)
  - `is_primary` (boolean)
  - `created_at` (timestamptz)

  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Users can only access their own data
  - Anonymous mode protects user identity
  - Counselor data is publicly readable, admin-only writable
  - Community posts follow privacy rules (anonymous vs identified)

  ## Indexes
  - Performance indexes on frequently queried columns
  - Foreign key indexes for joins
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  is_anonymous boolean DEFAULT false,
  avatar_url text,
  preferences jsonb DEFAULT '{"notifications": true, "dark_mode": true}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- 2. Assessments table
CREATE TABLE IF NOT EXISTS assessments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  assessment_type text NOT NULL CHECK (assessment_type IN ('PHQ-9', 'GAD-7')),
  responses jsonb NOT NULL,
  score integer NOT NULL,
  severity_level text NOT NULL CHECK (severity_level IN ('minimal', 'mild', 'moderate', 'moderately-severe', 'severe')),
  recommendations text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own assessments"
  ON assessments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own assessments"
  ON assessments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_assessments_user_id ON assessments(user_id);
CREATE INDEX idx_assessments_created_at ON assessments(created_at DESC);

-- 3. Mood entries table
CREATE TABLE IF NOT EXISTS mood_entries (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  mood_level integer NOT NULL CHECK (mood_level BETWEEN 1 AND 5),
  stress_level integer CHECK (stress_level BETWEEN 1 AND 5),
  emotions text[] DEFAULT ARRAY[]::text[],
  journal_entry text,
  activities text[] DEFAULT ARRAY[]::text[],
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE mood_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own mood entries"
  ON mood_entries FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own mood entries"
  ON mood_entries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own mood entries"
  ON mood_entries FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_mood_entries_user_date ON mood_entries(user_id, entry_date DESC);

-- 4. Resources table
CREATE TABLE IF NOT EXISTS resources (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  title text NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('article', 'video', 'podcast', 'tip')),
  category text NOT NULL,
  description text,
  content_url text,
  thumbnail_url text,
  duration_minutes integer,
  tags text[] DEFAULT ARRAY[]::text[],
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE resources ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Resources are publicly readable"
  ON resources FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX idx_resources_category ON resources(category);
CREATE INDEX idx_resources_content_type ON resources(content_type);
CREATE INDEX idx_resources_featured ON resources(is_featured) WHERE is_featured = true;

-- 5. Resource bookmarks table
CREATE TABLE IF NOT EXISTS resource_bookmarks (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  resource_id uuid REFERENCES resources(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, resource_id)
);

ALTER TABLE resource_bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookmarks"
  ON resource_bookmarks FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own bookmarks"
  ON resource_bookmarks FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own bookmarks"
  ON resource_bookmarks FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_resource_bookmarks_user ON resource_bookmarks(user_id);

-- 6. Counselors table
CREATE TABLE IF NOT EXISTS counselors (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  credentials text NOT NULL,
  specializations text[] DEFAULT ARRAY[]::text[],
  bio text,
  avatar_url text,
  availability jsonb DEFAULT '{}'::jsonb,
  rating numeric(3,2) DEFAULT 0.00,
  total_sessions integer DEFAULT 0,
  is_available boolean DEFAULT true,
  contact_info jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE counselors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Counselors are publicly readable"
  ON counselors FOR SELECT
  TO authenticated
  USING (true);

CREATE INDEX idx_counselors_available ON counselors(is_available) WHERE is_available = true;

-- 7. Counselor sessions table
CREATE TABLE IF NOT EXISTS counselor_sessions (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  counselor_id uuid REFERENCES counselors(id) ON DELETE CASCADE NOT NULL,
  session_date timestamptz NOT NULL,
  duration_minutes integer DEFAULT 60,
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  session_type text DEFAULT 'chat' CHECK (session_type IN ('chat', 'call', 'video')),
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE counselor_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sessions"
  ON counselor_sessions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own sessions"
  ON counselor_sessions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own sessions"
  ON counselor_sessions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_sessions_user ON counselor_sessions(user_id);
CREATE INDEX idx_sessions_counselor ON counselor_sessions(counselor_id);
CREATE INDEX idx_sessions_date ON counselor_sessions(session_date DESC);

-- 8. Counselor reviews table
CREATE TABLE IF NOT EXISTS counselor_reviews (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  counselor_id uuid REFERENCES counselors(id) ON DELETE CASCADE NOT NULL,
  session_id uuid REFERENCES counselor_sessions(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, session_id)
);

ALTER TABLE counselor_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all reviews"
  ON counselor_reviews FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create own reviews"
  ON counselor_reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX idx_reviews_counselor ON counselor_reviews(counselor_id);

-- 9. Community topics table
CREATE TABLE IF NOT EXISTS community_topics (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  description text,
  icon text,
  color text DEFAULT '#00796B',
  post_count integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE community_topics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Topics are publicly readable"
  ON community_topics FOR SELECT
  TO authenticated
  USING (is_active = true);

-- 10. Community posts table
CREATE TABLE IF NOT EXISTS community_posts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  topic_id uuid REFERENCES community_topics(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  is_anonymous boolean DEFAULT true,
  like_count integer DEFAULT 0,
  comment_count integer DEFAULT 0,
  is_flagged boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all posts"
  ON community_posts FOR SELECT
  TO authenticated
  USING (is_flagged = false);

CREATE POLICY "Users can create posts"
  ON community_posts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own posts"
  ON community_posts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own posts"
  ON community_posts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_posts_topic ON community_posts(topic_id);
CREATE INDEX idx_posts_created ON community_posts(created_at DESC);

-- 11. Community comments table
CREATE TABLE IF NOT EXISTS community_comments (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  post_id uuid REFERENCES community_posts(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  is_anonymous boolean DEFAULT true,
  like_count integer DEFAULT 0,
  is_flagged boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE community_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all comments"
  ON community_comments FOR SELECT
  TO authenticated
  USING (is_flagged = false);

CREATE POLICY "Users can create comments"
  ON community_comments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own comments"
  ON community_comments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own comments"
  ON community_comments FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_comments_post ON community_comments(post_id);
CREATE INDEX idx_comments_created ON community_comments(created_at);

-- 12. Community likes table
CREATE TABLE IF NOT EXISTS community_likes (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  post_id uuid REFERENCES community_posts(id) ON DELETE CASCADE,
  comment_id uuid REFERENCES community_comments(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  CHECK (
    (post_id IS NOT NULL AND comment_id IS NULL) OR
    (post_id IS NULL AND comment_id IS NOT NULL)
  ),
  UNIQUE(user_id, post_id),
  UNIQUE(user_id, comment_id)
);

ALTER TABLE community_likes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all likes"
  ON community_likes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create own likes"
  ON community_likes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own likes"
  ON community_likes FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_likes_post ON community_likes(post_id);
CREATE INDEX idx_likes_comment ON community_likes(comment_id);

-- 13. Chat conversations table
CREATE TABLE IF NOT EXISTS chat_conversations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_type text NOT NULL CHECK (conversation_type IN ('counselor', 'peer', 'emergency')),
  participant_ids uuid[] NOT NULL,
  is_anonymous boolean DEFAULT false,
  last_message_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own conversations"
  ON chat_conversations FOR SELECT
  TO authenticated
  USING (auth.uid() = ANY(participant_ids));

CREATE POLICY "Users can create conversations"
  ON chat_conversations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = ANY(participant_ids));

CREATE INDEX idx_conversations_participants ON chat_conversations USING GIN(participant_ids);

-- 14. Chat messages table
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id uuid REFERENCES chat_conversations(id) ON DELETE CASCADE NOT NULL,
  sender_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content text NOT NULL,
  message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'audio')),
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view messages in their conversations"
  ON chat_messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM chat_conversations
      WHERE chat_conversations.id = conversation_id
      AND auth.uid() = ANY(chat_conversations.participant_ids)
    )
  );

CREATE POLICY "Users can create messages in their conversations"
  ON chat_messages FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM chat_conversations
      WHERE chat_conversations.id = conversation_id
      AND auth.uid() = ANY(chat_conversations.participant_ids)
    )
  );

CREATE INDEX idx_messages_conversation ON chat_messages(conversation_id, created_at);

-- 15. Emergency contacts table
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  relationship text,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own emergency contacts"
  ON emergency_contacts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own emergency contacts"
  ON emergency_contacts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own emergency contacts"
  ON emergency_contacts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own emergency contacts"
  ON emergency_contacts FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_emergency_contacts_user ON emergency_contacts(user_id);

-- Function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, is_anonymous)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'display_name', 'Anonymous User'),
    COALESCE((new.raw_user_meta_data->>'is_anonymous')::boolean, false)
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for profiles updated_at
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger for community_posts updated_at
DROP TRIGGER IF EXISTS update_posts_updated_at ON community_posts;
CREATE TRIGGER update_posts_updated_at
  BEFORE UPDATE ON community_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();