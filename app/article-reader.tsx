import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Bookmark } from 'lucide-react-native';
import { colors, spacing, shadows, typography, borderRadius } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

type TextNode = { text: string; bold?: boolean; italic?: boolean };
type Paragraph = { type: 'paragraph'; nodes: TextNode[] };
type Heading = { type: 'heading'; level: 2 | 3; text: string };
type BulletList = { type: 'bullet'; items: string[] };
type NumberedList = { type: 'numbered'; items: string[] };
type Divider = { type: 'divider' };
type Block = Paragraph | Heading | BulletList | NumberedList | Divider;

type ArticleContent = {
  heroImage: string;
  blocks: Block[];
};

const ARTICLES: Record<string, ArticleContent> = {
  'depression-how-to-handle': {
    heroImage:
      'https://images.pexels.com/photos/5700161/pexels-photo-5700161.jpeg?auto=compress&cs=tinysrgb&w=800',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'What Is Depression?',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Depression is more than just feeling sad or going through a rough patch. It is a serious mental health condition that requires understanding and medical care. Left untreated, depression can be devastating for those who have it and their families.',
          },
        ],
      },
      {
        type: 'paragraph',
        nodes: [
          { text: 'Fortunately, with early detection, diagnosis, and a treatment plan consisting of ', },
          { text: 'medication, psychotherapy,', bold: true },
          { text: ' and healthy lifestyle choices, many people can and do get better.' },
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Signs and Symptoms',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Depression affects people in different ways and can cause a wide variety of symptoms. They range from lasting feelings of unhappiness and hopelessness, to losing interest in the things you used to enjoy and feeling very tearful. Many people with depression also have symptoms of anxiety.',
          },
        ],
      },
      {
        type: 'bullet',
        items: [
          'Persistent sad, anxious, or "empty" mood',
          'Feelings of hopelessness or pessimism',
          'Irritability, frustration, or restlessness',
          'Feelings of guilt, worthlessness, or helplessness',
          'Loss of interest or pleasure in hobbies and activities',
          'Decreased energy, fatigue, or feeling slowed down',
          'Difficulty concentrating, remembering, or making decisions',
          'Difficulty sleeping, waking early, or oversleeping',
          'Appetite or weight changes',
          'Thoughts of death or suicide, or suicide attempts',
          'Aches or pains, headaches, cramps, or digestive problems without a clear physical cause',
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Types of Depression',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'There are different types of depression. The most common are:',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: 'Major Depressive Disorder (MDD)',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Also called major depression, this is characterised by a persistent feeling of sadness or a lack of interest in outside stimuli. You may have MDD if you have experienced at least five of the symptoms above for at least two weeks.',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: 'Persistent Depressive Disorder (Dysthymia)',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'A depressed mood that lasts for at least two years. A person diagnosed with persistent depressive disorder may have episodes of major depression along with periods of less severe symptoms.',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: 'Postpartum Depression',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Much more serious than the "baby blues" that many women experience after giving birth, postpartum depression is characterised by full-blown major depression during pregnancy or after delivery.',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: 'Seasonal Affective Disorder (SAD)',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'A type of depression that comes and goes in a seasonal pattern. SAD is sometimes known as "winter depression" because the symptoms are usually more apparent and more severe during the winter.',
          },
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Causes and Risk Factors',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Depression does not have a single cause. It can be triggered by a life crisis, physical illness, or something else — but it can also occur spontaneously. Scientists believe several factors can contribute:',
          },
        ],
      },
      {
        type: 'numbered',
        items: [
          'Trauma — when people experience trauma at an early age, it can cause long-term changes in how their brains respond to fear and stress.',
          'Genetics — mood disorders tend to run in families.',
          'Life circumstances — marital status, relationship changes, financial standing, and where a person lives influence whether a person develops depression.',
          'Brain chemistry — neurotransmitters are naturally occurring brain chemicals that carry signals to other parts of the brain and body.',
          'Medical conditions — certain physical illnesses can put you at greater risk.',
          'Drug and alcohol misuse — people who misuse alcohol and drugs are more likely to develop depression.',
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'How To Handle Depression',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'The most important step is to seek help. Depression is treatable. Here are practical strategies that can support your recovery:',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: '1. Seek Professional Help',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Talk to your doctor or a mental health professional. Effective treatments include cognitive behavioural therapy (CBT), antidepressant medications, or a combination of both. Do not wait — the sooner you seek help, the sooner you can start feeling better.',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: '2. Stay Connected',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'When you are depressed, the tendency is to withdraw and isolate. Reach out to people you trust. Even if you do not feel like talking, just being around others can help lift your mood.',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: '3. Exercise Regularly',
      },
      {
        type: 'paragraph',
        nodes: [
          { text: 'Exercise is a ', },
          { text: 'powerful depression fighter', bold: true },
          { text: '. Regular exercise promotes all kinds of changes in the brain, including neural growth, reduced inflammation, and new activity patterns that promote feelings of calm and well-being. Even a 30-minute walk a few times a week can make a difference.' },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: '4. Eat a Healthy Diet',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'What you eat has a direct impact on the way you feel. Reduce your intake of foods that can adversely affect your brain and mood — caffeine, alcohol, trans fats, and foods with high levels of chemical preservatives or hormones. Increase your intake of mood-enhancing nutrients.',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: '5. Prioritise Sleep',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Sleep and mood are closely connected. Sleep deprivation exacerbates irritability, moodiness, sadness, and fatigue. Make sure you are getting seven to nine hours of quality sleep per night.',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: '6. Challenge Negative Thinking',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Depression puts a negative spin on everything, including the way you see yourself, the situations you encounter, and your expectations for the future. When these types of thoughts overwhelm you, it is important to remember that this is a symptom of your depression and these irrational, pessimistic attitudes are not realistic.',
          },
        ],
      },
      {
        type: 'heading',
        level: 3,
        text: '7. Do Things You Enjoy',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'While you cannot force yourself to have fun or experience pleasure, you can push yourself to do things, even when you do not feel like it. You might be surprised at how much better you feel once you are out in the world. Even if your depression does not lift immediately, you will gradually feel more upbeat and energetic as you make time for fun activities.',
          },
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'When To Get Emergency Help',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'If you think you may hurt yourself or attempt suicide, call your local emergency services immediately, or go to the nearest emergency room.',
          },
        ],
      },
      {
        type: 'paragraph',
        nodes: [
          { text: 'Also consider these options if you are having suicidal thoughts:', },
        ],
      },
      {
        type: 'bullet',
        items: [
          'Call your doctor or mental health professional.',
          'Contact a suicide hotline — in the US, call or text 988 to reach the 988 Suicide and Crisis Lifeline.',
          'Reach out to a close friend or loved one.',
          'Contact a minister, spiritual leader, or someone else in your faith community.',
        ],
      },
      { type: 'divider' },
      {
        type: 'paragraph',
        nodes: [
          { text: 'Remember: ', bold: true },
          {
            text: 'Depression is not a sign of weakness and you should not try to tough it out on your own. With the right treatment and support, most people with depression can recover fully.',
          },
        ],
      },
    ],
  },
  'diet-mental-health': {
    heroImage:
      'https://images.pexels.com/photos/8844894/pexels-photo-8844894.jpeg?auto=compress&cs=tinysrgb&w=800',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'The Gut-Brain Connection',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Your gut and your brain are in constant communication via the gut-brain axis — a complex network of nerves, hormones, and biochemical signals. Approximately ',
          },
          { text: '90% of serotonin', bold: true },
          {
            text: ', the neurotransmitter most associated with mood regulation, is produced in the gut. This means that what you eat has a direct influence on how you feel.',
          },
        ],
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Emerging research in nutritional psychiatry is revealing that a poor diet is one of the most preventable risk factors for depression, anxiety, and cognitive decline. The food on your plate is literally fuel for your brain.',
          },
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Foods That Support Mental Wellbeing',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'A brain-healthy diet is built around whole, minimally processed foods rich in nutrients that support neurotransmitter production and reduce inflammation.',
          },
        ],
      },
      {
        type: 'bullet',
        items: [
          'Fatty fish (salmon, sardines) — rich in omega-3s that reduce brain inflammation',
          'Leafy greens (spinach, kale) — packed with folate, which supports serotonin synthesis',
          'Fermented foods (yoghurt, kefir, kimchi) — promote a healthy gut microbiome',
          'Berries and dark chocolate — high in antioxidants that protect brain cells',
          'Nuts and seeds — provide magnesium, zinc, and healthy fats',
          'Whole grains — stabilise blood sugar and support steady energy and mood',
          'Eggs — an excellent source of choline, essential for mood and memory',
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Foods That Harm Mental Health',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Just as some foods nourish the brain, others actively work against it. Ultra-processed foods, refined sugars, and excessive alcohol have been consistently linked to higher rates of depression and anxiety.',
          },
        ],
      },
      {
        type: 'bullet',
        items: [
          'Refined sugar — causes blood sugar spikes and crashes that destabilise mood',
          'Ultra-processed foods — promote systemic inflammation linked to depression',
          'Trans fats (found in some fast foods) — associated with increased depression risk',
          'Excessive caffeine — can worsen anxiety and disrupt sleep quality',
          'Alcohol — a depressant that disrupts neurotransmitter balance over time',
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Practical Steps to Eat for Your Mind',
      },
      {
        type: 'numbered',
        items: [
          'Start with one meal: swap a processed snack for a handful of mixed nuts or fresh fruit',
          'Build a colourful plate: aim for at least 5 different vegetables or fruits each day',
          'Prioritise breakfast: a protein-rich morning meal stabilises blood sugar and improves focus',
          'Stay hydrated: even mild dehydration impairs concentration and amplifies anxiety',
          'Eat regularly: skipping meals leads to blood sugar crashes that can mimic anxiety symptoms',
          'Limit alcohol to occasional, moderate amounts and never as a coping mechanism',
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'A Note on Professional Support',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Dietary change is a powerful complement to mental health treatment, not a replacement. If you are struggling with persistent low mood, anxiety, or other symptoms, please speak with a healthcare professional. A nutritionist or dietitian can also help tailor a plan that works for your specific needs.',
          },
        ],
      },
    ],
  },
  'eliminating-passive-aggressiveness': {
    heroImage:
      'https://images.pexels.com/photos/5699474/pexels-photo-5699474.jpeg?auto=compress&cs=tinysrgb&w=800',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'What Is Passive-Aggression?',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Passive-aggression is a pattern of indirectly expressing negative feelings instead of openly addressing them. Rather than saying "I am angry," a passive-aggressive person might give the silent treatment, make sarcastic remarks, procrastinate deliberately, or agree to something they have no intention of doing.',
          },
        ],
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'It is often rooted in ',
          },
          { text: 'fear of conflict, low self-worth, or past environments', bold: true },
          {
            text: ' where direct expression of emotions was unsafe or discouraged. While it may feel protective in the short term, it consistently damages relationships and fuels internal resentment.',
          },
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Common Signs to Recognise',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Before you can change a behaviour, you need to recognise it. Passive-aggressiveness can be subtle, but these patterns are tell-tale signs:',
          },
        ],
      },
      {
        type: 'bullet',
        items: [
          'Saying "fine" or "whatever" when clearly not fine',
          'Agreeing to tasks then deliberately doing them poorly or late',
          'Silent treatment or emotional withdrawal as punishment',
          'Sarcasm disguised as humour when genuinely hurt',
          'Making indirect digs or backhanded compliments',
          'Forgetting commitments that were emotionally inconvenient',
          'Playing the victim to avoid taking responsibility',
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Why People Become Passive-Aggressive',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Understanding the roots of passive-aggression builds compassion — for yourself and others. Common underlying causes include:',
          },
        ],
      },
      {
        type: 'bullet',
        items: [
          'Growing up in a household where conflict or anger was forbidden',
          'Past experiences of being punished for asserting feelings',
          'Low emotional literacy — not having words for what you feel',
          'Fear of rejection or abandonment if direct needs are expressed',
          'Chronic stress that depletes the bandwidth for open communication',
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Keys to Eliminating the Pattern',
      },
      {
        type: 'numbered',
        items: [
          'Name what you feel in the moment: pause and identify the emotion before responding',
          'Use "I" statements: say "I feel frustrated when..." instead of withdrawing or hinting',
          'Give yourself permission to be direct: your needs and feelings are valid and deserve voice',
          'Challenge the belief that conflict always ends badly — most conflicts, handled well, strengthen relationships',
          'Notice your triggers: certain people or situations consistently pull you into indirect expression',
          'Practise assertiveness in low-stakes situations first to build the skill gradually',
          'Seek therapy or counselling if the pattern runs deep — CBT and DBT are particularly effective',
        ],
      },
      { type: 'divider' },
      {
        type: 'heading',
        level: 2,
        text: 'Building Healthier Communication',
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Assertive communication is the antidote to passive-aggression. It means expressing your thoughts, feelings, and needs clearly and respectfully — without hostility, but without hiding either. It is a learnable skill that transforms relationships and significantly reduces internal tension and anxiety.',
          },
        ],
      },
      {
        type: 'paragraph',
        nodes: [
          {
            text: 'Progress is rarely linear. You will slip back into old habits — that is normal. What matters is the awareness to catch yourself and the commitment to choose a different response next time. Each direct, honest exchange you have is a step toward a healthier way of relating to yourself and the world.',
          },
        ],
      },
    ],
  },
};

function renderTextNodes(nodes: TextNode[]) {
  return nodes.map((node, i) => (
    <Text
      key={i}
      style={[
        node.bold && styles.bold,
        node.italic && styles.italic,
      ]}
    >
      {node.text}
    </Text>
  ));
}

function renderBlock(block: Block, index: number) {
  switch (block.type) {
    case 'heading':
      return (
        <Text
          key={index}
          style={block.level === 2 ? styles.h2 : styles.h3}
        >
          {block.text}
        </Text>
      );
    case 'paragraph':
      return (
        <Text key={index} style={styles.paragraph}>
          {renderTextNodes(block.nodes)}
        </Text>
      );
    case 'bullet':
      return (
        <View key={index} style={styles.listContainer}>
          {block.items.map((item, i) => (
            <View key={i} style={styles.listRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.listItem}>{item}</Text>
            </View>
          ))}
        </View>
      );
    case 'numbered':
      return (
        <View key={index} style={styles.listContainer}>
          {block.items.map((item, i) => (
            <View key={i} style={styles.listRow}>
              <Text style={styles.bullet}>{i + 1}.</Text>
              <Text style={styles.listItem}>{item}</Text>
            </View>
          ))}
        </View>
      );
    case 'divider':
      return <View key={index} style={styles.divider} />;
    default:
      return null;
  }
}

export default function ArticleReaderScreen() {
  const { resourceId, title, articleKey, category, duration } = useLocalSearchParams<{
    resourceId: string;
    title: string;
    articleKey: string;
    category: string;
    duration: string;
  }>();
  const { user } = useAuth();

  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkId, setBookmarkId] = useState<string | null>(null);

  const article = articleKey ? ARTICLES[articleKey] ?? null : null;

  useEffect(() => {
    if (!user || !resourceId) return;
    supabase
      .from('resource_bookmarks')
      .select('id')
      .eq('user_id', user.id)
      .eq('resource_id', resourceId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setIsBookmarked(true);
          setBookmarkId(data.id);
        }
      });
  }, [user, resourceId]);

  const toggleBookmark = useCallback(async () => {
    if (!user || !resourceId) return;
    if (isBookmarked) {
      if (bookmarkId) {
        await supabase.from('resource_bookmarks').delete().eq('id', bookmarkId);
        setBookmarkId(null);
      }
      setIsBookmarked(false);
    } else {
      const { data } = await supabase
        .from('resource_bookmarks')
        .insert({ user_id: user.id, resource_id: resourceId })
        .select('id')
        .single();
      if (data) setBookmarkId(data.id);
      setIsBookmarked(true);
    }
  }, [user, resourceId, isBookmarked, bookmarkId]);

  if (!article) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Article not available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft color={colors.text} size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{title ?? 'Article'}</Text>
        <TouchableOpacity style={styles.bmBtn} onPress={toggleBookmark}>
          <Bookmark
            color={isBookmarked ? colors.primary : colors.textSecondary}
            size={20}
            fill={isBookmarked ? colors.primary : 'none'}
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <Image
          source={{ uri: article.heroImage }}
          style={styles.hero}
          resizeMode="cover"
        />
        <View style={styles.metaRow}>
          {category ? <Text style={styles.category}>{category}</Text> : null}
          {duration ? <Text style={styles.duration}>{duration} min read</Text> : null}
        </View>
        <Text style={styles.articleTitle}>{title}</Text>
        <View style={styles.body}>
          {article.blocks.map((block, i) => renderBlock(block, i))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    ...shadows.sm,
  },
  backBtn: { padding: 4, marginRight: spacing.sm },
  headerTitle: {
    flex: 1,
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  bmBtn: { padding: 4 },
  scroll: { flex: 1 },
  scrollContent: { paddingBottom: spacing.xxl * 2 },
  hero: { width: '100%', height: 240 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
  },
  category: {
    fontSize: typography.fontSize.xs,
    color: colors.primary,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  duration: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
  },
  articleTitle: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    color: colors.text,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    lineHeight: typography.fontSize.xxl * 1.3,
  },
  body: { paddingHorizontal: spacing.lg },
  h2: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    lineHeight: typography.fontSize.xl * 1.3,
  },
  h3: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    lineHeight: typography.fontSize.lg * 1.3,
  },
  paragraph: {
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.md * 1.65,
    marginBottom: spacing.md,
  },
  bold: { fontWeight: '700', color: colors.text },
  italic: { fontStyle: 'italic' },
  listContainer: { marginBottom: spacing.md },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  bullet: {
    fontSize: typography.fontSize.md,
    color: colors.primary,
    fontWeight: '700',
    lineHeight: typography.fontSize.md * 1.65,
    minWidth: 20,
  },
  listItem: {
    flex: 1,
    fontSize: typography.fontSize.md,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.md * 1.65,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: colors.textSecondary, fontSize: typography.fontSize.md },
});
