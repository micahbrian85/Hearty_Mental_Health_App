import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/Button';
import { useTheme } from '@/contexts/ThemeContext';
import { spacing, typography, borderRadius, shadows } from '@/constants/theme';
import { CircleCheck as CheckCircle2, ArrowLeft } from 'lucide-react-native';

const PHQ9_QUESTIONS = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble falling or staying asleep, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself or that you are a failure',
  'Trouble concentrating on things',
  'Moving or speaking slowly or being fidgety',
  'Thoughts that you would be better off dead',
];

const GAD7_QUESTIONS = [
  'Feeling nervous, anxious, or on edge',
  'Not being able to stop or control worrying',
  'Worrying too much about different things',
  'Trouble relaxing',
  'Being so restless that it is hard to sit still',
  'Becoming easily annoyed or irritable',
  'Feeling afraid, as if something awful might happen',
];

const ANSWER_OPTIONS = [
  { label: 'Not at all', value: 0 },
  { label: 'Several days', value: 1 },
  { label: 'More than half the days', value: 2 },
  { label: 'Nearly every day', value: 3 },
];

type AssessmentType = 'PHQ-9' | 'GAD-7' | null;

export default function AssessScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const [assessmentType, setAssessmentType] = useState<AssessmentType>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const questions = assessmentType === 'PHQ-9' ? PHQ9_QUESTIONS : GAD7_QUESTIONS;

  const handleAnswerSelect = (value: number) => {
    const newResponses = [...responses, value];
    setResponses(newResponses);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      submitAssessment(newResponses);
    }
  };

  const submitAssessment = async (finalResponses: number[]) => {
    setLoading(true);
    setError(null);
    const score = finalResponses.reduce((sum, val) => sum + val, 0);
    const severity = getSeverityLevel(score, assessmentType!);
    const recommendations = getRecommendations(severity, assessmentType!);

    if (user) {
      const { error } = await supabase.from('assessments').insert({
        user_id: user.id,
        assessment_type: assessmentType!,
        responses: finalResponses,
        score,
        severity_level: severity,
        recommendations,
      });

      if (error) {
        console.error('Assessment submission error:', error);
        setError(error.message);
        setLoading(false);
        return;
      }
    }

    setLoading(false);
    setResult({ score, severity, recommendations });
  };

  const getSeverityLevel = (score: number, type: AssessmentType): string => {
    if (type === 'PHQ-9') {
      if (score <= 4) return 'minimal';
      if (score <= 9) return 'mild';
      if (score <= 14) return 'moderate';
      if (score <= 19) return 'moderately-severe';
      return 'severe';
    } else {
      if (score <= 4) return 'minimal';
      if (score <= 9) return 'mild';
      if (score <= 14) return 'moderate';
      return 'severe';
    }
  };

  const getRecommendations = (severity: string, type: AssessmentType): string => {
    const condition = type === 'PHQ-9' ? 'depression' : 'anxiety';

    if (severity === 'minimal') {
      return `Your ${condition} symptoms appear minimal. Continue healthy habits and self-care practices.`;
    } else if (severity === 'mild') {
      return `You're experiencing mild ${condition} symptoms. Consider self-help resources and mood tracking.`;
    } else if (severity === 'moderate') {
      return `Moderate ${condition} symptoms detected. We recommend speaking with a mental health professional.`;
    } else {
      return `Your ${condition} symptoms are significant. Please reach out to a mental health professional soon.`;
    }
  };

  const resetAssessment = () => {
    setAssessmentType(null);
    setCurrentQuestion(0);
    setResponses([]);
    setResult(null);
    setError(null);
  };

  if (result) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <View style={styles.headerLeft}>
            {router.canGoBack() && (
              <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                <ArrowLeft color={colors.text} size={22} />
              </TouchableOpacity>
            )}
            <View>
              <Text style={[styles.title, { color: colors.text }]}>Self-Assessment</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Assessment complete</Text>
            </View>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.resultContainer}>
          <View style={styles.resultIcon}>
            <CheckCircle2 color={colors.success} size={64} />
          </View>
          <Text style={[styles.resultTitle, { color: colors.text }]}>Assessment Complete</Text>
          <View style={[styles.scoreCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>Your Score</Text>
            <Text style={[styles.scoreValue, { color: colors.primary }]}>{result.score}</Text>
            <Text style={[styles.severityLabel, { color: colors.text }]}>Severity: {result.severity}</Text>
          </View>
          <View style={[styles.recommendationCard, { backgroundColor: colors.surface }]}>
            <Text style={[styles.recommendationTitle, { color: colors.text }]}>Recommendations</Text>
            <Text style={[styles.recommendationText, { color: colors.textSecondary }]}>{result.recommendations}</Text>
          </View>
          <Button title="Take Another Assessment" onPress={resetAssessment} fullWidth />
        </View>
      </ScrollView>
      </View>
    );
  }

  if (!assessmentType) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <View style={styles.headerLeft}>
            {router.canGoBack() && (
              <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                <ArrowLeft color={colors.text} size={22} />
              </TouchableOpacity>
            )}
            <View>
              <Text style={[styles.title, { color: colors.text }]}>Self-Assessment</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Choose an assessment to get started</Text>
            </View>
          </View>
        </View>
        <ScrollView contentContainerStyle={styles.scrollContent}>

        <TouchableOpacity
          style={[styles.assessmentCard, { backgroundColor: colors.surface }]}
          onPress={() => setAssessmentType('PHQ-9')}
          activeOpacity={0.7}
        >
          <Text style={[styles.assessmentTitle, { color: colors.text }]}>PHQ-9</Text>
          <Text style={[styles.assessmentDescription, { color: colors.textSecondary }]}>
            Patient Health Questionnaire - Measures depression symptoms over the past 2 weeks
          </Text>
          <Text style={[styles.assessmentDuration, { color: colors.primary }]}>9 questions • 2-3 minutes</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.assessmentCard, { backgroundColor: colors.surface }]}
          onPress={() => setAssessmentType('GAD-7')}
          activeOpacity={0.7}
        >
          <Text style={[styles.assessmentTitle, { color: colors.text }]}>GAD-7</Text>
          <Text style={[styles.assessmentDescription, { color: colors.textSecondary }]}>
            Generalized Anxiety Disorder - Measures anxiety symptoms over the past 2 weeks
          </Text>
          <Text style={[styles.assessmentDuration, { color: colors.primary }]}>7 questions • 2-3 minutes</Text>
        </TouchableOpacity>
      </ScrollView>
      </View>
    );
  }
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          {router.canGoBack() && (
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <ArrowLeft color={colors.text} size={22} />
            </TouchableOpacity>
          )}
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Self-Assessment</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Question {currentQuestion + 1} of {questions.length}
            </Text>
          </View>
        </View>
      </View>
      <View style={[styles.progressBar, { backgroundColor: colors.surfaceLight }]}>
        <View
          style={[
            styles.progressFill,
            { width: `${((currentQuestion + 1) / questions.length) * 100}%`, backgroundColor: colors.primary },
          ]}
        />
      </View>

      <ScrollView style={styles.questionContainer} contentContainerStyle={styles.scrollContent}>
        {error && (
          <View style={[styles.errorContainer, { backgroundColor: colors.error + '20' }]}>
            <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
          </View>
        )}

        <Text style={[styles.questionText, { color: colors.text }]}>{questions[currentQuestion]}</Text>

        <View style={styles.answersContainer}>
          {ANSWER_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[styles.answerButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => handleAnswerSelect(option.value)}
              activeOpacity={0.7}
              disabled={loading}
            >
              <Text style={[styles.answerText, { color: colors.text }]}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    padding: spacing.xs,
  },
  scrollContent: {
    padding: spacing.lg,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    marginTop: 2,
  },
  assessmentCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.md,
  },
  assessmentTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  assessmentDescription: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.md,
    lineHeight: typography.fontSize.sm * typography.lineHeight.body,
  },
  assessmentDuration: {
    fontSize: typography.fontSize.sm,
  },
  progressBar: {
    height: 4,
  },
  progressFill: {
    height: '100%',
  },
  questionContainer: {
    flex: 1,
  },
  questionNumber: {
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.sm,
  },
  questionText: {
    fontSize: typography.fontSize.xl,
    fontWeight: '600',
    marginBottom: spacing.xl,
    lineHeight: typography.fontSize.xl * typography.lineHeight.body,
  },
  answersContainer: {
    gap: spacing.md,
  },
  answerButton: {
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    borderWidth: 2,
    ...shadows.sm,
  },
  answerText: {
    fontSize: typography.fontSize.md,
    textAlign: 'center',
  },
  resultContainer: {
    alignItems: 'center',
  },
  resultIcon: {
    marginBottom: spacing.lg,
  },
  resultTitle: {
    fontSize: typography.fontSize.xxl,
    fontWeight: '700',
    marginBottom: spacing.xl,
  },
  scoreCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  scoreLabel: {
    fontSize: typography.fontSize.md,
    marginBottom: spacing.sm,
  },
  scoreValue: {
    fontSize: typography.fontSize.xxxl * 1.5,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  severityLabel: {
    fontSize: typography.fontSize.lg,
    textTransform: 'capitalize',
  },
  recommendationCard: {
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    width: '100%',
    marginBottom: spacing.xl,
    ...shadows.md,
  },
  recommendationTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: '600',
    marginBottom: spacing.md,
  },
  recommendationText: {
    fontSize: typography.fontSize.md,
    lineHeight: typography.fontSize.md * typography.lineHeight.body,
  },
  errorContainer: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    fontSize: typography.fontSize.sm,
    textAlign: 'center',
  },
});
