export interface MetricScore {
  score: number;
  comment: string;
}

export interface FeedbackMetrics {
  guardDiscipline: MetricScore;
  hipRotation: MetricScore;
  balanceFootwork: MetricScore;
  handRetraction: MetricScore;
  headMovement: MetricScore;
}

export interface NextSuggestedDrill {
  title: string;
  description: string;
  focusElements: string[];
}

export interface CoachingAnalysis {
  technicalScore: number;
  feedback: FeedbackMetrics;
  positiveObservations: string[];
  negativeObservations: string[];
  corrections: string[];
  nextSuggestedDrill: NextSuggestedDrill;
  coachingVoice: string;
}

export interface SessionStats {
  guardDropCount: number;
  punchCount: number;
  averageRetractionMs: number;
  hipRotationScore: number;
  headMovementRate: number;
  balanceIndex: number;
}

export interface WorkoutSession {
  id: string;
  date: string;
  discipline: string;
  mode: string;
  level: string;
  duration: number; // in seconds
  score: number;
  metrics: {
    guardDiscipline: number;
    hipRotation: number;
    balanceFootwork: number;
    handRetraction: number;
    headMovement: number;
    punchesCount: number;
  };
  drill: string;
  corrections: string[];
}
