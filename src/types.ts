export enum Tool {
  POINTER = 'POINTER',
  PEN = 'PEN',
  ARROW = 'ARROW',
  ERASER = 'ERASER',
  MOVE_PLAYER = 'MOVE_PLAYER',
  BALL_PASS = 'BALL_PASS',
}

export enum TeamColor {
  // 基础色
  WHITE = '#ffffff',
  BLACK = '#000000',
  // 红色系
  RED = '#ef4444',
  ORANGE = '#f97316',
  PINK = '#ec4899',
  // 蓝色系
  BLUE = '#3b82f6',
  CYAN = '#06b6d4',
  INDIGO = '#6366f1',
  // 绿色系
  GREEN = '#22c55e',
  LIME = '#84cc16',
  TEAL = '#14b8a6',
  // 其他
  YELLOW = '#eab308',
  PURPLE = '#a855f7',
  GRAY = '#6b7280',
}

export interface Point {
  x: number;
  y: number;
  timestamp: number;
}

export interface Stroke {
  id: string;
  points: Point[];
  color: string;
  width: number;
  createdAt: number; // Absolute timestamp of start
  isArrow?: boolean; // 是否是箭头
  isDashed?: boolean; // 是否是虚线（用于传球路径）
}

export interface PlayerMovement {
  id: string;
  playerId: string;
  path: Point[]; // x, y, relative timestamp or absolute? Let's store absolute to sync with strokes
  createdAt: number;
}

export interface BallPass {
  id: string;
  fromPlayerId: string;
  toPlayerId: string;
  timestamp: number;
  createdAt: number;
}

export interface PlayerToken {
  id: string;
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  label: string;
  team: 'A' | 'B';
  color: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export type CourtType = 'full' | 'half';
export type GameFormat = '3v3' | '4v4' | '5v5';

export interface SavedPlay {
  id: string;
  name: string;
  type?: 'classic' | 'user' | 'ai';
  courtType: CourtType;
  gameFormat?: GameFormat;
  players: PlayerToken[];
  strokes: Stroke[];
  playerMovements: PlayerMovement[];
  ballPasses?: BallPass[];
  createdAt?: number;
  timestamp?: number;
  metadata?: {
    description?: string;
    steps?: string[];
    playerMoves?: any[];
    ballPasses?: any[];
  };
}

export type Language = 'en' | 'zh';

// Theme types
export type CourtTheme =
  | 'beige'
  | 'teal'
  | 'lime'
  | 'blue'
  | 'green'
  | 'red'
  | 'classic'
  | 'maple'
  | 'oak'
  | 'parquet'
  | 'bamboo'
  | 'walnut'
  | 'lakers'
  | 'rockets'
  | 'warriors'
  | 'celtics';
export type PlayerTheme =
  | 'gradient'
  | 'flat'
  | 'neon'
  | 'minimal'
  | 'metallic'
  | 'glass'
  | 'retro'
  | 'cartoon';
