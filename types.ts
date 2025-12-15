export enum UserRole {
  STUDENT = 'STUDENT',
  TUTOR = 'TUTOR',
}

export enum Course {
  BIOS201 = 'BIOS 201',
  BIOS344 = 'BIOS 344',
}

export enum Difficulty {
  STANDARD = 'Standard',
  MASTERY = 'Mastery',
}

export enum GameMode {
  STANDARD = 'STANDARD',
  LEXICON = 'LEXICON',
}

export enum GameStatus {
  WAITING = 'WAITING',
  PLAYING = 'PLAYING',
  FINISHED = 'FINISHED',
}

export interface UserStats {
  totalPoints: number;
  bios201Attempts: number;
  bios201Correct: number;
  bios344Attempts: number;
  bios344Correct: number;
  missedConcepts: Record<string, number>;
  // New Metrics
  totalErrors: number;
  totalTimeSeconds: number; // For calculating avg response time
  sessionsPlayed: number;
}

export interface User {
  username: string;
  password?: string;
  role: UserRole;
  stats: UserStats;
}

export interface SequenceStep {
  label: string; 
  prompt: string; 
  options: string[]; 
}

export interface GameSequence {
  id: string;
  steps: SequenceStep[];
}

export interface CrosswordWord {
  id: number;
  word: string;
  start: [number, number]; // [row, col]
  orientation: 'across' | 'down';
  clue: string;
}

export interface CrosswordLevel {
  gridSize: number;
  words: CrosswordWord[];
}

export interface Room {
  id: string;
  name: string;
  host: string;
  course: Course;
  topic: string; 
  difficulty: Difficulty;
  mode: GameMode;
  status: GameStatus;
  p2?: string;
  sequenceId: string;
  initialLevelIndex?: number;
}

export interface GameState {
  roomId: string;
  p1: string;
  p2: string;
  turn: string; 
  currentStep: number;
  levelIndex: number; 
  topic: string; 
  sequenceData: SequenceStep[];
  history: string[]; 
  winner?: string; 
  status?: 'playing' | 'finished' | 'level_complete'; // Explicit game state status
  crosswordState?: Record<string, string>;
  // Dynamic Data
  generatedLevel?: CrosswordLevel;
}