import mongoose from 'mongoose';
import Subject from '../models/Subject.js';
import StudyGroup from '../models/StudyGroup.js';
import GroupGoal from '../models/GroupGoal.js';
import { addGoalSchema } from '../utils/validators.js';
import { created, fail, ok } from '../utils/apiResponse.js';


export const addGoal = async (req, res, next) => {
    try {
        const { value, error } = addGoalSchema.validate(req.body);
        if (error) return fail(res, 400, error.message, 'VALIDATION_ERROR');


        const group = await StudyGroup.findById(req.params.id);
        if (!group) return fail(res, 404, 'Group not found', 'NOT_FOUND');
        if (group.creator.toString() !== req.user.id) return fail(res, 403, 'Only the creator can add goals', 'FORBIDDEN');


        const active = await GroupGoal.findOne({ groupId: group._id, isActive: true });
        if (active) return fail(res, 409, 'An active goal already exists for this group', 'ACTIVE_GOAL_EXISTS');


        const subjectIds = value.subjectIds.map(id => new mongoose.Types.ObjectId(id));
        const subCount = await Subject.countDocuments({ _id: { $in: subjectIds } });
        if (subCount !== subjectIds.length) return fail(res, 400, 'Invalid subject IDs', 'INVALID_SUBJECT');
        const goal = await GroupGoal.create({
            groupId: group._id,
            title: value.title,
            subjectIds,
            metric: value.metric,
            totalTarget: value.totalTarget,
            startDate: value.startDate,
            deadline: value.frequency === 'once' ? value.deadline : null,
            frequency: value.frequency,
            isActive: true
        });


        group.activeGoal = goal._id;
        await group.save();

        return created(res, 'Goal created', {
            goalId: goal._id,
            title: goal.title,
            subjectIds: goal.subjectIds,
            metric: goal.metric,
            totalTarget: goal.totalTarget,
            deadline: goal.deadline,
            isActive: goal.isActive
        });
    } catch (err) { next(err); }
};

export const editGoal = async (req, res, next) => {
    try {
        const groupId = req.params.id;
        const group = await StudyGroup.findById(groupId);
        if (!group) return fail(res, 404, 'Group not found', 'NOT_FOUND');
        if (group.creator.toString() !== req.user.id) return fail(res, 403, 'Only creator can edit goal', 'FORBIDDEN');


        const goal = await GroupGoal.findOne({ _id: group.activeGoal, groupId: group._id, isActive: true });
        if (!goal) return fail(res, 404, 'Active goal not found', 'NOT_FOUND');


        const up = {};
        ['title', 'metric', 'totalTarget', 'deadline', 'frequency', 'startDate'].forEach(k => { if (req.body[k] !== undefined) up[k] = req.body[k]; });



        Object.assign(goal, up);
        await goal.save();
        return ok(res, 'Goal updated', { goalId: goal._id });
    } catch (err) { next(err); }
};