import { supabase } from '@/lib/supabase';

export type PracticeSection = 'Reading' | 'Writing' | 'Listening' | 'Speaking';
export type PracticeIconKey = 'search' | 'equals' | 'list' | 'headphones' | 'book' | 'volume' | 'image' | 'pen' | 'mic' | 'message' | 'file';

export interface PracticeItem {
  id: string;
  slug: string;
  section: PracticeSection;
  title: string;
  description: string;
  icon_key: PracticeIconKey;
  sort_order: number;
  is_free: boolean;
}

export const fallbackPracticeItems: PracticeItem[] = [
  { id: '1', slug: 'read-and-select', section: 'Reading', title: 'Read and Select', description: 'Premium', icon_key: 'search', sort_order: 1, is_free: false },
  { id: '2', slug: 'fill-in-the-blanks', section: 'Reading', title: 'Fill in the Blanks', description: 'Premium', icon_key: 'equals', sort_order: 2, is_free: false },
  { id: '3', slug: 'read-and-complete', section: 'Reading', title: 'Read and Complete', description: 'Premium', icon_key: 'list', sort_order: 3, is_free: false },
  { id: '4', slug: 'listen-and-type', section: 'Listening', title: 'Listen and Type', description: 'Premium', icon_key: 'headphones', sort_order: 4, is_free: false },
  { id: '5', slug: 'interactive-reading', section: 'Reading', title: 'Interactive Reading', description: 'Premium', icon_key: 'book', sort_order: 5, is_free: false },
  { id: '6', slug: 'interactive-listening', section: 'Listening', title: 'Interactive Listening', description: 'Premium', icon_key: 'volume', sort_order: 6, is_free: false },
  { id: '7', slug: 'write-about-the-photo', section: 'Writing', title: 'Write About the Photo', description: 'Premium', icon_key: 'image', sort_order: 7, is_free: false },
  { id: '8', slug: 'interactive-writing', section: 'Writing', title: 'Interactive Writing', description: 'Premium', icon_key: 'pen', sort_order: 8, is_free: false },
  { id: '9', slug: 'speak-about-the-photo', section: 'Speaking', title: 'Speak About the Photo', description: 'Premium', icon_key: 'mic', sort_order: 9, is_free: false },
  { id: '10', slug: 'read-then-speak', section: 'Speaking', title: 'Read, Then Speak', description: 'Premium', icon_key: 'mic', sort_order: 10, is_free: false },
  { id: '11', slug: 'interactive-speaking', section: 'Speaking', title: 'Interactive Speaking', description: 'Premium', icon_key: 'message', sort_order: 11, is_free: false },
  { id: '12', slug: 'writing-sample', section: 'Writing', title: 'Writing Sample', description: 'Premium', icon_key: 'file', sort_order: 12, is_free: false },
  { id: '13', slug: 'speaking-sample', section: 'Speaking', title: 'Speaking Sample', description: 'Premium', icon_key: 'mic', sort_order: 13, is_free: false },
];

export async function getPracticeCatalog(): Promise<PracticeItem[]> {
  if (!supabase) {
    return fallbackPracticeItems;
  }

  const { data, error } = await supabase
    .from('practice_catalog')
    .select('id, slug, section, title, description, icon_key, sort_order, is_free')
    .order('sort_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return fallbackPracticeItems;
  }

  return data as PracticeItem[];
}
