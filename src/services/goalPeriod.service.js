export function getCurrentPeriod(goal) {
    const start = new Date(goal.startDate);
    const now = new Date();


    if (goal.frequency === 'once') {
        const end = new Date(goal.deadline);
        return { periodStart: start, periodEnd: end };
    }

    const msInDay = 24 * 60 * 60 * 1000;
    if (goal.frequency === 'daily') {
        const daysSince = Math.floor((now - start) / msInDay);
        const periodStart = new Date(start.getTime() + daysSince * msInDay);
        const periodEnd = new Date(periodStart.getTime() + msInDay - 1);
        return { periodStart, periodEnd };
    }
    if (goal.frequency === 'weekly') {
        const msInWeek = 7 * msInDay;
        const weeksSince = Math.floor((now - start) / msInWeek);
        const periodStart = new Date(start.getTime() + weeksSince * msInWeek);
        const periodEnd = new Date(periodStart.getTime() + msInWeek - 1);
        return { periodStart, periodEnd };
    }

    return { periodStart: start, periodEnd: goal.deadline ? new Date(goal.deadline) : new Date() };
}

export function isWithinGoalWindow(goal, ts) {
    const { periodStart, periodEnd } = getCurrentPeriod(goal);
    const t = new Date(ts);
    return t >= periodStart && t <= periodEnd;
}