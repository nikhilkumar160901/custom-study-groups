export const leaderboardKey = ({ groupId, goalId, metric, subject, timeWindow, sort, offset, limit }) =>
    `lb:${groupId}:${goalId}:${metric}:${subject || 'all'}:${timeWindow}:${sort}:${offset}:${limit}`;


export const progressKey = ({ groupId, goalId, timeWindow = 'goal' }) =>
    `prog:${groupId}:${goalId}:${timeWindow}`;