import mongoose from 'mongoose';
import StudyGroup from '../models/StudyGroup.js';
import GroupGoal from '../models/GroupGoal.js';
import GroupMemberActivity from '../models/GroupMemberActivity.js';
import { ok, fail } from '../utils/apiResponse.js';
import { progressKey } from '../services/cacheKeys.js';
import { redis } from '../config/redis.js';


export const getProgress = async (req, res, next) => {
    try {
        const groupId = req.params.id;
        const group = await StudyGroup.findById(groupId);
        if (!group) return fail(res, 404, 'Group not found', 'NOT_FOUND');


        const goal = await GroupGoal.findById(group.activeGoal);
        if (!goal || !goal.isActive) return fail(res, 400, 'No active goal for this group', 'NO_ACTIVE_GOAL');


        const key = progressKey({ groupId, goalId: goal._id });
        const cached = await redis.get(key);
        if (cached) return ok(res, 'Progress', JSON.parse(cached));

        const match = {
            groupId: group._id,
            goalId: goal._id,
            status: { $in: ['solved', 'correct'] },
            timestamp: { $gte: new Date(goal.startDate), $lte: goal.deadline ? new Date(goal.deadline) : new Date() }
        };


        const perMember = await GroupMemberActivity.aggregate([
            { $match: match },
            { $group: { _id: '$userId', solved: { $sum: 1 }, timeSpent: { $sum: '$timeSpent' } } },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
            { $unwind: '$user' },
            { $project: { _id: 0, userId: '$_id', user: { email: '$user.email', name: '$user.name' }, solved: 1, timeSpent: 1 } }
        ]);

        const totalSolved = perMember.reduce((a, b) => a + b.solved, 0);
        const response = {
            goalId: goal._id,
            title: goal.title,
            subjectIds: goal.subjectIds,
            totalQuestions: goal.totalTarget,
            questionsSolved: totalSolved,
            progressPercentage: Math.round((totalSolved / goal.totalTarget) * 100),
            perMemberProgress: perMember
        };


        let ttl = 60;
        if (goal.frequency === 'once' && goal.deadline) {
            const ms = new Date(goal.deadline).getTime() - Date.now();
            ttl = Math.max(30, Math.floor(ms / 1000));
        }


        await redis.set(key, JSON.stringify(response), 'EX', ttl);
        return ok(res, 'Progress', response);
    } catch (err) { next(err); }
};