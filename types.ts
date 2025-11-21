export enum CaseType {
  CIVIL = 'مدنية',
  CRIMINAL = 'جنائية',
  SOCIAL = 'تأمين اجتماعي'
}

export interface Evidence {
  name: string;
  description: string;
}

export interface CaseFile {
  title: string;
  description: string;
  type: CaseType;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  clientName: string;
  opponentName: string;
  facts: string[];
  evidence: Evidence[];
  objective: string;
}

export interface ChatMessage {
  sender: 'judge' | 'lawyer' | 'system';
  text: string;
  sentimentChange?: number; // How much this message affected the judge (-10 to +10)
}

export type GamePhase = 'MENU' | 'GENERATING_CASE' | 'CASE_FILE' | 'COURTROOM' | 'VERDICT';

export interface JudgeResponse {
  reply: string;
  sentiment_score: number; // -100 to 100 change
  is_final_verdict: boolean;
  verdict_result?: 'WIN' | 'LOSE' | 'PARTIAL';
}
