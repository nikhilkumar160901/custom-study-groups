import Joi from 'joi';


export const createGroupSchema = Joi.object({
    name: Joi.string().min(2).max(80).required(),
    members: Joi.array().items(Joi.string().email()).default([])
});


export const addMemberSchema = Joi.object({
    email: Joi.string().email().required()
});


export const addGoalSchema = Joi.object({
    title: Joi.string().min(3).max(140).required(),
    subjectIds: Joi.array().items(Joi.string()).min(1).required(),
    metric: Joi.string().valid('questionsSolved', 'timeSpent').default('questionsSolved'),
    totalTarget: Joi.number().integer().positive().required(),
    startDate: Joi.date().iso().default(() => new Date().toISOString()),
    deadline: Joi.date().iso().optional(),
    frequency: Joi.string().valid('once', 'daily', 'weekly').default('once')
});


export const activitySchema = Joi.object({
    questionId: Joi.string().required(),
    status: Joi.string().valid('solved', 'correct').required(),
    timeSpent: Joi.number().integer().min(0).default(0),
    timestamp: Joi.date().iso().default(() => new Date().toISOString())
});


export const leaderboardQuerySchema = Joi.object({
    metric: Joi.string().valid('solved', 'percentage', 'timeSpent').default('solved'),
    subject: Joi.string().optional(),
    timeWindow: Joi.string().valid('daily', 'weekly', 'all').default('all'),
    sort: Joi.string().valid('asc', 'desc').default('desc'),
    offset: Joi.number().integer().min(0).default(0),
    limit: Joi.number().integer().min(1).max(50).default(10)
});