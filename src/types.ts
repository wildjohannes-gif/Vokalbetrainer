export interface Vocabulary {
  book: string;
  unit: string;
  page: string;
  english: string;
  german: string;
  comment?: string;
}

export type Direction = 'DE_TO_EN' | 'EN_TO_DE';

export interface SessionStats {
  correct: number;
  wrong: number;
  total: number;
  currentIndex: number;
}
