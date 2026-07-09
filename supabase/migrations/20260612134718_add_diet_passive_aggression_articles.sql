INSERT INTO resources (
  title, content_type, category, description,
  thumbnail_url, html_content_key, is_featured, duration_minutes, tags
)
VALUES
(
  'How Diet Can Save Your Mental Health',
  'article',
  'wellness',
  'Discover the powerful gut-brain connection and learn which foods nourish your mind, which ones harm it, and practical steps to eat your way to better mental wellbeing.',
  'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=800',
  'diet-mental-health',
  true,
  7,
  ARRAY['nutrition', 'diet', 'mental health', 'gut health', 'wellness']
),
(
  'Keys to Eliminating Passive-Aggressiveness',
  'article',
  'relationships',
  'Understand why passive-aggression forms, recognise the subtle signs in yourself, and learn practical keys to replacing indirect expression with assertive, healthy communication.',
  'https://images.pexels.com/photos/3807571/pexels-photo-3807571.jpeg?auto=compress&cs=tinysrgb&w=800',
  'eliminating-passive-aggressiveness',
  false,
  6,
  ARRAY['communication', 'relationships', 'assertiveness', 'self-awareness', 'behaviour']
)
ON CONFLICT DO NOTHING;
