import mongoose from 'mongoose';
import GroupMemberActivity from '../models/GroupMemberActivity.js';
import { denseRank } from '../utils/ranking.js';


export async function aggregateLeaderboard({ groupId, goal, metric, subjectId, timeWindow, sort, offset, limit }) {
    const match = {
        groupId: new mongoose.Types.ObjectId(groupId),
        goalId: goal._id,
        status: { $in: ['solved', 'correct'] }
    };



    const now = new Date();
    const start = new Date(goal.startDate);
    const end = goal.deadline ? new Date(goal.deadline) : now;
    if (timeWindow === 'all') {
        match.timestamp = { $gte: start, $lte: end };
    } else if (timeWindow === 'daily') {
        const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
        const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000 - 1);
        match.timestamp = { $gte: todayStart, $lte: todayEnd };
    } else if (timeWindow === 'weekly') {
        const dow = now.getUTCDay();
        const mondayOffset = (dow + 6) % 7;
        const weekStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - mondayOffset));
        const weekEnd = new Date(weekStart.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
        match.timestamp = { $gte: weekStart, $lte: weekEnd };
    }


    if (subjectId) {
        match.subjectId = new mongoose.Types.ObjectId(subjectId);
    }

    const pipeline = [
        { $match: match },
        {
            $group: {
                _id: { userId: '$userId' },
                solved: { $sum: 1 },
                timeSpent: { $sum: '$timeSpent' }
            }
        },
        { $lookup: { from: 'users', localField: '_id.userId', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        {
            $project: {
                _id: 0,
                userId: '$_id.userId',
                user: { email: '$user.email', name: '$user.name', avatar: '$user.avatar' },
                solved: 1,
                timeSpent: 1,
                percentage: { $multiply: [{ $divide: ['$solved', goal.totalTarget] }, 100] }
            }
        },
    ];

    const sortField = metric === 'percentage' ? 'percentage' : (metric === 'timeSpent' ? 'timeSpent' : 'solved');
    const sortStage = { $sort: { [sortField]: (sort === 'asc' ? 1 : -1), 'user.name': 1 } };
    const data = await GroupMemberActivity.aggregate([...pipeline, sortStage, { $skip: offset }, { $limit: limit }]).allowDiskUse(true);


    const ranked = denseRank(data, sortField);
    return { items: ranked, sortField };
}