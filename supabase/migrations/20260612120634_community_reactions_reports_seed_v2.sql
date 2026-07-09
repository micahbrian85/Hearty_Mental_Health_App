-- Add dislike_count to community_posts
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS dislike_count INT NOT NULL DEFAULT 0;

-- Add reaction_type to community_likes
ALTER TABLE community_likes ADD COLUMN IF NOT EXISTS reaction_type TEXT NOT NULL DEFAULT 'like' CHECK (reaction_type IN ('like', 'dislike'));

-- Post reports table
CREATE TABLE IF NOT EXISTS community_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id UUID REFERENCES community_posts(id) ON DELETE CASCADE,
  comment_id UUID REFERENCES community_comments(id) ON DELETE CASCADE,
  reason TEXT NOT NULL DEFAULT 'inappropriate',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE community_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_reports" ON community_reports FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_reports" ON community_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_reports" ON community_reports FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_reports" ON community_reports FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Allow user_id to be nullable for seeded/anonymous posts
ALTER TABLE community_posts ALTER COLUMN user_id DROP NOT NULL;

-- Seed community topics if empty
INSERT INTO community_topics (name, description, icon, color, is_active)
SELECT * FROM (VALUES
  ('Anxiety', 'Managing anxiety and worry', '😰', '#F4B400', true),
  ('Depression', 'Support for depression', '💙', '#1E88E5', true),
  ('Stress', 'Coping with daily stress', '😤', '#E53935', true),
  ('Mindfulness', 'Mindfulness and meditation', '🧘', '#43A047', true),
  ('Self-Care', 'Tips for self-care routines', '❤️', '#E91E63', true),
  ('Recovery', 'Stories of hope and recovery', '🌱', '#00796B', true)
) AS v(name, description, icon, color, is_active)
WHERE NOT EXISTS (SELECT 1 FROM community_topics LIMIT 1);

-- Seed sample posts
INSERT INTO community_posts (topic_id, title, content, is_anonymous, like_count, dislike_count, comment_count)
SELECT
  t.id,
  p.title,
  p.content,
  p.is_anon,
  p.likes,
  p.dislikes,
  p.comments
FROM (VALUES
  ('Anxiety', 'How I finally managed my panic attacks', 'For years I struggled with panic attacks that came out of nowhere. The thing that helped me most was learning to recognise the physical signs early — the slight tightness in my chest, the change in my breathing. I started doing box breathing the moment I noticed those signs and it genuinely changed my life. Has anyone else found early recognition helpful?', true, 47, 2, 12),
  ('Depression', 'Small wins matter more than you think', 'I used to dismiss the small things — getting out of bed, making tea, replying to one message. But when you''re in the depths of depression those ARE the wins. My therapist taught me to celebrate them. Three months later I can look back and see just how far those small steps carried me. Keep going.', false, 93, 1, 28),
  ('Mindfulness', '5 minutes of silence changed my mornings', 'I''m not a meditator by nature — my mind races constantly. But I committed to just 5 minutes every morning where I sit quietly with my coffee before picking up my phone. No apps, no guided sessions, just quiet. After two weeks the difference in my anxiety levels was noticeable. Anyone else do something similar?', true, 61, 3, 19),
  ('Stress', 'Work stress is destroying my sleep — help?', 'I keep waking up at 3am running through work problems in my head. I''ve tried everything from cutting caffeine to white noise. Nothing sticks. Would really appreciate hearing what has worked for others. I''m at my wit''s end honestly.', true, 38, 0, 34),
  ('Self-Care', 'Why I stopped apologising for resting', 'Hustle culture made me feel guilty for taking breaks. I used to power through exhaustion as if that was something to be proud of. This year I decided rest is productive. Proper sleep, afternoon walks, doing nothing sometimes. My output at work has actually improved. Turns out humans need recovery time — who knew.', false, 115, 4, 41),
  ('Recovery', 'One year sober — what I learned', 'Today marks 365 days without alcohol. I won''t pretend it was easy or linear. There were really dark weeks. But I also discovered who I am without the numbing. I want anyone in early recovery to know: the discomfort is temporary and what''s on the other side is worth it. DMs open if anyone needs to talk.', false, 204, 0, 67),
  ('Anxiety', 'Social anxiety at work — any tips for meetings?', 'I can do my job well one-on-one or alone but the moment I''m in a group meeting my mind goes blank. I prepare extensively but the anxiety hijacks everything. Any strategies that actually work for social anxiety in professional settings?', true, 29, 1, 22),
  ('Depression', 'Talking to loved ones about my depression', 'Coming out about my depression to my family was harder than I expected. They didn''t understand and some responses were hurtful even though they meant well. If you''ve navigated this, how did you help the people close to you understand what you were going through?', false, 77, 2, 31)
) AS p(topic_name, title, content, is_anon, likes, dislikes, comments)
JOIN community_topics t ON t.name = p.topic_name
WHERE NOT EXISTS (SELECT 1 FROM community_posts LIMIT 1);
