import { FormEvent, useEffect, useRef, useState } from "react";
import {
  apiRequest,
  type AuthSessionPayload,
  type BattleSession,
  type BattleSessionPayload,
  type CombatStatePayload,
  type CraftingStatePayload,
  type EconomyStatePayload,
  type FactionStatePayload,
  type GeneralChatPayload,
  type HealthPayload,
  type PrivateChatPayload,
  type TravelStatePayload
} from "./api";
import {
  createGame,
  type SpaceTraderGameController
} from "./game/createGame";
import type { GameScreen } from "./game/presentation";

const screenDefinitions: Array<{
  id: GameScreen;
  label: string;
  title: string;
  summary: string;
}> = [
  {
    id: "dock",
    label: "Dock",
    title: "Port Meridian Command Deck",
    summary: "Hub services, crew status, and starter-world operations."
  },
  {
    id: "travel",
    label: "Travel",
    title: "Route Plotter",
    summary: "See unlocked worlds and the current planet gate ladder."
  },
  {
    id: "arena",
    label: "Arena",
    title: "Arena Broadcast",
    summary: "Launch battles, manage turns, and tune monsters for combat."
  },
  {
    id: "workshop",
    label: "Workshop",
    title: "Factory And Galley",
    summary: "Forge weapons, equip loadouts, and cook from ship stores."
  },
  {
    id: "cargo",
    label: "Cargo",
    title: "Cargo Manifest",
    summary: "Track monsters, inventory drops, and trade-ready gear."
  },
  {
    id: "comms",
    label: "Comms",
    title: "Signal Relay",
    summary: "Use general chat and private messages like an in-world comms panel."
  }
];

const starterPlanets = [
  {
    code: "port-meridian",
    name: "Port Meridian",
    gate: "Open",
    minLevel: 1,
    note: "Starter hub and social center",
    authorityFactionCode: "meridian-trade-union",
    authorityFactionName: "Meridian Trade Union"
  },
  {
    code: "ashen-reach",
    name: "Ashen Reach",
    gate: "Level 4",
    minLevel: 4,
    note: "Arena-heavy world with better gear drops",
    authorityFactionCode: "ashen-foundry-league",
    authorityFactionName: "Ashen Foundry League"
  },
  {
    code: "verdant-halo",
    name: "Verdant Halo",
    gate: "Level 7",
    minLevel: 7,
    note: "Wild hunting zone for rare specimens",
    authorityFactionCode: "halo-wardens",
    authorityFactionName: "Halo Wardens"
  }
];

const DEFAULT_API_BASE =
  typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname || "127.0.0.1"}:4000`
    : "http://127.0.0.1:4000";

function readSessionStorage(key: string): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.sessionStorage.getItem(key);
}

function writeSessionStorage(key: string, value: string | null) {
  if (typeof window === "undefined") {
    return;
  }

  if (value == null) {
    window.sessionStorage.removeItem(key);
    return;
  }

  window.sessionStorage.setItem(key, value);
}

function formatTimestamp(value: string | null | undefined): string {
  if (!value) {
    return "Unknown";
  }

  return new Date(value).toLocaleString();
}

function formatCodeList(values: string[]): string {
  if (values.length === 0) {
    return "None";
  }

  return values.join(", ");
}

function formatRatio(current: number, max: number): string {
  if (max <= 0) {
    return "0%";
  }

  return `${Math.max(0, Math.min(100, (current / max) * 100))}%`;
}

function formatTradeShift(multiplier: number): string {
  const difference = Math.round(Math.abs((multiplier - 1) * 100));
  if (difference === 0) {
    return "0%";
  }

  return `${multiplier < 1 ? "-" : "+"}${difference}%`;
}

export default function App() {
  const gameHostRef = useRef<HTMLDivElement | null>(null);
  const gameControllerRef = useRef<SpaceTraderGameController | null>(null);

  const [activeScreen, setActiveScreen] = useState<GameScreen>("dock");
  const [apiBaseUrl, setApiBaseUrl] = useState(
    () => readSessionStorage("space-trader-api-base") ?? DEFAULT_API_BASE
  );
  const [token, setToken] = useState(() => readSessionStorage("space-trader-token"));
  const [session, setSession] = useState<AuthSessionPayload["session"] | null>(null);
  const [health, setHealth] = useState<HealthPayload | null>(null);
  const [economy, setEconomy] = useState<EconomyStatePayload | null>(null);
  const [combat, setCombat] = useState<CombatStatePayload | null>(null);
  const [battleSession, setBattleSession] = useState<BattleSession | null>(null);
  const [crafting, setCrafting] = useState<CraftingStatePayload | null>(null);
  const [faction, setFaction] = useState<FactionStatePayload | null>(null);
  const [travelState, setTravelState] = useState<TravelStatePayload | null>(null);
  const [generalChat, setGeneralChat] = useState<GeneralChatPayload | null>(null);
  const [privateChat, setPrivateChat] = useState<PrivateChatPayload | null>(null);
  const [username, setUsername] = useState(
    () => readSessionStorage("space-trader-username") ?? "captain-aria"
  );
  const [password, setPassword] = useState("Dockside#123");
  const [selectedMonsterId, setSelectedMonsterId] = useState("monster-1");
  const [selectedBattleCode, setSelectedBattleCode] = useState("");
  const [selectedFactionCode, setSelectedFactionCode] = useState("commercial");
  const [selectedTravelPlanetCode, setSelectedTravelPlanetCode] = useState("port-meridian");
  const [marketAssetType, setMarketAssetType] = useState<"item" | "gear" | "monster">("item");
  const [marketAssetId, setMarketAssetId] = useState("");
  const [marketQuantity, setMarketQuantity] = useState("1");
  const [marketPrice, setMarketPrice] = useState("150");
  const [generalMessage, setGeneralMessage] = useState(
    "Dockside traders: buying forged weapons and fresh ingredients."
  );
  const [privateTarget, setPrivateTarget] = useState("player-2");
  const [privateMessage, setPrivateMessage] = useState(
    "Meet me in the dock market after this arena run."
  );
  const [status, setStatus] = useState("Command deck standing by for server sync.");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!gameHostRef.current) {
      return;
    }

    const controller = createGame(gameHostRef.current);
    gameControllerRef.current = controller;

    return () => {
      controller.destroy();
      gameControllerRef.current = null;
    };
  }, []);

  async function loadHealth(currentApiBaseUrl: string) {
    const payload = await apiRequest<HealthPayload>(currentApiBaseUrl, "/health");
    setHealth(payload);
  }

  async function refreshAuthenticatedState(activeToken: string, targetPlayerId: string) {
    const [
      sessionPayload,
      combatPayload,
      activeBattlePayload,
      economyPayload,
      craftingPayload,
      factionPayload,
      travelPayload,
      generalChatPayload,
      privateChatPayload
    ] = await Promise.all([
      apiRequest<AuthSessionPayload>(apiBaseUrl, "/api/auth/session", {
        token: activeToken
      }),
      apiRequest<CombatStatePayload>(apiBaseUrl, "/api/combat/state", {
        token: activeToken
      }),
      apiRequest<BattleSessionPayload>(apiBaseUrl, "/api/battles/active", {
        token: activeToken
      }),
      apiRequest<EconomyStatePayload>(apiBaseUrl, "/api/economy/state", {
        token: activeToken
      }),
      apiRequest<CraftingStatePayload>(apiBaseUrl, "/api/crafting/state", {
        token: activeToken
      }),
      apiRequest<FactionStatePayload>(apiBaseUrl, "/api/factions/state", {
        token: activeToken
      }),
      apiRequest<TravelStatePayload>(apiBaseUrl, "/api/travel/state", {
        token: activeToken
      }),
      apiRequest<GeneralChatPayload>(apiBaseUrl, "/api/chat/general", {
        token: activeToken
      }),
      apiRequest<PrivateChatPayload>(
        apiBaseUrl,
        `/api/chat/private/${targetPlayerId}`,
        {
          token: activeToken
        }
      )
    ]);

    setSession(sessionPayload.session);
    setCombat(combatPayload);
    setBattleSession((currentSession) => {
      if (activeBattlePayload.session) {
        return activeBattlePayload.session;
      }

      return currentSession && currentSession.status !== "active"
        ? currentSession
        : null;
    });
    setEconomy(economyPayload);
    setCrafting(craftingPayload);
    setFaction(factionPayload);
    setTravelState(travelPayload);
    setGeneralChat(generalChatPayload);
    setPrivateChat(privateChatPayload);
    setStatus(
      `Linked to ${sessionPayload.session.username} at ${formatTimestamp(new Date().toISOString())}.`
    );
  }

  async function refreshAll(activeToken = token, targetPlayerId = privateTarget) {
    if (!activeToken) {
      await loadHealth(apiBaseUrl);
      return;
    }

    await Promise.all([
      loadHealth(apiBaseUrl),
      refreshAuthenticatedState(activeToken, targetPlayerId)
    ]);
  }

  useEffect(() => {
    writeSessionStorage("space-trader-api-base", apiBaseUrl);
    void loadHealth(apiBaseUrl).catch((loadError: unknown) => {
      const message =
        loadError instanceof Error ? loadError.message : "Could not reach the server.";
      setError(message);
    });
  }, [apiBaseUrl]);

  useEffect(() => {
    if (!token) {
      setSession(null);
      setCombat(null);
      setBattleSession(null);
      setEconomy(null);
      setCrafting(null);
      setFaction(null);
      setTravelState(null);
      setGeneralChat(null);
      setPrivateChat(null);
      return;
    }

    void refreshAuthenticatedState(token, privateTarget).catch((refreshError: unknown) => {
      const message =
        refreshError instanceof Error ? refreshError.message : "Session refresh failed.";
      setError(message);
    });
  }, [apiBaseUrl, privateTarget, token]);

  useEffect(() => {
    const firstMonsterId = combat?.state.monsterProfiles[0]?.monsterId;
    if (!firstMonsterId) {
      return;
    }

    const hasSelectedMonster = combat.state.monsterProfiles.some(
      (monster) => monster.monsterId === selectedMonsterId
    );
    if (!hasSelectedMonster) {
      setSelectedMonsterId(firstMonsterId);
    }
  }, [combat, selectedMonsterId]);

  useEffect(() => {
    const firstBattleCode = combat?.state.featuredBattles[0]?.code;
    if (!firstBattleCode) {
      return;
    }

    const hasSelectedBattle = combat.state.featuredBattles.some(
      (battle) => battle.code === selectedBattleCode
    );
    if (!hasSelectedBattle) {
      setSelectedBattleCode(firstBattleCode);
    }
  }, [combat, selectedBattleCode]);

  useEffect(() => {
    const firstPlanetCode = travelState?.planets[0]?.code;
    if (!firstPlanetCode) {
      return;
    }

    const hasSelectedPlanet = travelState.planets.some(
      (planet) => planet.code === selectedTravelPlanetCode
    );
    if (!hasSelectedPlanet) {
      setSelectedTravelPlanetCode(firstPlanetCode);
    }
  }, [selectedTravelPlanetCode, travelState]);

  useEffect(() => {
    const firstFactionCode = faction?.state.availablePlayerFactions[0]?.code;
    if (!firstFactionCode) {
      return;
    }

    const hasSelectedFaction = faction.state.availablePlayerFactions.some(
      (entry) => entry.code === selectedFactionCode
    );
    if (!hasSelectedFaction) {
      setSelectedFactionCode(firstFactionCode);
    }
  }, [faction, selectedFactionCode]);

  const currentPlayerId = session?.playerId ?? null;
  const ownedMonsters =
    currentPlayerId == null || economy == null
      ? []
      : economy.state.monsters.filter((monster) => monster.ownerPlayerId === currentPlayerId);
  const ownedGear =
    currentPlayerId == null || economy == null
      ? []
      : economy.state.gear.filter((gear) => gear.ownerPlayerId === currentPlayerId);
  const ownedInventoryItems =
    currentPlayerId == null || economy == null
      ? []
      : economy.state.inventoryItems.filter((item) => item.playerId === currentPlayerId);
  const activeMonsterProfile =
    combat?.state.monsterProfiles.find((monster) => monster.monsterId === selectedMonsterId) ??
    combat?.state.monsterProfiles[0] ??
    null;
  const selectedBattle =
    combat?.state.featuredBattles.find((battle) => battle.code === selectedBattleCode) ??
    combat?.state.featuredBattles[0] ??
    null;
  const craftableRecipes = (crafting?.state.recipes ?? []).filter((recipe) => recipe.craftableNow);
  const screenMeta =
    screenDefinitions.find((screen) => screen.id === activeScreen) ?? screenDefinitions[0];
  const isBattleActive = battleSession?.status === "active";
  const ownedItemOptions = ownedInventoryItems.filter(
    (item) => item.quantity - item.reservedQuantity > 0
  );
  const marketAssetOptions =
    marketAssetType === "item"
      ? ownedItemOptions.map((item) => ({
          id: item.id,
          label: `${item.itemCode} | ${item.quantity - item.reservedQuantity} available`
        }))
      : marketAssetType === "gear"
        ? ownedGear
            .filter((gear) => gear.inventoryStatus === "stored")
            .map((gear) => ({
              id: gear.id,
              label: `${gear.gearCode} | ${gear.slot}`
            }))
        : ownedMonsters
            .filter((monster) => monster.inventoryStatus === "stored")
            .map((monster) => ({
              id: monster.id,
              label: `${monster.nickname ?? monster.speciesCode} | L${monster.level}`
            }));
  const activeListings =
    economy?.state.marketListings
      .filter((listing) => listing.status === "active")
      .slice()
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt)) ?? [];
  const marketListingsForPlayer = activeListings.filter(
    (listing) => listing.sellerPlayerId !== currentPlayerId
  );
  const ownMarketListings = activeListings.filter(
    (listing) => listing.sellerPlayerId === currentPlayerId
  );
  const currentPlanet =
    travelState?.planets.find((planet) => planet.isCurrent) ??
    starterPlanets.find(
      (planet) => planet.code === (combat?.state.player.currentPlanetCode ?? "port-meridian")
    ) ??
    starterPlanets[0];
  const factionState = faction?.state ?? null;
  const currentTradeTerms =
    factionState?.currentPlanetTradeTerms ??
    travelState?.currentPlanetTradeTerms ??
    combat?.tradeTerms ??
    crafting?.tradeTerms ??
    economy?.tradeTerms ??
    null;
  const selectedPlayerFaction =
    factionState?.availablePlayerFactions.find((entry) => entry.code === selectedFactionCode) ??
    null;
  const needsFactionSelection = Boolean(session && factionState?.canSelectFaction);
  const leadingReputations = (factionState?.reputations ?? []).slice(0, 3);
  const generalMessages = (generalChat?.messages ?? []).slice(-5).reverse();
  const privateMessages = (privateChat?.messages ?? []).slice(-5).reverse();

  useEffect(() => {
    const firstAssetId = marketAssetOptions[0]?.id ?? "";
    if (!firstAssetId) {
      setMarketAssetId("");
      return;
    }

    const hasSelectedAsset = marketAssetOptions.some((option) => option.id === marketAssetId);
    if (!hasSelectedAsset) {
      setMarketAssetId(firstAssetId);
    }
  }, [marketAssetId, marketAssetOptions]);

  useEffect(() => {
    if (!gameControllerRef.current) {
      return;
    }

    gameControllerRef.current.updatePresentation({
      screen: activeScreen,
      playerName: session?.username ?? "Guest Trader",
      currentPlanet: combat?.state.player.currentPlanetCode ?? "port-meridian",
      playerLevel: combat?.state.player.playerLevel ?? 1,
      credits: combat?.state.player.credits ?? 0,
      battleName: battleSession?.battleName ?? selectedBattle?.name ?? null,
      battleStatus: battleSession?.status ?? "standby",
      playerHealthRatio: battleSession
        ? battleSession.playerCombatant.currentHealth / battleSession.playerCombatant.maxHealth
        : 1,
      enemyHealthRatio: battleSession
        ? battleSession.currentEnemy.currentHealth / battleSession.currentEnemy.maxHealth
        : 1,
      selectedMonsterName:
        activeMonsterProfile?.nickname ?? activeMonsterProfile?.speciesCode ?? null,
      cargoCount: ownedMonsters.length + ownedInventoryItems.length,
      gearCount: ownedGear.length,
      recipeName: craftableRecipes[0]?.name ?? crafting?.state.recipes[0]?.name ?? null,
      destinationName: currentPlanet.name,
      signalCount: generalMessages.length
    });
  }, [
    activeMonsterProfile?.nickname,
    activeMonsterProfile?.speciesCode,
    activeScreen,
    battleSession?.battleName,
    battleSession?.currentEnemy.currentHealth,
    battleSession?.currentEnemy.maxHealth,
    battleSession?.playerCombatant.currentHealth,
    battleSession?.playerCombatant.maxHealth,
    battleSession?.status,
    combat?.state.player.credits,
    combat?.state.player.currentPlanetCode,
    combat?.state.player.playerLevel,
    craftableRecipes,
    crafting?.state.recipes,
    currentPlanet.name,
    generalMessages.length,
    ownedGear.length,
    ownedInventoryItems.length,
    ownedMonsters.length,
    selectedBattle?.name,
    session?.username
  ]);

  async function runAction(actionLabel: string, action: () => Promise<void>) {
    setBusy(true);
    setError(null);

    try {
      await action();
      setStatus(actionLabel);
    } catch (actionError) {
      const message =
        actionError instanceof Error ? actionError.message : "Action failed.";
      setError(message);
      setStatus("The command deck hit an error. Check the console readout.");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await runAction(`Signed in as ${username}.`, async () => {
      const payload = await apiRequest<AuthSessionPayload>(apiBaseUrl, "/api/auth/login", {
        method: "POST",
        body: {
          username,
          password
        }
      });

      setToken(payload.session.token);
      setSession(payload.session);
      writeSessionStorage("space-trader-token", payload.session.token);
      writeSessionStorage("space-trader-username", username);
      await refreshAuthenticatedState(payload.session.token, privateTarget);
    });
  }

  async function handleLogout() {
    if (!token) {
      return;
    }

    await runAction("Signed out from the online prototype.", async () => {
      await apiRequest<void>(apiBaseUrl, "/api/auth/logout", {
        method: "POST",
        token
      });

      setToken(null);
      setSession(null);
      setCombat(null);
      setBattleSession(null);
      setEconomy(null);
      setCrafting(null);
      setFaction(null);
      setTravelState(null);
      setGeneralChat(null);
      setPrivateChat(null);
      writeSessionStorage("space-trader-token", null);
    });
  }

  async function handleFactionSelect(factionCode: string) {
    if (!token) {
      return;
    }

    await runAction(`Registered with the ${factionCode} charter.`, async () => {
      await apiRequest(apiBaseUrl, "/api/factions/select", {
        method: "POST",
        token,
        body: {
          factionCode
        }
      });
      await refreshAll(token, privateTarget);
    });
  }

  function renderArenaOperations() {
    return (
      <>
        <p className="section-label">Arena Controls</p>
        <h2 className="panel-title">Battle Prep</h2>

        {combat?.state.monsterProfiles.length ? (
          <>
            <label className="form-field">
              <span>Monster</span>
              <select
                className="input"
                value={selectedMonsterId}
                onChange={(event) => setSelectedMonsterId(event.target.value)}
              >
                {combat.state.monsterProfiles.map((monster) => (
                  <option key={monster.monsterId} value={monster.monsterId}>
                    {monster.nickname ?? monster.speciesCode} | L{monster.level}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span>Battle Queue</span>
              <select
                className="input"
                value={selectedBattleCode}
                onChange={(event) => setSelectedBattleCode(event.target.value)}
              >
                {combat.state.featuredBattles.map((battle) => (
                  <option key={battle.code} value={battle.code}>
                    {battle.name} | {battle.encounterType} | L{battle.recommendedPlayerLevel}
                  </option>
                ))}
              </select>
            </label>

            <div className="button-grid">
              <button
                className="action-button"
                disabled={busy || !token || !selectedBattle || !activeMonsterProfile || isBattleActive}
                type="button"
                onClick={() => {
                  if (!token || !selectedBattle || !activeMonsterProfile) {
                    return;
                  }

                  void runAction(`Launched ${selectedBattle.name}.`, async () => {
                    const payload = await apiRequest<BattleSessionPayload>(
                      apiBaseUrl,
                      "/api/battles/start",
                      {
                        method: "POST",
                        token,
                        body: {
                          battleCode: selectedBattle.code,
                          monsterId: activeMonsterProfile.monsterId
                        }
                      }
                    );
                    setBattleSession(payload.session);
                    await refreshAll(token, privateTarget);
                  });
                }}
              >
                Launch Battle
              </button>
              <button
                className="action-button action-button-secondary"
                disabled={busy || !token || !battleSession || battleSession.status !== "active"}
                type="button"
                onClick={() => {
                  if (!token || !battleSession) {
                    return;
                  }

                  void runAction(`Forfeited ${battleSession.battleName}.`, async () => {
                    const payload = await apiRequest<BattleSessionPayload>(
                      apiBaseUrl,
                      `/api/battles/${battleSession.id}/forfeit`,
                      {
                        method: "POST",
                        token,
                        body: {}
                      }
                    );
                    setBattleSession(payload.session);
                    await refreshAll(token, privateTarget);
                  });
                }}
              >
                Forfeit
              </button>
            </div>

            {activeMonsterProfile ? (
              <div className="console-card">
                <strong>{activeMonsterProfile.nickname ?? activeMonsterProfile.speciesCode}</strong>
                <p>
                  Damage {activeMonsterProfile.effectiveStats.damage} | Speed{" "}
                  {activeMonsterProfile.effectiveStats.speed} | Health{" "}
                  {activeMonsterProfile.effectiveStats.health}
                </p>
                <p>
                  Gear:{" "}
                  {activeMonsterProfile.equippedGear.length
                    ? activeMonsterProfile.equippedGear
                        .map((gear) => `${gear.gearCode} (${gear.slot})`)
                        .join(", ")
                    : "No equipped items"}
                </p>
              </div>
            ) : null}

            {currentTradeTerms ? (
              <div className="console-card">
                <strong>Skill Shop Terms</strong>
                <p>
                  {currentTradeTerms.authorityFactionName} |{" "}
                  {formatTradeShift(currentTradeTerms.skillShopPriceMultiplier)}
                </p>
                <p>
                  Standing {currentTradeTerms.standingScore} | Trust {currentTradeTerms.trustScore}
                </p>
              </div>
            ) : null}

            <div className="subsection">
              <p className="section-label">Skill Shop</p>
              <div className="data-list">
                {(activeMonsterProfile?.availableUpgrades ?? []).slice(0, 5).map((upgrade) => (
                  <div key={upgrade.code} className="data-row">
                    <div>
                      <strong>{upgrade.displayName}</strong>
                      <p>
                        Rank {upgrade.currentRank}/{upgrade.maxRanks} | Next{" "}
                        {upgrade.nextRankCreditCost ?? "Maxed"}
                      </p>
                    </div>
                    <button
                      className="ghost-button"
                      disabled={
                        busy ||
                        !token ||
                        !upgrade.availableNow ||
                        !activeMonsterProfile ||
                        needsFactionSelection
                      }
                      type="button"
                      onClick={() => {
                        if (!token || !activeMonsterProfile) {
                          return;
                        }

                        void runAction(`Upgraded ${upgrade.displayName}.`, async () => {
                          await apiRequest(apiBaseUrl, "/api/combat/skill-shop/purchase", {
                            method: "POST",
                            token,
                            body: {
                              monsterId: activeMonsterProfile.monsterId,
                              upgradeCode: upgrade.code
                            }
                          });
                          await refreshAll(token, privateTarget);
                        });
                      }}
                    >
                      {needsFactionSelection
                        ? "Choose Faction"
                        : upgrade.availableNow
                          ? "Buy"
                          : upgrade.blockedReason ?? "Locked"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <p className="empty-copy">Sign in to unlock arena controls.</p>
        )}
      </>
    );
  }

  function renderWorkshopOperations() {
    return (
      <>
        <p className="section-label">Workshop Control</p>
        <h2 className="panel-title">Forge And Equip</h2>

        {combat?.state.monsterProfiles.length ? (
          <label className="form-field">
            <span>Equip To Monster</span>
            <select
              className="input"
              value={selectedMonsterId}
              onChange={(event) => setSelectedMonsterId(event.target.value)}
            >
              {combat.state.monsterProfiles.map((monster) => (
                <option key={monster.monsterId} value={monster.monsterId}>
                  {monster.nickname ?? monster.speciesCode}
                </option>
              ))}
            </select>
          </label>
        ) : null}

        {currentTradeTerms ? (
          <div className="console-card">
            <strong>Factory And Galley Terms</strong>
            <p>
              {currentTradeTerms.authorityFactionName} |{" "}
              {formatTradeShift(currentTradeTerms.craftingPriceMultiplier)}
            </p>
            <p>
              Negotiation {currentTradeTerms.negotiationRating} | Tier{" "}
              {currentTradeTerms.reputationTier}
            </p>
          </div>
        ) : null}

        <div className="subsection">
          <p className="section-label">Recipes</p>
          <div className="data-list">
            {(crafting?.state.recipes ?? []).map((recipe) => (
              <div key={recipe.code} className="data-row">
                <div>
                  <strong>{recipe.name}</strong>
                  <p>
                    {recipe.stationType} | {recipe.outputQuantity}x {recipe.outputCode}
                  </p>
                </div>
                <button
                  className="ghost-button"
                  disabled={busy || !token || !recipe.craftableNow || needsFactionSelection}
                  type="button"
                  onClick={() => {
                    if (!token) {
                      return;
                    }

                    void runAction(`Crafted ${recipe.outputCode}.`, async () => {
                      await apiRequest(apiBaseUrl, `/api/crafting/recipes/${recipe.code}/craft`, {
                        method: "POST",
                        token
                      });
                      await refreshAll(token, privateTarget);
                    });
                  }}
                >
                  {needsFactionSelection
                    ? "Choose Faction"
                    : recipe.craftableNow
                      ? "Craft"
                      : "Blocked"}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="subsection">
          <p className="section-label">Gear Rack</p>
          <div className="data-list">
            {ownedGear.map((gear) => (
              <div key={gear.id} className="data-row">
                <div>
                  <strong>{gear.gearCode}</strong>
                  <p>
                    {gear.slot} | {gear.inventoryStatus}
                    {gear.equippedMonsterId ? ` | ${gear.equippedMonsterId}` : ""}
                  </p>
                </div>
                {gear.inventoryStatus === "equipped" ? (
                  <button
                    className="ghost-button"
                    disabled={busy || !token}
                    type="button"
                    onClick={() => {
                      if (!token) {
                        return;
                      }

                      void runAction(`Unequipped ${gear.gearCode}.`, async () => {
                        await apiRequest(apiBaseUrl, "/api/equipment/unequip", {
                          method: "POST",
                          token,
                          body: {
                            gearInstanceId: gear.id
                          }
                        });
                        await refreshAll(token, privateTarget);
                      });
                    }}
                  >
                    Unequip
                  </button>
                ) : (
                  <button
                    className="ghost-button"
                    disabled={busy || !token || !activeMonsterProfile}
                    type="button"
                    onClick={() => {
                      if (!token || !activeMonsterProfile) {
                        return;
                      }

                      void runAction(`Equipped ${gear.gearCode}.`, async () => {
                        await apiRequest(apiBaseUrl, "/api/equipment/equip", {
                          method: "POST",
                          token,
                          body: {
                            monsterId: activeMonsterProfile.monsterId,
                            gearInstanceId: gear.id
                          }
                        });
                        await refreshAll(token, privateTarget);
                      });
                    }}
                  >
                    Equip
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  function renderCommsOperations() {
    return (
      <>
        <p className="section-label">Signal Console</p>
        <h2 className="panel-title">Transmit</h2>

        <label className="form-field">
          <span>General Broadcast</span>
          <input
            className="input"
            value={generalMessage}
            onChange={(event) => setGeneralMessage(event.target.value)}
          />
        </label>
        <button
          className="action-button"
          disabled={busy || !token || generalMessage.trim() === ""}
          type="button"
          onClick={() => {
            if (!token) {
              return;
            }

            void runAction("Posted to general chat.", async () => {
              await apiRequest(apiBaseUrl, "/api/chat/general/messages", {
                method: "POST",
                token,
                body: {
                  message: generalMessage
                }
              });
              await refreshAll(token, privateTarget);
            });
          }}
        >
          Send Broadcast
        </button>

        <div className="subsection">
          <label className="form-field">
            <span>Private Target</span>
            <input
              className="input"
              value={privateTarget}
              onChange={(event) => setPrivateTarget(event.target.value)}
            />
          </label>
          <label className="form-field">
            <span>Direct Message</span>
            <input
              className="input"
              value={privateMessage}
              onChange={(event) => setPrivateMessage(event.target.value)}
            />
          </label>
          <button
            className="action-button action-button-secondary"
            disabled={busy || !token || privateMessage.trim() === ""}
            type="button"
            onClick={() => {
              if (!token) {
                return;
              }

              void runAction(`Sent a private message to ${privateTarget}.`, async () => {
                await apiRequest(apiBaseUrl, "/api/chat/private/messages", {
                  method: "POST",
                  token,
                  body: {
                    recipientPlayerId: privateTarget,
                    message: privateMessage
                  }
                });
                await refreshAll(token, privateTarget);
              });
            }}
          >
            Send Direct
          </button>
        </div>
      </>
    );
  }

  function renderOperationsPanel() {
    switch (activeScreen) {
      case "arena":
        return renderArenaOperations();
      case "workshop":
        return renderWorkshopOperations();
      case "comms":
        return renderCommsOperations();
      case "travel":
        return (
          <>
            <p className="section-label">Route Summary</p>
            <h2 className="panel-title">Plot Course</h2>
            <label className="form-field">
              <span>Destination</span>
              <select
                className="input"
                value={selectedTravelPlanetCode}
                onChange={(event) => setSelectedTravelPlanetCode(event.target.value)}
              >
                {(travelState?.planets ?? starterPlanets).map((planet) => (
                  <option key={planet.code} value={planet.code}>
                    {planet.name} | L{planet.minLevel}
                    {"isCurrent" in planet && planet.isCurrent ? " | Current" : ""}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="action-button"
              disabled={
                busy ||
                !token ||
                !selectedTravelPlanetCode ||
                isBattleActive ||
                currentPlanet.code === selectedTravelPlanetCode
              }
              type="button"
              onClick={() => {
                if (!token || !selectedTravelPlanetCode) {
                  return;
                }

                const destination =
                  travelState?.planets.find((planet) => planet.code === selectedTravelPlanetCode) ??
                  starterPlanets.find((planet) => planet.code === selectedTravelPlanetCode);

                void runAction(
                  `Plotted a course to ${destination?.name ?? selectedTravelPlanetCode}.`,
                  async () => {
                    await apiRequest(apiBaseUrl, "/api/travel/plot-course", {
                      method: "POST",
                      token,
                      body: {
                        planetCode: selectedTravelPlanetCode
                      }
                    });
                    await refreshAll(token, privateTarget);
                  }
                );
              }}
            >
              Travel Now
            </button>
            {currentTradeTerms ? (
              <div className="console-card">
                <strong>{currentTradeTerms.authorityFactionName}</strong>
                <p>
                  Buy rates {formatTradeShift(currentTradeTerms.buyPriceMultiplier)} | Broker fee{" "}
                  {currentTradeTerms.marketBrokerFeePercent}%
                </p>
                <p>{currentTradeTerms.summary}</p>
              </div>
            ) : null}
            <div className="data-list">
              {(travelState?.planets ?? starterPlanets).map((planet) => {
                const planetNote =
                  starterPlanets.find((entry) => entry.code === planet.code)?.note ??
                  "Flight corridor information pending.";
                const unlocked =
                  "isUnlocked" in planet
                    ? planet.isUnlocked
                    : (combat?.state.player.playerLevel ?? 1) >= planet.minLevel;
                return (
                  <div key={planet.code} className="data-row">
                    <div>
                      <strong>{planet.name}</strong>
                      <p>
                        {planetNote}
                        {"authorityFactionName" in planet
                          ? ` | ${planet.authorityFactionName}`
                          : ""}
                      </p>
                    </div>
                    <span
                      className={`inline-pill ${
                        unlocked || ("isCurrent" in planet && planet.isCurrent)
                          ? "inline-pill-live"
                          : ""
                      }`}
                    >
                      {"isCurrent" in planet && planet.isCurrent
                        ? "Current"
                        : unlocked
                          ? "Unlocked"
                          : "blockedReason" in planet && planet.blockedReason
                            ? planet.blockedReason
                            : starterPlanets.find((entry) => entry.code === planet.code)?.gate ??
                              "Locked"}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="list-note">
              Local authorities now change market and shop terms, so route choice matters before
              you spend credits.
            </p>
          </>
        );
      case "cargo":
        return (
          <>
            <p className="section-label">Trade Inventory</p>
            <h2 className="panel-title">Market Terminal</h2>
            {currentTradeTerms ? (
              <div className="console-card">
                <strong>Broker Terms</strong>
                <p>
                  {currentTradeTerms.authorityFactionName} | Listing fee{" "}
                  {currentTradeTerms.marketBrokerFeePercent}% | Purchase fee{" "}
                  {currentTradeTerms.marketPurchaseFeePercent}%
                </p>
                <p>
                  Negotiation {currentTradeTerms.negotiationRating} | Sell rates{" "}
                  {formatTradeShift(currentTradeTerms.sellPriceMultiplier)}
                </p>
              </div>
            ) : null}
            <label className="form-field">
              <span>Asset Type</span>
              <select
                className="input"
                value={marketAssetType}
                onChange={(event) =>
                  setMarketAssetType(event.target.value as "item" | "gear" | "monster")
                }
              >
                <option value="item">Item Stack</option>
                <option value="gear">Gear</option>
                <option value="monster">Monster</option>
              </select>
            </label>
            <label className="form-field">
              <span>Owned Asset</span>
              <select
                className="input"
                value={marketAssetId}
                onChange={(event) => setMarketAssetId(event.target.value)}
              >
                {marketAssetOptions.length ? (
                  marketAssetOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))
                ) : (
                  <option value="">No eligible assets</option>
                )}
              </select>
            </label>
            {marketAssetType === "item" ? (
              <label className="form-field">
                <span>Quantity</span>
                <input
                  className="input"
                  inputMode="numeric"
                  value={marketQuantity}
                  onChange={(event) => setMarketQuantity(event.target.value)}
                />
              </label>
            ) : null}
            <label className="form-field">
              <span>Fixed Price</span>
              <input
                className="input"
                inputMode="numeric"
                value={marketPrice}
                onChange={(event) => setMarketPrice(event.target.value)}
              />
            </label>
            <button
              className="action-button"
              disabled={
                busy ||
                !token ||
                !marketAssetId ||
                Number(marketPrice) <= 0 ||
                needsFactionSelection
              }
              type="button"
              onClick={() => {
                if (!token || !marketAssetId) {
                  return;
                }

                const listingBody =
                  marketAssetType === "item"
                    ? {
                        assetType: "item",
                        inventoryItemId: marketAssetId,
                        listedQuantity: Math.max(1, Number(marketQuantity) || 1),
                        fixedPriceCredits: Math.max(1, Number(marketPrice) || 1)
                      }
                    : marketAssetType === "gear"
                      ? {
                          assetType: "gear",
                          gearInstanceId: marketAssetId,
                          fixedPriceCredits: Math.max(1, Number(marketPrice) || 1)
                        }
                      : {
                          assetType: "monster",
                          monsterInstanceId: marketAssetId,
                          fixedPriceCredits: Math.max(1, Number(marketPrice) || 1)
                        };

                void runAction("Created a market listing.", async () => {
                  await apiRequest(apiBaseUrl, "/api/market/listings", {
                    method: "POST",
                    token,
                    body: listingBody
                  });
                  await refreshAll(token, privateTarget);
                });
              }}
            >
              {needsFactionSelection ? "Choose Faction" : "Create Listing"}
            </button>
            <div className="subsection">
              <p className="section-label">Your Live Listings</p>
              <div className="data-list">
                {ownMarketListings.length ? (
                  ownMarketListings.map((listing) => (
                    <div key={listing.id} className="data-row">
                      <div>
                        <strong>{listing.assetType}</strong>
                        <p>
                          Price {listing.fixedPriceCredits ?? listing.buyoutPriceCredits ?? 0} |{" "}
                          {listing.id}
                        </p>
                      </div>
                      <button
                        className="ghost-button"
                        disabled={busy || !token}
                        type="button"
                        onClick={() => {
                          if (!token) {
                            return;
                          }

                          void runAction("Cancelled a market listing.", async () => {
                            await apiRequest(
                              apiBaseUrl,
                              `/api/market/listings/${listing.id}/cancel`,
                              {
                                method: "POST",
                                token,
                                body: {}
                              }
                            );
                            await refreshAll(token, privateTarget);
                          });
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="empty-copy">No active listings yet.</p>
                )}
              </div>
            </div>
          </>
        );
      case "dock":
      default:
        return (
          <>
            <p className="section-label">Hub Services</p>
            <h2 className="panel-title">
              {needsFactionSelection ? "Choose A Starting Faction" : "Faction Standing"}
            </h2>
            <div className="console-card">
              <strong>{session?.username ?? "Guest Trader"}</strong>
              <p>
                Planet {currentPlanet.name} | Faction{" "}
                {factionState?.player.factionName ?? "Unaligned"}
              </p>
              <p>
                Battle-ready monsters {combat?.state.monsterProfiles.length ?? 0} | Standing{" "}
                {currentTradeTerms?.standingScore ?? 50}
              </p>
            </div>
            {needsFactionSelection ? (
              <>
                {selectedPlayerFaction ? (
                  <div className="console-card">
                    <strong>{selectedPlayerFaction.name}</strong>
                    <p>{selectedPlayerFaction.description}</p>
                    <p>Perks: {selectedPlayerFaction.perks.join(", ")}</p>
                    <p>Pressure points: {selectedPlayerFaction.pressurePoints.join(", ")}</p>
                  </div>
                ) : null}
                <div className="data-list">
                  {factionState?.availablePlayerFactions.map((entry) => (
                    <div key={entry.code} className="data-row">
                      <div>
                        <strong>{entry.name}</strong>
                        <p>{entry.description}</p>
                      </div>
                      <button
                        className="ghost-button"
                        disabled={busy || !token}
                        type="button"
                        onClick={() => {
                          setSelectedFactionCode(entry.code);
                          void handleFactionSelect(entry.code);
                        }}
                      >
                        Join
                      </button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="data-list">
                {leadingReputations.map((entry) => (
                  <div key={entry.factionCode} className="data-row">
                    <div>
                      <strong>{entry.factionName}</strong>
                      <p>
                        {entry.reputationTier} | Standing {entry.standingScore} | Trust{" "}
                        {entry.trustScore}
                      </p>
                    </div>
                    <span className="inline-pill">{formatTradeShift(entry.buyPriceMultiplier)}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        );
    }
  }

  function renderCenterPanel() {
    switch (activeScreen) {
      case "arena":
        return (
          <>
            <p className="section-label">Combat Feed</p>
            <h2 className="panel-title">{battleSession?.battleName ?? selectedBattle?.name ?? "Arena standby"}</h2>

            {battleSession ? (
              <>
                <div className="telemetry-grid">
                  <article className="telemetry-card">
                    <span>Your Monster</span>
                    <strong>{battleSession.playerCombatant.name}</strong>
                    <p>
                      L{battleSession.playerCombatant.level} | Damage{" "}
                      {battleSession.playerCombatant.stats.damage} | Speed{" "}
                      {battleSession.playerCombatant.stats.speed}
                    </p>
                    <div className="meter-track">
                      <div
                        className="meter-fill meter-fill-player"
                        style={{
                          width: formatRatio(
                            battleSession.playerCombatant.currentHealth,
                            battleSession.playerCombatant.maxHealth
                          )
                        }}
                      />
                    </div>
                    <p>
                      HP {battleSession.playerCombatant.currentHealth}/
                      {battleSession.playerCombatant.maxHealth}
                    </p>
                  </article>

                  <article className="telemetry-card">
                    <span>Current Enemy</span>
                    <strong>{battleSession.currentEnemy.name}</strong>
                    <p>
                      L{battleSession.currentEnemy.level} | Damage{" "}
                      {battleSession.currentEnemy.stats.damage} | Speed{" "}
                      {battleSession.currentEnemy.stats.speed}
                    </p>
                    <div className="meter-track">
                      <div
                        className="meter-fill meter-fill-enemy"
                        style={{
                          width: formatRatio(
                            battleSession.currentEnemy.currentHealth,
                            battleSession.currentEnemy.maxHealth
                          )
                        }}
                      />
                    </div>
                    <p>
                      HP {battleSession.currentEnemy.currentHealth}/
                      {battleSession.currentEnemy.maxHealth}
                    </p>
                  </article>
                </div>

                <div className="chip-cloud">
                  <span className="chip">Turn {battleSession.turn}</span>
                  <span className="chip">
                    Enemy {battleSession.currentEnemyIndex + 1}/{battleSession.enemies.length}
                  </span>
                  <span className="chip">Status {battleSession.status}</span>
                </div>

                <div className="button-grid">
                  <button
                    className="action-button"
                    disabled={busy || !token || battleSession.status !== "active"}
                    type="button"
                    onClick={() => {
                      if (!token || !battleSession) {
                        return;
                      }

                      void runAction("Resolved a basic attack turn.", async () => {
                        const payload = await apiRequest<BattleSessionPayload>(
                          apiBaseUrl,
                          `/api/battles/${battleSession.id}/turns`,
                          {
                            method: "POST",
                            token,
                            body: {
                              action: "basic_attack"
                            }
                          }
                        );
                        setBattleSession(payload.session);
                        await refreshAll(token, privateTarget);
                      });
                    }}
                  >
                    Basic Attack
                  </button>

                  {battleSession.playerCombatant.abilityCodes.map((abilityCode) => (
                    <button
                      key={abilityCode}
                      className="action-button action-button-secondary"
                      disabled={busy || !token || battleSession.status !== "active"}
                      type="button"
                      onClick={() => {
                        if (!token || !battleSession) {
                          return;
                        }

                        void runAction(`Resolved ${abilityCode}.`, async () => {
                          const payload = await apiRequest<BattleSessionPayload>(
                            apiBaseUrl,
                            `/api/battles/${battleSession.id}/turns`,
                            {
                              method: "POST",
                              token,
                              body: {
                                action: "ability",
                                abilityCode
                              }
                            }
                          );
                          setBattleSession(payload.session);
                          await refreshAll(token, privateTarget);
                        });
                      }}
                    >
                      {abilityCode}
                    </button>
                  ))}
                </div>

                {battleSession.rewards ? (
                  <div className="console-card">
                    <strong>Battle Rewards</strong>
                    <p>Credits {battleSession.rewards.credits}</p>
                    <p>Items {formatCodeList(battleSession.rewards.itemCodes)}</p>
                    <p>Gear {formatCodeList(battleSession.rewards.gearCodes)}</p>
                  </div>
                ) : null}

                <div className="feed-list">
                  {battleSession.log
                    .slice()
                    .reverse()
                    .map((entry, index) => (
                      <article key={`${entry.turn}-${index}`} className="feed-entry">
                        <strong>Turn {entry.turn}</strong>
                        <p>{entry.message}</p>
                      </article>
                    ))}
                </div>
              </>
            ) : (
              <div className="console-card">
                <strong>{selectedBattle?.name ?? "Arena standby"}</strong>
                <p>
                  Commander {selectedBattle?.npcCommanderName ?? "None selected"} | Reward{" "}
                  {selectedBattle?.rewards.credits ?? 0} credits
                </p>
                <p>
                  Guaranteed drops:{" "}
                  {selectedBattle
                    ? formatCodeList(selectedBattle.rewards.guaranteedItemCodes)
                    : "None"}
                </p>
              </div>
            )}
          </>
        );
      case "workshop":
        return (
          <>
            <p className="section-label">Workshop Queue</p>
            <h2 className="panel-title">Recipes And Loadouts</h2>
            <div className="feed-list">
              {(crafting?.state.recipes ?? []).map((recipe) => (
                <article key={recipe.code} className="feed-entry">
                  <strong>{recipe.name}</strong>
                  <p>
                    {recipe.stationType} | Cost {recipe.creditCost} credits | Output{" "}
                    {recipe.outputQuantity}x {recipe.outputCode}
                  </p>
                  <p>
                    Missing:{" "}
                    {recipe.missingIngredients.length
                      ? recipe.missingIngredients
                          .map((ingredient) => `${ingredient.quantity} ${ingredient.itemCode}`)
                          .join(", ")
                      : "Ready to craft"}
                  </p>
                </article>
              ))}
            </div>
          </>
        );
      case "cargo":
        return (
          <>
            <p className="section-label">Market Feed</p>
            <h2 className="panel-title">Listings And Cargo</h2>
            <div className="split-columns">
              <div className="feed-list">
                {marketListingsForPlayer.length ? (
                  marketListingsForPlayer.map((listing) => (
                    <article key={listing.id} className="feed-entry">
                      <strong>{listing.assetType} listing</strong>
                      <p>
                        Price {listing.fixedPriceCredits ?? listing.buyoutPriceCredits ?? 0} | Seller{" "}
                        {listing.sellerPlayerId}
                      </p>
                      <small>{formatTimestamp(listing.createdAt)}</small>
                      <div className="button-grid">
                        <button
                          className="ghost-button"
                          disabled={busy || !token || needsFactionSelection}
                          type="button"
                          onClick={() => {
                            if (!token) {
                              return;
                            }

                            void runAction("Purchased a market listing.", async () => {
                              await apiRequest(
                                apiBaseUrl,
                                `/api/market/listings/${listing.id}/purchase`,
                                {
                                  method: "POST",
                                  token,
                                  body: {}
                                }
                              );
                              await refreshAll(token, privateTarget);
                            });
                          }}
                        >
                          {needsFactionSelection ? "Choose Faction" : "Buy Listing"}
                        </button>
                      </div>
                    </article>
                  ))
                ) : (
                  <article className="feed-entry">
                    <strong>No public listings</strong>
                    <p>Create a listing from the terminal on the right to seed the market.</p>
                  </article>
                )}
              </div>
              <div className="feed-list">
                {ownedInventoryItems.map((item) => (
                  <article key={item.id} className="feed-entry">
                    <strong>{item.itemCode}</strong>
                    <p>
                      Qty {item.quantity} | Reserved {item.reservedQuantity}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          </>
        );
      case "comms":
        return (
          <>
            <p className="section-label">Channel Traffic</p>
            <h2 className="panel-title">General And Direct Messages</h2>
            <div className="split-columns">
              <div className="feed-list">
                {generalMessages.map((message) => (
                  <article key={message.id} className="feed-entry">
                    <strong>{message.senderUsername}</strong>
                    <p>{message.message}</p>
                    <small>{formatTimestamp(message.createdAt)}</small>
                  </article>
                ))}
              </div>
              <div className="feed-list">
                {privateMessages.map((message) => (
                  <article key={message.id} className="feed-entry">
                    <strong>
                      {message.senderUsername} to {message.recipientUsername}
                    </strong>
                    <p>{message.message}</p>
                    <small>{formatTimestamp(message.createdAt)}</small>
                  </article>
                ))}
              </div>
            </div>
          </>
        );
      case "travel":
        return (
          <>
            <p className="section-label">Flight Board</p>
            <h2 className="panel-title">Planet Access</h2>
            <div className="feed-list">
              {(travelState?.planets ?? starterPlanets).map((planet) => {
                const planetNote =
                  starterPlanets.find((entry) => entry.code === planet.code)?.note ??
                  "Flight corridor information pending.";
                const unlocked =
                  "isUnlocked" in planet
                    ? planet.isUnlocked
                    : (combat?.state.player.playerLevel ?? 1) >= planet.minLevel;
                return (
                  <article key={planet.code} className="feed-entry">
                    <strong>{planet.name}</strong>
                    <p>
                      {planetNote}
                      {"authorityFactionName" in planet
                        ? ` | Authority ${planet.authorityFactionName}`
                        : ""}
                    </p>
                    {"buyPriceMultiplier" in planet ? (
                      <p>
                        Local buy rates {formatTradeShift(planet.buyPriceMultiplier)} | Broker fee{" "}
                        {planet.marketBrokerFeePercent}%
                      </p>
                    ) : null}
                    <small>
                      {"isCurrent" in planet && planet.isCurrent
                        ? "Current location"
                        : unlocked
                          ? "Route available"
                          : "blockedReason" in planet && planet.blockedReason
                            ? planet.blockedReason
                            : `Requires level ${planet.minLevel}`}
                    </small>
                  </article>
                );
              })}
            </div>
            {currentTradeTerms ? (
              <div className="console-card">
                <strong>Current Authority Mood</strong>
                <p>
                  {currentTradeTerms.authorityFactionName} | {currentTradeTerms.reputationTier}
                </p>
                <p>{currentTradeTerms.summary}</p>
              </div>
            ) : null}
          </>
        );
      case "dock":
      default:
        return (
          <>
            <p className="section-label">Dock Briefing</p>
            <h2 className="panel-title">Current Crew Status</h2>
            <div className="summary-matrix">
              <article className="summary-tile">
                <span>Planet</span>
                <strong>{currentPlanet.name}</strong>
              </article>
              <article className="summary-tile">
                <span>Faction</span>
                <strong>{factionState?.player.factionName ?? "Unaligned"}</strong>
              </article>
              <article className="summary-tile">
                <span>Monsters</span>
                <strong>{ownedMonsters.length}</strong>
              </article>
              <article className="summary-tile">
                <span>Negotiation</span>
                <strong>{currentTradeTerms?.negotiationRating ?? 50}</strong>
              </article>
            </div>
            {currentTradeTerms ? (
              <div className="console-card">
                <strong>{currentTradeTerms.authorityFactionName}</strong>
                <p>
                  Standing {currentTradeTerms.standingScore} | Trust{" "}
                  {currentTradeTerms.trustScore} | Broker fee{" "}
                  {currentTradeTerms.marketBrokerFeePercent}%
                </p>
                <p>{currentTradeTerms.summary}</p>
              </div>
            ) : null}
            <div className="feed-list">
              {(leadingReputations.length
                ? leadingReputations
                : (factionState?.reputations ?? [])
              ).map((entry) => (
                <article key={entry.factionCode} className="feed-entry">
                  <strong>{entry.factionName}</strong>
                  <p>{entry.summary}</p>
                  <small>
                    {entry.reputationTier} | Standing {entry.standingScore} | Trust{" "}
                    {entry.trustScore}
                  </small>
                </article>
              ))}
            </div>
          </>
        );
    }
  }

  function renderSignalPanel() {
    return (
      <>
        <p className="section-label">Live Feed</p>
        <h2 className="panel-title">Server Signals</h2>
        <div className="chip-cloud">
          <span className="chip">API {apiBaseUrl}</span>
          <span className="chip">
            Auth {health?.auth.loginRequired ? "Required" : "Open"}
          </span>
          <span className="chip">
            Persistence {health?.status === "ok" ? "Online Only" : "Checking"}
          </span>
          <span className="chip">Battle {battleSession?.status ?? "standby"}</span>
          <span className="chip">
            Faction {factionState?.player.factionName ?? "Unaligned"}
          </span>
        </div>
        <p className="status-copy">{status}</p>
        {error ? <p className="error-copy">{error}</p> : null}
        {currentTradeTerms ? (
          <div className="console-card">
            <strong>{currentTradeTerms.authorityFactionName}</strong>
            <p>{currentTradeTerms.summary}</p>
          </div>
        ) : null}
        <div className="feed-list">
          {generalMessages.length ? (
            generalMessages.map((message) => (
              <article key={message.id} className="feed-entry">
                <strong>{message.senderUsername}</strong>
                <p>{message.message}</p>
              </article>
            ))
          ) : (
            <article className="feed-entry">
              <strong>System Note</strong>
              <p>Sign in to stream live chat, battle state, inventory, and crafting data.</p>
            </article>
          )}
        </div>
      </>
    );
  }

  return (
    <div className="bridge-shell">
      <header className="panel-card deck-header">
        <div>
          <p className="deck-eyebrow">Space Trader Command Deck</p>
          <h1>Cross planets, battle monsters, and run the ship from one live bridge.</h1>
          <p className="deck-copy">
            The prototype now behaves like a game command deck: screen switching, animated
            scene graphics, and system panels for battle, crafting, cargo, travel, and chat.
          </p>
        </div>

        <div className="summary-matrix">
          <article className="summary-tile">
            <span>Connection</span>
            <strong>{health?.status === "ok" ? "Linked" : "Checking"}</strong>
          </article>
          <article className="summary-tile">
            <span>Planet</span>
            <strong>{currentPlanet.name}</strong>
          </article>
          <article className="summary-tile">
            <span>Credits</span>
            <strong>{combat?.state.player.credits ?? "--"}</strong>
          </article>
          <article className="summary-tile">
            <span>Faction</span>
            <strong>{factionState?.player.factionName ?? "Unaligned"}</strong>
          </article>
          <article className="summary-tile">
            <span>Battle</span>
            <strong>{battleSession?.status ?? "standby"}</strong>
          </article>
        </div>
      </header>

      <div className="command-grid">
        <aside className="command-rail">
          <section className="panel-card">
            <p className="section-label">Ship Screens</p>
            <div className="nav-list">
              {screenDefinitions.map((screen) => (
                <button
                  key={screen.id}
                  className={`nav-button ${activeScreen === screen.id ? "nav-button-active" : ""}`}
                  type="button"
                  onClick={() => setActiveScreen(screen.id)}
                >
                  <strong>{screen.label}</strong>
                  <span>{screen.summary}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="panel-card">
            <p className="section-label">Pilot Uplink</p>
            <h2 className="panel-title">Server Login</h2>

            <form className="stack-form" onSubmit={handleLogin}>
              <label className="form-field">
                <span>API Base URL</span>
                <input
                  className="input"
                  value={apiBaseUrl}
                  onChange={(event) => setApiBaseUrl(event.target.value)}
                />
              </label>

              <label className="form-field">
                <span>Username</span>
                <input
                  className="input"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              </label>

              <label className="form-field">
                <span>Password</span>
                <input
                  className="input"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>

              <div className="button-grid">
                <button className="action-button" disabled={busy} type="submit">
                  {busy ? "Working..." : "Log In"}
                </button>
                <button
                  className="action-button action-button-secondary"
                  disabled={busy || !token}
                  type="button"
                  onClick={() => {
                    void runAction("Refreshed live server state.", async () => {
                      if (!token) {
                        return;
                      }

                      await refreshAll(token, privateTarget);
                    });
                  }}
                >
                  Refresh
                </button>
                <button
                  className="action-button action-button-ghost"
                  disabled={busy || !token}
                  type="button"
                  onClick={() => {
                    void handleLogout();
                  }}
                >
                  Log Out
                </button>
              </div>
            </form>

            <div className="console-card">
              <strong>{session?.username ?? "Offline"}</strong>
              <p>Expires {formatTimestamp(session?.expiresAt)}</p>
              <p>Backend {health?.auth.loginRequired ? "Login Required" : "Open Access"}</p>
            </div>
          </section>
        </aside>

        <section className="viewport-column">
          <section className="panel-card viewport-panel">
            <div className="viewport-header">
              <div>
                <p className="section-label">{screenMeta.label}</p>
                <h2 className="panel-title">{screenMeta.title}</h2>
                <p className="panel-copy">{screenMeta.summary}</p>
              </div>
              <span className={`inline-pill ${session ? "inline-pill-live" : ""}`}>
                {session ? "Server Linked" : "Prototype Shell"}
              </span>
            </div>

            <div className="scene-stage" ref={gameHostRef} />

            <div className="hud-ribbon">
              <span className="hud-chip">Captain {session?.username ?? "Guest"}</span>
              <span className="hud-chip">Planet {currentPlanet.name}</span>
              <span className="hud-chip">Level {combat?.state.player.playerLevel ?? 1}</span>
              <span className="hud-chip">Credits {combat?.state.player.credits ?? 0}</span>
              <span className="hud-chip">Battle {battleSession?.status ?? "standby"}</span>
            </div>
          </section>

          <div className="support-grid">
            <section className="panel-card">{renderCenterPanel()}</section>
            <section className="panel-card">{renderSignalPanel()}</section>
          </div>
        </section>

        <aside className="operations-column">
          <section className="panel-card operations-panel">{renderOperationsPanel()}</section>
        </aside>
      </div>
    </div>
  );
}
