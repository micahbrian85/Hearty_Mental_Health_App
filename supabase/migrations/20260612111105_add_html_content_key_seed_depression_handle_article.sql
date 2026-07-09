ALTER TABLE resources ADD COLUMN IF NOT EXISTS html_content_key text;

INSERT INTO resources (
  title, content_type, category, description,
  thumbnail_url, html_content_key, is_featured, duration_minutes, tags
)
VALUES (
  'Depression & How To Handle It',
  'article',
  'depression',
  'A compassionate guide on recognizing depression, breaking the silence, and taking practical day-to-day steps toward healing.',
  'https://images.pexels.com/photos/3808016/pexels-photo-3808016.jpeg?auto=compress&cs=tinysrgb&w=800',
  'depression-how-to-handle',
  true,
  8,
  ARRAY['depression', 'mental health', 'self-care', 'healing', 'support']
)
ON CONFLICT DO NOTHING;
