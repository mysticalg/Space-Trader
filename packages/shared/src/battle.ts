export type BattleStatus = "active" | "won" | "lost" | "forfeited";
export type BattleActionKind = "basic_attack" | "ability";

export interface BattleActorSnapshot {
  id: string;
  name: string;
  speciesCode: string;
  level: number;
  maxHealth: number;
  currentHealth: number;
  stats: Record<string, number>;
  abilityCodes: string[];
}

export interface BattleSessionSnapshot {
  id: string;
  playerId: string;
  battleCode: string;
  battleName: string;
  monsterId: string;
  status: BattleStatus;
  turn: number;
  currentEnemyIndex: number;
  playerCombatant: BattleActorSnapshot;
  enemies: BattleActorSnapshot[];
  currentEnemy: BattleActorSnapshot;
  log: Array<{
    turn: number;
    message: string;
  }>;
  rewards: {
    credits: number;
    itemCodes: string[];
    gearCodes: string[];
  } | null;
}

export interface StartBattleRequest {
  battleCode: string;
  monsterId: string;
}

export interface ResolveBattleTurnRequest {
  action: BattleActionKind;
  abilityCode?: string;
}
