'use client';

import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { AnalyticsAPI } from '@/lib/api';

interface TaskCompletionData {
  date: string;
  completed: number;
  completionRate: number;
}

type TimePeriod = 'week' | 'month';

const TaskCompletionGraph: React.FC = () => {
  const [timePeriod, setTimePeriod] = useState<TimePeriod>('week');
  const [data, setData] = useState<TaskCompletionData[]>([]);
  const [weeklyOverview, setWeeklyOverview] = useState({
    totalCompleted: 0,
    completionRate: 0,
    bestDay: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTaskCompletionData = async () => {
    try {
      setLoading(true);
      setError(null);

      const days = timePeriod === 'week' ? 7 : 30;

      // Fetch data from your analytics API
      const [dailyTasks, completionByDay, overview, bestDay] = await Promise.all([
        AnalyticsAPI.getDailyTasks(days),
        AnalyticsAPI.getCompletionRateByDay(days),
        AnalyticsAPI.getWeeklyOverview(),
        AnalyticsAPI.getBestDay()
      ]);

      // Transform the data for the charts
      const chartData: TaskCompletionData[] = dailyTasks.map((daily, index) => {
        const dayCompletion = completionByDay.find(c => c.day === daily.day);
        return {
          date: daily.day,
          completed: daily.count,
          completionRate: dayCompletion?.rate || 0
        };
      });

      setData(chartData);
      setWeeklyOverview({
        totalCompleted: overview.totalCompleted,
        completionRate: overview.completionRate,
        bestDay: bestDay.count
      });

    } catch (err) {
      console.error('Error fetching task completion data:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTaskCompletionData();
  }, [timePeriod]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTimePeriodChange = (period: TimePeriod) => {
    setTimePeriod(period);
  };

  const getChartTitle = () => {
    return timePeriod === 'week' 
      ? 'Tasks Completed This Week' 
      : 'Tasks Completed This Month';
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex flex-col space-y-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{getChartTitle()}</h2>
            <p className="text-gray-600 mt-1">
              Track your productivity and task completion over time
            </p>
          </div>
          
          {/* Time Period Selector */}
          <div className="flex space-x-2 mt-4 sm:mt-0">
            {(['week', 'month'] as TimePeriod[]).map((period) => (
              <Button
                key={period}
                variant={timePeriod === period ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleTimePeriodChange(period)}
                className="capitalize"
              >
                {period}
              </Button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-sm text-blue-600 font-medium">Total Completed</div>
            <div className="text-2xl font-bold text-blue-900">{weeklyOverview.totalCompleted}</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-sm text-green-600 font-medium">Average Rate</div>
            <div className="text-2xl font-bold text-green-900">{weeklyOverview.completionRate}%</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-sm text-purple-600 font-medium">Best Day</div>
            <div className="text-2xl font-bold text-purple-900">{weeklyOverview.bestDay}</div>
          </div>
        </div>

        {/* Chart */}
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                stroke="#666"
                fontSize={12}
              />
              <YAxis 
                stroke="#666"
                fontSize={12}
                label={{ value: 'Tasks', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value: number, name: string) => [
                  value,
                  name === 'completed' ? 'Completed' : 
                  name === 'completionRate' ? 'Completion Rate (%)' : name
                ]}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Line 
                type="monotone" 
                dataKey="completed" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Additional Bar Chart for Completion Rate */}
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Completion Rate Trend</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="date" 
                  stroke="#666"
                  fontSize={12}
                />
                <YAxis 
                  stroke="#666"
                  fontSize={12}
                  label={{ value: 'Rate (%)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                  formatter={(value: number) => [`${value}%`, 'Completion Rate']}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Bar 
                  dataKey="completionRate" 
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-red-800 text-sm">
              {error}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default TaskCompletionGraph;
