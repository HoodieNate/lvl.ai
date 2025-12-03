import { apiClient } from './client';

export interface WeeklyOverview {
  totalCompleted: number;
  completionRate: number;
  xpEarned: number;
  currentStreak: number;
}

export interface DailyTaskData {
  date: string;
  day: string;
  count: number;
}

export interface CompletionRateByDay {
  day: string;
  rate: number;
}

export interface BestDay {
  date: string;
  count: number;
}

export interface TasksByDate {
  _id: string;
  tasks: any[];
  count: number;
}

export class AnalyticsAPI {
  /**
   * Get weekly overview statistics
   */
  static async getWeeklyOverview(): Promise<WeeklyOverview> {
    const response = await apiClient.client.get<WeeklyOverview>('/analytics/weekly-overview');
    return response.data;
  }

  /**
   * Get daily task completion data
   * @param days - Number of days to fetch (default: 7)
   */
  static async getDailyTasks(days: number = 7): Promise<DailyTaskData[]> {
    const response = await apiClient.client.get<DailyTaskData[]>(`/analytics/daily-tasks?days=${days}`);
    return response.data;
  }

  /**
   * Get completion rate by day of week
   * @param days - Number of days to analyze (default: 7)
   */
  static async getCompletionRateByDay(days: number = 7): Promise<CompletionRateByDay[]> {
    const response = await apiClient.client.get<CompletionRateByDay[]>(`/analytics/completion-by-day?days=${days}`);
    return response.data;
  }

  /**
   * Get best performing day
   */
  static async getBestDay(): Promise<BestDay> {
    const response = await apiClient.client.get<BestDay>('/analytics/best-day');
    return response.data;
  }

  /**
   * Get tasks grouped by date for calendar view
   * @param month - Month (1-12)
   * @param year - Year (e.g., 2024)
   */
  static async getTasksByDate(month?: number, year?: number): Promise<TasksByDate[]> {
    const params = new URLSearchParams();
    if (month) params.append('month', month.toString());
    if (year) params.append('year', year.toString());
    
    const queryString = params.toString();
    const url = queryString ? `/analytics/tasks-by-date?${queryString}` : '/analytics/tasks-by-date';
    
    const response = await apiClient.client.get<TasksByDate[]>(url);
    return response.data;
  }
}
