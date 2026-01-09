
export type DayOfWeek = '월' | '화' | '수' | '목' | '금' | '토' | '일';

export interface HealthRecord {
  id: string;
  userName: string;
  day: DayOfWeek;
  bloodSugar: number; // mg/dL
  exerciseMinutes: number; // minutes
  weight: number; // kg
  date: string; // ISO string
}

export interface UserStats {
  userName: string;
  avgBloodSugar: number;
  avgExercise: number;
  latestWeight: number;
  recordsCount: number;
}
