export type MoodId = 'curious' | 'sleepy' | 'restless' | 'focused' | 'playful';

export type ActivityTarget = 'sketch' | 'sound' | 'story' | 'breathe' | 'arcade';

export type WorkspaceTab = 'studio' | 'arcade';

export type ArcadeGameId = 'pixel' | 'memory' | 'echo' | 'word' | 'bubbles';

export interface StarLedger {
  totalStars: number;
  byGame: Record<ArcadeGameId, number>;
}

export interface DailySpark {
  id: string;
  title: string;
  prompt: string;
  category: 'Sketch' | 'Sound' | 'Story' | 'Mindful';
  durationLabel: string;
  recommendedTarget: ActivityTarget;
}

export interface MoodOption {
  id: MoodId;
  label: string;
  shortNote: string;
  suggestedTarget: ActivityTarget;
  suggestionText: string;
}

export interface StoryDieFace {
  id: string;
  label: string;
  icon:
    | 'astronaut'
    | 'fox'
    | 'robot'
    | 'owl'
    | 'whale'
    | 'wizard'
    | 'treehouse'
    | 'teacup'
    | 'lighthouse'
    | 'cloud'
    | 'library'
    | 'submarine'
    | 'compass'
    | 'umbrella'
    | 'lantern'
    | 'paintbrush'
    | 'key'
    | 'guitar'
    | 'gravity'
    | 'rainbow'
    | 'whisper'
    | 'giant'
    | 'time'
    | 'music';
}

export interface WordPuzzle {
  id: string;
  theme: string;
  scrambled: string;
  answer: string;
  clue: string;
  extraHint: string;
}

export interface RiddleItem {
  id: string;
  theme: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface PixelPattern {
  id: string;
  title: string;
  subtitle: string;
  palette: Record<string, { label: string; hex: string }>;
  rows: string[];
}

export interface ScrapbookItem {
  id: string;
  type: 'drawing' | 'story';
  title: string;
  createdAt: string;
  imageDataUrl?: string;
  storyText?: string;
  diceTags?: string[];
  promptUsed?: string;
}
