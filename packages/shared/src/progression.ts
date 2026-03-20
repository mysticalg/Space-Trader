export const MAX_PLAYER_LEVEL = 60;

const BASE_LEVEL_XP = 100;
const LINEAR_LEVEL_XP = 65;
const QUADRATIC_LEVEL_XP = 35;

export function getXpToNextPlayerLevel(level: number): number {
  if (level < 1 || level >= MAX_PLAYER_LEVEL) {
    return 0;
  }

  const adjustedLevel = level - 1;
  return Math.floor(
    BASE_LEVEL_XP +
      adjustedLevel * LINEAR_LEVEL_XP +
      adjustedLevel * adjustedLevel * QUADRATIC_LEVEL_XP
  );
}

export function getTotalXpRequiredForPlayerLevel(level: number): number {
  if (level <= 1) {
    return 0;
  }

  const cappedLevel = Math.min(level, MAX_PLAYER_LEVEL);
  let totalXp = 0;

  for (let currentLevel = 1; currentLevel < cappedLevel; currentLevel += 1) {
    totalXp += getXpToNextPlayerLevel(currentLevel);
  }

  return totalXp;
}

export function getPlayerLevelFromXp(totalXp: number): number {
  if (totalXp <= 0) {
    return 1;
  }

  let level = 1;

  while (
    level < MAX_PLAYER_LEVEL &&
    totalXp >= getTotalXpRequiredForPlayerLevel(level + 1)
  ) {
    level += 1;
  }

  return level;
}
