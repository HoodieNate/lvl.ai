import { Request, Response } from 'express';
import Task from '../models/Task';
import User from '../models/User';
import mongoose from 'mongoose';

// Get weekly overview statistics
export const getWeeklyOverview = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId((req as any).user._id);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const completedTasks = await Task.countDocuments({
      userId,
      status: 'completed',
      updatedAt: { $gte: sevenDaysAgo }
    });

    const totalTasks = await Task.countDocuments({
      userId,
      createdAt: { $gte: sevenDaysAgo }
    });

    const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    const user = await User.findById(userId);
    
    res.json({
      totalCompleted: completedTasks,
      completionRate: Math.round(completionRate),
      xpEarned: (user as any)?.xp || 0,
      currentStreak: (user as any)?.streak || 0
    });
  } catch (error) {
    console.error('Error in getWeeklyOverview:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get daily task completion data
export const getDailyTaskData = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId((req as any).user._id);
    const days = parseInt((req.query['days'] as string) || '7');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const dailyData = await Task.aggregate([
      {
        $match: {
          userId: userId,
          status: 'completed',
          updatedAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = dayNames[date.getDay()];
      
      const dataPoint = dailyData.find(d => d._id === dateStr);
      result.push({
        date: dateStr,
        day: dayName,
        count: dataPoint ? dataPoint.count : 0
      });
    }

    res.json(result);
  } catch (error) {
    console.error('Error in getDailyTaskData:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get completion rate by day of week
export const getCompletionRateByDay = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId((req as any).user._id);
    const days = parseInt((req.query['days'] as string) || '7');
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const completionData = await Task.aggregate([
      {
        $match: {
          userId: userId,
          updatedAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            dayOfWeek: { $dayOfWeek: '$updatedAt' },
            status: '$status'
          },
          count: { $sum: 1 }
        }
      }
    ]);

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = dayNames.map((day, index) => {
      const dayNum = index + 1;
      const completed = completionData.find(
        d => d._id.dayOfWeek === dayNum && d._id.status === 'completed'
      )?.count || 0;
      const total = completionData
        .filter(d => d._id.dayOfWeek === dayNum)
        .reduce((sum, d) => sum + d.count, 0);
      
      return {
        day,
        rate: total > 0 ? Math.round((completed / total) * 100) : 0
      };
    });

    res.json(result);
  } catch (error) {
    console.error('Error in getCompletionRateByDay:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get best performing day
export const getBestDay = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId((req as any).user._id);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailyData = await Task.aggregate([
      {
        $match: {
          userId: userId,
          status: 'completed',
          updatedAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: 1
      }
    ]);

    if (dailyData.length === 0) {
      res.json({ date: null, count: 0 });
      return;
    }

    res.json({
      date: dailyData[0]._id,
      count: dailyData[0].count
    });
  } catch (error) {
    console.error('Error in getBestDay:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get tasks grouped by date for calendar view
export const getTasksByDate = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId((req as any).user._id);
    const month = parseInt((req.query['month'] as string) || String(new Date().getMonth() + 1));
    const year = parseInt((req.query['year'] as string) || String(new Date().getFullYear()));

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const tasks = await Task.aggregate([
      {
        $match: {
          userId: userId,
          createdAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          tasks: { $push: '$$ROOT' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json(tasks);
  } catch (error) {
    console.error('Error in getTasksByDate:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
