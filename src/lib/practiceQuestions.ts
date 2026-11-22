import { supabase } from '@/lib/supabase';

export interface PracticeQuestion {
  id: string;
  question_key: string;
  practice_slug: string;
  prompt: string;
  answer_options: string[];
  correct_answer: string;
  explanation: string;
  sort_order: number;
  is_free: boolean;
  created_at?: string;
}

export interface NewPracticeQuestion {
  practice_slug: string;
  prompt: string;
  answer_options: string[];
  correct_answer: string;
  explanation: string;
  is_free: boolean;
}

export const fallbackPracticeQuestions: PracticeQuestion[] = [
  {
    id: 'fallback-1',
    question_key: 'read-and-select-accomplish',
    practice_slug: 'read-and-select',
    prompt: 'The new library will help students ___ their vocabulary before test day.',
    answer_options: ['accommodate', 'accompany', 'accomplish', 'accumulate'],
    correct_answer: 'accomplish',
    explanation: '“Accomplish” means to successfully complete something.',
    sort_order: 1,
    is_free: true,
  },
];

const questionFields = 'id, question_key, practice_slug, prompt, answer_options, correct_answer, explanation, sort_order, is_free, created_at';

function isPracticeQuestion(value: unknown): value is PracticeQuestion {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const question = value as Record<string, unknown>;
  return typeof question.id === 'string'
    && typeof question.question_key === 'string'
    && typeof question.practice_slug === 'string'
    && typeof question.prompt === 'string'
    && Array.isArray(question.answer_options)
    && question.answer_options.every((option) => typeof option === 'string')
    && typeof question.correct_answer === 'string'
    && typeof question.explanation === 'string'
    && typeof question.sort_order === 'number'
    && typeof question.is_free === 'boolean';
}

export async function getPracticeQuestions(): Promise<PracticeQuestion[]> {
  if (!supabase) {
    return fallbackPracticeQuestions;
  }

  const { data, error } = await supabase
    .from('practice_questions')
    .select(questionFields)
    .order('practice_slug', { ascending: true })
    .order('sort_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return fallbackPracticeQuestions;
  }

  const validQuestions = data.filter(isPracticeQuestion);
  return validQuestions.length > 0 ? validQuestions : fallbackPracticeQuestions;
}

export async function addPracticeQuestion(input: NewPracticeQuestion): Promise<PracticeQuestion> {
  if (!supabase) {
    throw new Error('Question storage is not available yet.');
  }

  const questionKey = `${input.practice_slug}-${crypto.randomUUID()}`;
  const { data, error } = await supabase
    .from('practice_questions')
    .insert({
      question_key: questionKey,
      practice_slug: input.practice_slug,
      prompt: input.prompt,
      answer_options: input.answer_options,
      correct_answer: input.correct_answer,
      explanation: input.explanation,
      sort_order: 99,
      is_free: input.is_free,
    })
    .select(questionFields)
    .maybeSingle();

  if (error || !data || !isPracticeQuestion(data)) {
    throw new Error('The question could not be saved.');
  }

  return data;
}
