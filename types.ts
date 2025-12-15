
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

export interface SessionStepLog {
  step: string;
  correct: boolean;
  userChoice: string;
  expected?: string; // Correct answer for this step
}

export interface SessionLog {
  id: number;
  date: string;
  course?: Course; // New: Explicit course tracking
  game: string; // "Pathway Builder" | "Gene Mapper" | "Bio-Lexicon"
  category: string;
  level: string;
  totalClicks: number;
  errors: number;
  details: SessionStepLog[];
  // Bio-Lexicon Specifics
  hintsUsed?: number;
  didRevealAll?: boolean;
  // Performance Metrics
  avgResponseTime?: number; // Seconds per move/word
  totalDuration?: number; // Total seconds for session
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
  totalTimeSeconds: number; // For calculating avg response time (Legacy accumulator)
  totalClicks?: number; // For percentage based error rate
  sessionsPlayed: number;
}

export interface User {
  username: string;
  password?: string;
  role: UserRole;
  stats: UserStats;
  interventionMessage?: string; // Message from Tutor
  sessionHistory: SessionLog[]; // New: Detailed history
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
  status?: 'playing' | 'finished' | 'level_complete' | 'revealed' | 'REVEAL_ALL_TRIGGERED' | 'ROOM_CLOSED'; // Explicit game state status
  closedBy?: string; // Tracks who initiated the room closure
  crosswordState?: Record<string, string>;
  // Dynamic Data
  generatedLevel?: CrosswordLevel;
}
