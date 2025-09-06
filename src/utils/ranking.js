export function denseRank(sortedItems, scoreField) {
    let lastScore = null; let rank = 0;
    return sortedItems.map((item, idx) => {
        if (lastScore === null || item[scoreField] !== lastScore) {
            rank = idx + 1;
            lastScore = item[scoreField];
        }
        return { ...item, rank };
    });
}