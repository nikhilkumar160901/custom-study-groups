import mongoose from 'mongoose';
import StudyGroup from '../models/StudyGroup.js';
import GroupGoal from '../models/GroupGoal.js';
import Question from '../models/Question.js';
import GroupMemberActivity from '../models/GroupMemberActivity.js';
import { activitySchema } from '../utils/validators.js';
import { fail, ok } from '../utils/apiResponse.js';
import { redis } from '../config/redis.js';
import { leaderboardKey, progressKey } from '../services/cacheKeys.js';
import { getCurrentPeriod } from '../services/goalPeriod.service.js';

export const addActivity = async (req, res, next) => {
    try {
        const group = await StudyGroup.findById(req.params.id);
        if (!group) return fail(res, 404, 'Group not found', 'NOT_FOUND');


        const isMember = group.members.some(m => m.toString() === req.user.id) || group.creator.toString() === req.user.id;
        if (!isMember) return fail(res, 403, 'User is not a member of this group', 'FORBIDDEN');


        const goal = await GroupGoal.findOne({ _id: group.activeGoal, isActive: true });
        if (!goal) return fail(res, 400, 'No active goal for this group', 'NO_ACTIVE_GOAL');


        const { value, error } = activitySchema.validate(req.body);
        if (error) return fail(res, 400, error.message, 'VALIDATION_ERROR');


        const question = await Question.findById(value.questionId).lean();
        if (!question) return fail(res, 404, 'Question not found', 'QUESTION_NOT_FOUND');


        const allowedSubject = goal.subjectIds.map(id => id.toString()).includes(question.subjectId.toString());
        if (!allowedSubject) return fail(res, 400, 'Question subject does not match the active group goal', 'SUBJECT_MISMATCH');


        if (!['solved', 'correct'].includes(value.status)) return fail(res, 400, 'Only solved/correct activities are accepted', 'INVALID_STATUS');



        const { periodStart, periodEnd } = getCurrentPeriod(goal);
        const ts = new Date(value.timestamp);
        if (!(ts >= periodStart && ts <= periodEnd)) {
            return fail(res, 400, 'Activity outside goal time window', 'OUTSIDE_WINDOW');
        }



        const doc = await GroupMemberActivity.findOneAndUpdate(
            { goalId: goal._id, userId: req.user.id, questionId: value.questionId },
            {
                $setOnInsert: {
                    groupId: group._id,
                    subjectId: question.subjectId,
                    status: value.status,
                    timeSpent: value.timeSpent,
                    timestamp: ts
                }
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );


        const scanAndDel = async (prefix) => {
            let cursor = '0';
            do {
                const [next, keys] = await redis.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 100);
                cursor = next;
                if (keys.length) await redis.del(keys);
            } while (cursor !== '0');
        };
        await Promise.all([
            scanAndDel(`lb:${group._id}:${goal._id}`),
            scanAndDel(`prog:${group._id}:${goal._id}`)
        ]);

        return ok(res, 'Activity recorded', {
            activityId: doc._id,
            user: req.user.email,
            questionId: value.questionId,
            status: value.status,
            timeSpent: value.timeSpent,
            timestamp: ts
        });
    } catch (err) {
        if (err.code === 11000) {
            return fail(res, 409, 'Duplicate activity for this question by this user (already counted)', 'DUPLICATE_ACTIVITY');
        }
        next(err);
    }
};