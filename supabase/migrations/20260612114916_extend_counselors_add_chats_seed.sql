-- Add missing display columns to existing counselors table
ALTER TABLE counselors
  ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT 'Dr.',
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'Therapist',
  ADD COLUMN IF NOT EXISTS review_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS experience_years INT NOT NULL DEFAULT 1;

-- Chat conversations
CREATE TABLE counselor_chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  counselor_id UUID NOT NULL REFERENCES counselors(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, counselor_id)
);

ALTER TABLE counselor_chats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_chats" ON counselor_chats FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "insert_own_chats" ON counselor_chats FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "update_own_chats" ON counselor_chats FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "delete_own_chats" ON counselor_chats FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Chat messages
CREATE TABLE counselor_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES counselor_chats(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('user', 'counselor')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE counselor_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own_messages" ON counselor_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM counselor_chats WHERE counselor_chats.id = counselor_messages.chat_id AND counselor_chats.user_id = auth.uid()));
CREATE POLICY "insert_own_messages" ON counselor_messages FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM counselor_chats WHERE counselor_chats.id = counselor_messages.chat_id AND counselor_chats.user_id = auth.uid()));
CREATE POLICY "update_own_messages" ON counselor_messages FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM counselor_chats WHERE counselor_chats.id = counselor_messages.chat_id AND counselor_chats.user_id = auth.uid()));
CREATE POLICY "delete_own_messages" ON counselor_messages FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM counselor_chats WHERE counselor_chats.id = counselor_messages.chat_id AND counselor_chats.user_id = auth.uid()));

-- Seed counselors
INSERT INTO counselors (name, title, role, credentials, specializations, bio, avatar_url, rating, review_count, total_sessions, experience_years, is_available) VALUES
(
  'Amara Osei',
  'Dr.',
  'Therapist',
  'PhD Clinical Psychology',
  ARRAY['Depression', 'Anxiety', 'Trauma'],
  'Dr. Amara Osei is a licensed clinical psychologist with over 12 years of experience helping individuals navigate depression, anxiety, and trauma recovery. She uses an integrative approach combining CBT and mindfulness.',
  'https://images.pexels.com/photos/5327585/pexels-photo-5327585.jpeg?auto=compress&cs=tinysrgb&w=400',
  4.8, 124, 340, 12, true
),
(
  'Kwame Mensah',
  'Dr.',
  'Psychiatrist',
  'MBChB, MRCPsych',
  ARRAY['Mood Disorders', 'PTSD', 'Substance Use'],
  'Dr. Kwame Mensah specialises in mood disorders and PTSD. With 9 years of clinical experience, he takes a holistic approach blending medication management with talk therapy.',
  'https://images.pexels.com/photos/6129507/pexels-photo-6129507.jpeg?auto=compress&cs=tinysrgb&w=400',
  4.6, 98, 210, 9, true
),
(
  'Fatima Al-Rashid',
  'Dr.',
  'Counselor',
  'PhD Counselling Psychology',
  ARRAY['Stress', 'Relationships', 'Grief'],
  'Dr. Fatima Al-Rashid is a compassionate counselor with expertise in stress management, relationship challenges, and grief support. She creates a safe space for clients to explore their emotions.',
  'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=400',
  4.9, 211, 510, 15, true
),
(
  'James Kariuki',
  'Mr.',
  'Therapist',
  'MSc Cognitive Behavioural Therapy',
  ARRAY['Adolescents', 'Anxiety', 'Self-Esteem'],
  'James Kariuki is a cognitive behavioural therapist specialising in adolescent mental health, anxiety disorders, and self-esteem building. He brings an energetic, solution-focused approach.',
  'https://images.pexels.com/photos/6551080/pexels-photo-6551080.jpeg?auto=compress&cs=tinysrgb&w=400',
  4.4, 67, 145, 6, true
),
(
  'Nkechi Adeyemi',
  'Dr.',
  'Psychologist',
  'DPsych Clinical Psychology',
  ARRAY['Eating Disorders', 'Body Image', 'Women''s Health'],
  'Dr. Nkechi Adeyemi is a clinical psychologist focused on eating disorders, body image, and women''s mental health. She uses evidence-based techniques to support lasting recovery.',
  'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=400',
  4.7, 89, 190, 10, false
),
(
  'Samuel Ofori',
  'Dr.',
  'Psychiatrist',
  'MBChB, MSc Psychiatry',
  ARRAY['Psychosis', 'Bipolar Disorder', 'Medication'],
  'Dr. Samuel Ofori is a consultant psychiatrist with 14 years of experience in psychosis and bipolar disorder. He takes a person-centred approach to diagnosis and medication management.',
  'https://images.pexels.com/photos/6129500/pexels-photo-6129500.jpeg?auto=compress&cs=tinysrgb&w=400',
  4.5, 143, 380, 14, true
);
