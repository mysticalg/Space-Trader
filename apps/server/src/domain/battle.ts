import { DomainError } from "./DomainError.js";
import type {
  CombatAbilityTemplate,
  CombatService,
  CombatStatBlock,
  MonsterCombatProfile,
  NpcBattleCatalogEntry,
  NpcCombatantTemplate
} from "./combat.js";
import type { EconomyService } from "./economy.js";

export type BattleStatus = "active" | "won" | "lost" | "forfeited";
export type BattleActionKind = "basic_attack" | "ability";

interface BattleActorState {
  id: string;
  name: string;
  speciesCode: string;
  level: number;
  maxHealth: number;
  currentHealth: number;
  stats: CombatStatBlock;
  abilityCodes: string[];
}

export interface BattleLogEntry {
  turn: number;
  message: string;
}

export interface BattleSessionState {
  id: string;
  playerId: string;
  battleCode: string;
  battleName: string;
  monsterId: string;
  status: BattleStatus;
  turn: number;
  currentEnemyIndex: number;
  playerCombatant: BattleActorState;
  enemies: BattleActorState[];
  currentEnemy: BattleActorState;
  log: BattleLogEntry[];
  rewards:
    | {
        credits: number;
        itemCodes: string[];
        gearCodes: string[];
      }
    | null;
}

export interface StartBattleInput {
  playerId: string;
  battleCode: string;
  monsterId: string;
}

export interface ResolveBattleTurnInput {
  playerId: string;
  sessionId: string;
  action: BattleActionKind;
  abilityCode?: string;
}

interface InternalBattleSession {
  id: string;
  playerId: string;
  battle: NpcBattleCatalogEntry;
  monsterId: string;
  status: BattleStatus;
  turn: number;
  currentEnemyIndex: number;
  playerCombatant: BattleActorState;
  enemies: BattleActorState[];
  log: BattleLogEntry[];
  rewards:
    | {
        credits: number;
        itemCodes: string[];
        gearCodes: string[];
      }
    | null;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createBattleActorFromMonster(profile: MonsterCombatProfile): BattleActorState {
  return {
    id: profile.monsterId,
    name: profile.nickname ?? profile.speciesCode,
    speciesCode: profile.speciesCode,
    level: profile.level,
    maxHealth: profile.effectiveStats.health,
    currentHealth: profile.effectiveStats.health,
    stats: clone(profile.effectiveStats),
    abilityCodes: clone(profile.abilityCodes)
  };
}

function createBattleActorFromNpc(opponent: NpcCombatantTemplate): BattleActorState {
  return {
    id: opponent.code,
    name: opponent.callsign,
    speciesCode: opponent.speciesCode,
    level: opponent.level,
    maxHealth: opponent.stats.health,
    currentHealth: opponent.stats.health,
    stats: clone(opponent.stats),
    abilityCodes: clone(opponent.abilityCodes)
  };
}

function getBattleActionLabel(action: BattleActionKind, ability: CombatAbilityTemplate | null): string {
  if (action === "ability" && ability) {
    return ability.name;
  }

  return "Basic Attack";
}

function calculateAbilityDamageBonus(ability: CombatAbilityTemplate | null): number {
  if (!ability) {
    return 0;
  }

  return ability.effects
    .filter((effect) => effect.type === "damage")
    .reduce((total, effect) => total + effect.power, 0);
}

function calculateAbilityHealBonus(ability: CombatAbilityTemplate | null): number {
  if (!ability) {
    return 0;
  }

  return ability.effects
    .filter((effect) => effect.type === "heal")
    .reduce((total, effect) => total + effect.power, 0);
}

function calculateHitRoll(turn: number, actor: BattleActorState, target: BattleActorState): number {
  return (turn * 17 + actor.stats.speed + target.stats.evasion + actor.level) % 100;
}

function calculateCritRoll(turn: number, actor: BattleActorState): number {
  return (turn * 13 + actor.stats.skill + actor.stats.damage + actor.level) % 100;
}

export class BattleService {
  private readonly sessions = new Map<string, InternalBattleSession>();
  private nextSessionId = 1;

  constructor(
    private readonly combatService: CombatService,
    private readonly economyService: EconomyService
  ) {}

  getActiveBattleForPlayer(playerId: string): BattleSessionState | null {
    const session = Array.from(this.sessions.values()).find(
      (entry) => entry.playerId === playerId && entry.status === "active"
    );

    return session ? this.toPublicSession(session) : null;
  }

  startNpcBattle(input: StartBattleInput): BattleSessionState {
    const existingSession = this.getSessionForPlayer(input.playerId);
    if (existingSession && existingSession.status === "active") {
      throw new DomainError("Finish or forfeit the active battle before starting another one.");
    }

    const battle = this.combatService.getNpcBattleTemplateForPlayer(
      input.playerId,
      input.battleCode
    );
    const profile = this.combatService.getMonsterProfileForPlayer(
      input.playerId,
      input.monsterId
    );

    const session: InternalBattleSession = {
      id: `battle-session-${this.nextSessionId}`,
      playerId: input.playerId,
      battle,
      monsterId: input.monsterId,
      status: "active",
      turn: 1,
      currentEnemyIndex: 0,
      playerCombatant: createBattleActorFromMonster(profile),
      enemies: battle.opponents.map((opponent) => createBattleActorFromNpc(opponent)),
      log: [
        {
          turn: 1,
          message: `${profile.nickname ?? profile.speciesCode} enters ${battle.name}.`
        }
      ],
      rewards: null
    };
    this.nextSessionId += 1;
    this.sessions.set(session.id, session);
    return this.toPublicSession(session);
  }

  resolveTurn(input: ResolveBattleTurnInput): BattleSessionState {
    const session = this.getSessionOrThrow(input.playerId, input.sessionId);
    if (session.status !== "active") {
      throw new DomainError("Only active battles can resolve turns.");
    }

    const enemy = session.enemies[session.currentEnemyIndex];
    const playerActsFirst =
      session.playerCombatant.stats.speed >= enemy.stats.speed;
    const playerAbility =
      input.action === "ability" && input.abilityCode
        ? this.getAbilityForActor(session.playerCombatant, input.abilityCode)
        : null;

    if (playerActsFirst) {
      this.performAction(
        session,
        session.playerCombatant,
        enemy,
        input.action,
      playerAbility
    );
      const enemyDefeated = this.processEnemyDefeat(session);
      if (!enemyDefeated && session.status === "active") {
        this.performEnemyAction(session);
        this.processPlayerDefeat(session);
      }
    } else {
      this.performEnemyAction(session);
      this.processPlayerDefeat(session);
      if (session.status === "active") {
        this.performAction(
          session,
          session.playerCombatant,
          session.enemies[session.currentEnemyIndex],
          input.action,
          playerAbility
        );
        this.processEnemyDefeat(session);
      }
    }

    if (session.status === "active") {
      session.turn += 1;
    }

    return this.toPublicSession(session);
  }

  forfeitBattle(playerId: string, sessionId: string): BattleSessionState {
    const session = this.getSessionOrThrow(playerId, sessionId);
    if (session.status !== "active") {
      throw new DomainError("Only active battles can be forfeited.");
    }

    session.status = "forfeited";
    session.log.push({
      turn: session.turn,
      message: `${session.playerCombatant.name} disengages from the fight.`
    });
    return this.toPublicSession(session);
  }

  private performEnemyAction(session: InternalBattleSession) {
    const enemy = session.enemies[session.currentEnemyIndex];
    const enemyAbilityCode =
      enemy.abilityCodes[(session.turn - 1) % Math.max(1, enemy.abilityCodes.length)];
    const enemyAbility = this.getAbilityForActor(enemy, enemyAbilityCode);
    this.performAction(
      session,
      enemy,
      session.playerCombatant,
      "ability",
      enemyAbility
    );
  }

  private performAction(
    session: InternalBattleSession,
    attacker: BattleActorState,
    defender: BattleActorState,
    action: BattleActionKind,
    ability: CombatAbilityTemplate | null
  ) {
    const hitChance = Math.max(
      40,
      Math.min(98, attacker.stats.accuracy + attacker.stats.skill - defender.stats.evasion)
    );
    const hitRoll = calculateHitRoll(session.turn, attacker, defender);
    const actionLabel = getBattleActionLabel(action, ability);

    if (hitRoll >= hitChance) {
      session.log.push({
        turn: session.turn,
        message: `${attacker.name} uses ${actionLabel}, but it misses ${defender.name}.`
      });
      return;
    }

    const baseDamage =
      attacker.stats.damage +
      Math.floor(attacker.stats.skill * 0.8) +
      calculateAbilityDamageBonus(ability);
    const mitigation =
      Math.floor(defender.stats.deflection + defender.stats.resilience * 0.75);
    let damage = Math.max(6, baseDamage - mitigation);
    const critChance = Math.min(
      80,
      attacker.stats.critical_chance + Math.floor(attacker.stats.skill / 3)
    );
    const critRoll = calculateCritRoll(session.turn, attacker);
    const criticalHit = critRoll < critChance;
    if (criticalHit) {
      damage = Math.max(8, Math.floor((damage * attacker.stats.critical_hit) / 100));
    }

    defender.currentHealth = Math.max(0, defender.currentHealth - damage);
    const healAmount =
      calculateAbilityHealBonus(ability) + Math.floor((damage * attacker.stats.lifesteal) / 100);
    if (healAmount > 0) {
      attacker.currentHealth = Math.min(attacker.maxHealth, attacker.currentHealth + healAmount);
    }

    session.log.push({
      turn: session.turn,
      message: `${attacker.name} hits ${defender.name} with ${actionLabel} for ${damage} damage${criticalHit ? " (critical)" : ""}.`
    });

    if (healAmount > 0) {
      session.log.push({
        turn: session.turn,
        message: `${attacker.name} recovers ${healAmount} health.`
      });
    }
  }

  private processEnemyDefeat(session: InternalBattleSession): boolean {
    const enemy = session.enemies[session.currentEnemyIndex];
    if (enemy.currentHealth > 0) {
      return false;
    }

    session.log.push({
      turn: session.turn,
      message: `${enemy.name} is defeated.`
    });

    if (session.currentEnemyIndex < session.enemies.length - 1) {
      session.currentEnemyIndex += 1;
      const nextEnemy = session.enemies[session.currentEnemyIndex];
      session.log.push({
        turn: session.turn,
        message: `${nextEnemy.name} enters the battle.`
      });
      return true;
    }

    session.status = "won";
    session.rewards = this.grantBattleRewards(session);
    session.log.push({
      turn: session.turn,
      message: `${session.playerCombatant.name} wins ${session.battle.name}.`
    });
    return true;
  }

  private processPlayerDefeat(session: InternalBattleSession) {
    if (session.playerCombatant.currentHealth > 0) {
      return;
    }

    session.status = "lost";
    session.log.push({
      turn: session.turn,
      message: `${session.playerCombatant.name} has been knocked out.`
    });
  }

  private grantBattleRewards(session: InternalBattleSession) {
    this.economyService.grantCredits(
      session.playerId,
      session.battle.rewards.credits
    );
    const itemCodes = Array.from(
      new Set([
        ...session.battle.rewards.guaranteedItemCodes.slice(0, 1),
        ...session.battle.rewards.possibleIngredientCodes.slice(0, 1)
      ])
    );
    for (const itemCode of itemCodes) {
      this.economyService.grantInventoryItem(
        session.playerId,
        itemCode,
        1,
        `Battle reward from ${session.battle.code}.`
      );
    }

    const gearCodes: string[] = [];
    if (session.battle.isMajorBossBattle) {
      const bonusGearCode =
        session.battle.planetCode === "ashen-reach"
          ? "cinder-lance-blade"
          : session.battle.planetCode === "verdant-halo"
            ? "mist-signal-charm"
            : "dockside-focus-core";
      this.economyService.grantGear(
        session.playerId,
        bonusGearCode,
        `Major boss reward from ${session.battle.code}.`
      );
      gearCodes.push(bonusGearCode);
    }

    return {
      credits: session.battle.rewards.credits,
      itemCodes,
      gearCodes
    };
  }

  private getAbilityForActor(actor: BattleActorState, abilityCode: string) {
    if (!actor.abilityCodes.includes(abilityCode)) {
      throw new DomainError(`${actor.name} cannot use ability ${abilityCode}.`);
    }

    return this.combatService.getAbilityTemplate(abilityCode);
  }

  private getSessionForPlayer(playerId: string): InternalBattleSession | null {
    return (
      Array.from(this.sessions.values()).find((entry) => entry.playerId === playerId) ??
      null
    );
  }

  private getSessionOrThrow(playerId: string, sessionId: string): InternalBattleSession {
    const session = this.sessions.get(sessionId);
    if (!session || session.playerId !== playerId) {
      throw new DomainError(`Unknown battle session: ${sessionId}`, 404);
    }

    return session;
  }

  private toPublicSession(session: InternalBattleSession): BattleSessionState {
    return {
      id: session.id,
      playerId: session.playerId,
      battleCode: session.battle.code,
      battleName: session.battle.name,
      monsterId: session.monsterId,
      status: session.status,
      turn: session.turn,
      currentEnemyIndex: session.currentEnemyIndex,
      playerCombatant: clone(session.playerCombatant),
      enemies: clone(session.enemies),
      currentEnemy: clone(session.enemies[session.currentEnemyIndex]),
      log: clone(session.log.slice(-12)),
      rewards: session.rewards ? clone(session.rewards) : null
    };
  }
}

export function createBattleService(
  combatService: CombatService,
  economyService: EconomyService
): BattleService {
  return new BattleService(combatService, economyService);
}
