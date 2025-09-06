import mongoose from 'mongoose';
import { leaderboardKey } from '../services/cacheKeys.js';
import { redis } from '../config/redis.js';
import StudyGroup from '../models/StudyGroup.js';
import GroupGoal from '../models/GroupGoal.js';
import { leaderboardQuerySchema } from '../utils/validators.js';
import { fail, ok } from '../utils/apiResponse.js';
import { aggregateLeaderboard } from '../services/leaderboard.service.js';


export const getLeaderboard = async (req, res, next) => {
    try {
        const { value, error } = leaderboardQuerySchema.validate(req.query);
        if (error) return fail(res, 400, error.message, 'VALIDATION_ERROR');


        const groupId = req.params.id;
        const group = await StudyGroup.findById(groupId).populate('activeGoal');
        if (!group) return fail(res, 404, 'Group not found', 'NOT_FOUND');
        const goal = await GroupGoal.findById(group.activeGoal);
        if (!goal || !goal.isActive) return fail(res, 400, 'No active goal for this group', 'NO_ACTIVE_GOAL');


        const subjectId = value.subject ? new mongoose.Types.ObjectId(value.subject) : null;
        const key = leaderboardKey({ groupId, goalId: goal._id, metric: value.metric, subject: value.subject || 'all', timeWindow: value.timeWindow, sort: value.sort, offset: value.offset, limit: value.limit });
        const cached = await redis.get(key);
        if (cached) return ok(res, 'Leaderboard', JSON.parse(cached));


        const { items, sortField } = await aggregateLeaderboard({ groupId, goal, metric: value.metric, subjectId, timeWindow: value.timeWindow, sort: value.sort, offset: value.offset, limit: value.limit });



        const { items: fullItems } = await aggregateLeaderboard({ groupId, goal, metric: value.metric, subjectId, timeWindow: value.timeWindow, sort: value.sort, offset: 0, limit: 100000 });
        const currentUserEntry = fullItems.find(i => i.userId.toString() === req.user.id);
        const response = {
            goalId: goal._id,
            totalMembers: group.members.length + 1,
            leaderboard: items,
            currentUser: currentUserEntry || null,
            offset: value.offset,
            limit: value.limit
        };


        let ttl = 60;
        if (goal.frequency === 'once' && goal.deadline) {
            const ms = new Date(goal.deadline).getTime() - Date.now();
            ttl = Math.max(30, Math.floor(ms / 1000));
        }


        await redis.set(key, JSON.stringify(response), 'EX', ttl);
        return ok(res, 'Leaderboard', response);
    } catch (err) { next(err); }
};