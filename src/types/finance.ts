export type AssetType = 'ACTION' | 'ETF' | 'DÉMO';

export type TimeframeKey = '1S' | '1M' | '1A' | '5A';

export interface TimeframeData {
  delta: number;
  dates: string[];
  points: number[];
}

export type PipMood = 'neutral' | 'curious' | 'bullish' | 'happy' | 'alert' | 'excited';

export interface CompareItem {
  name: string;
  val: string;
  pct: number;
  isTarget?: boolean;
}

export interface StatHistoryPoint {
  year: string;
  value: number;
}

export interface StatItem {
  id: string;
  label: string;
  value: string;
  emoji: string;
  color: 'blue' | 'green' | 'yellow' | 'coral' | 'purple';
  badge: string;
  plain: string;
  contextText: string;
  compare: CompareItem[];
  nuance: string;
  pipMood: PipMood;
  pipComment: string;
  history?: StatHistoryPoint[];
  unit?: string;
}

export interface QuizOption {
  letter: string;
  text: string;
  correct: boolean;
  feedback: string;
  badge: string;
}

export interface Quiz {
  quarter: string;
  date: string;
  context: string;
  question: string;
  options: QuizOption[];
}

export interface Holding {
  name: string;
  ticker: string;
  weight: string;
  pct: number;
  emoji: string;
}

export interface Sector {
  name: string;
  pct: number;
  color: string;
}

export interface OverviewBar {
  label: string;
  pct: number;
  color: string;
  valText: string;
}

export interface AssetOverview {
  summary: string;
  barTitle: string;
  bars: OverviewBar[];
  quote: string;
  didYouKnow: string;
}

export interface EarningsHistoryItem {
  quarter: string;
  expected: number;
  actual: number;
  beat: boolean;
}

export interface AssetEarnings {
  history: EarningsHistoryItem[];
  quiz: Quiz;
}

export interface AssetComposition {
  holdingsCount: number;
  rebalancing: string;
  topHoldings: Holding[];
  sectors: Sector[];
  didYouKnow: string;
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  tickerLine: string;
  currency: string;
  currentPrice: number;
  dailyDelta: number;
  avatarLetter: string;
  avatarColor: string;
  introPip: string;
  timeframes: Record<TimeframeKey, TimeframeData>;
  overview: AssetOverview;
  stats: Record<string, StatItem>;
  earnings?: AssetEarnings;
  composition?: AssetComposition;
}

export interface GlossaryItem {
  id: string;
  term: string;
  category: 'Actions' | 'ETFs' | 'Fondamentaux' | 'Psychologie';
  emoji: string;
  tagline: string;
  inPlainEnglish: string;
  concreteExample: string;
  pipTrapWarning: string;
  pipMood: PipMood;
}

export interface PortfolioPosition {
  ticker: string;
  shares: number;
  avgPrice: number;
}

export interface PortfolioTransaction {
  id: string;
  ticker: string;
  type: 'BUY' | 'SELL';
  shares: number;
  price: number;
  timestamp: string;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  emoji: string;
  xpReward: number;
}
