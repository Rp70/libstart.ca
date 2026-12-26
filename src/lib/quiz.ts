/** 0 beginner, 1 learner, 2 explorer, 3 expert. Same thresholds as the earlier quiz. */
export const level = (percent: number): number => (percent >= 80 ? 3 : percent >= 60 ? 2 : percent >= 40 ? 1 : 0);
