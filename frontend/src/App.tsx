import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNexus } from "./hooks/useNexus";
import type { Mood, Faction, Creature } from "./hooks/useNexus";
import CreatureRenderer from "./components/creatures/CreatureRenderer";
import PrimeCreature from "./components/creatures/PrimeCreature";
import StatsBar from "./components/StatsBar";
import ArenaBackground from "./components/ArenaBackground";
import Achievements from "./components/Achievements";
import TauntsFeed from "./components/TauntsFeed";
import BountyPanel from "./components/BountyPanel";
import Shockwave from "./components/Shockwave";
import ProgressPanel from "./components/ProgressPanel";
import BattlePanel from "./components/BattlePanel";
import "./App.css";

const MOOD_CONFIG: Record<Mood, { label: string; color: string; glow: string }> = {
  SLEEPING:  { label: "Sleeping",  color: "#6366f1", glow: "#6366f144" },
  HAPPY:     { label: "Happy",     color: "#22c55e", glow: "#22c55e44" },
  ENERGIZED: { label: "Energized", color: "#eab308", glow: "#eab30844" },
  SCARED:    { label: "Scared",    color: "#ef4444", glow: "#ef444444" },
  EXCITED:   { label: "Excited",   color: "#a855f7", glow: "#a855f744" },
  EVOLVING:  { label: "Evolving",  color: "#06b6d4", glow: "#06b6d444" },
};

const FACTION_CONFIG: Record<Faction, { color: string; bg: string; border: string; icon: string; label: string }> = {
  BLUE:  { color: "#3b82f6", bg: "#1e3a5f22", border: "#3b82f644", icon: "❄️", label: "Frost" },
  RED:   { color: "#ef4444", bg: "#5f1e1e22", border: "#ef444444", icon: "🔥", label: "Inferno" },
  GREEN: { color: "#22c55e", bg: "#1e5f2a22", border: "#22c55e44", icon: "🌿", label: "Forest" },
  GOLD:  { color: "#eab308", bg: "#5f4e1e22", border: "#eab30844", icon: "⚙️", label: "Construct" },
};

function CreatureCard({ creature, size = 120, showName = true, onClick }: {
  creature: Creature; size?: number; showName?: boolean; onClick?: () => void;
}) {
  const faction = FACTION_CONFIG[creature.faction];
  const mood    = MOOD_CONFIG[creature.mood];
  return (
    <div
      className="creature-card"
      onClick={onClick}
      style={{ cursor: onClick ? "pointer" : "default", borderColor: faction.border, background: faction.bg, boxShadow: `0 0 20px ${mood.glow}` }}
    >
      <CreatureRenderer faction={creature.faction} mood={creature.mood} size={size} />
      {showName && (
        <div className="creature-card-info">
          <span className="creature-card-name">{creature.name}</span>
          <span className="creature-card-meta" style={{ color: faction.color }}>
            {faction.icon} {faction.label} · Lvl {creature.level}
          </span>
          <div className="mini-energy-bar">
            <div className="mini-energy-fill" style={{ width: `${creature.energy}%`, background: faction.color }} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const {
    account, creature, god, factionStats, allCreatures,
    arenaEvents, taunts, achievements, isRegistered, loading,
    totalEvents, shockwaveTrigger, shockwaveType,
    connectWallet, registerCreature, feedGod, train,
    pokeRival, placeBounty, challengeBattle, acceptBattle, claimQuest,
    myBattles, FACTIONS,
  } = useNexus();

  const [creatureName,  setCreatureName]  = useState("");
  const [activeTab,     setActiveTab]     = useState<"arena" | "faction" | "taunts" | "events">("arena");
  const [selectedRival, setSelectedRival] = useState<string | null>(null);
  const [tauntMsg,      setTauntMsg]      = useState("");

  const allNames: Record<string, string> = Object.fromEntries(
    allCreatures.map(c => [c.owner.toLowerCase(), c.name])
  );

  const rivals = allCreatures.filter(c =>
    c.owner.toLowerCase() !== account?.toLowerCase() &&
    creature && c.faction !== creature.faction
  );

  return (
    <div className="app">
      <ArenaBackground />

      {/* HEADER */}
      <header className="header">
        <div className="logo">🌌 NEXUS</div>
        <div className="header-right">
          <div className="network-badge">🟢 Somnia Testnet</div>
          {account ? (
            <div className="wallet-badge">{account.slice(0, 6)}...{account.slice(-4)}</div>
          ) : (
            <button className="connect-btn" onClick={connectWallet}>Connect Wallet</button>
          )}
        </div>
      </header>

      <StatsBar
        creatureCount={allCreatures.length}
        lastEvent={god?.lastEvent || "genesis"}
        totalEvents={totalEvents}
      />

      {/* SPLASH */}
      {!account && (
        <div className="splash">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" as const }}
            className="splash-creatures"
          >
            <div style={{ transform: "translateY(-10px)" }}>
              <svg width="80" height="88" viewBox="0 0 100 110">
                <ellipse cx="50" cy="65" rx="28" ry="32" fill="#1e3a6e" stroke="#3b82f6" strokeWidth="1.5"/>
                <ellipse cx="50" cy="65" rx="16" ry="18" fill="#3b82f6" opacity="0.4"/>
                <polygon points="35,38 30,20 38,35" fill="#3b82f6"/><polygon points="50,33 50,12 55,32" fill="#60a5fa"/><polygon points="65,38 70,20 62,35" fill="#3b82f6"/>
                <ellipse cx="42" cy="60" rx="5" ry="6" fill="#0f172a"/><ellipse cx="58" cy="60" rx="5" ry="6" fill="#0f172a"/>
                <ellipse cx="43" cy="58" rx="2.5" ry="3" fill="#60a5fa"/><ellipse cx="59" cy="58" rx="2.5" ry="3" fill="#60a5fa"/>
              </svg>
            </div>
            <div style={{ transform: "translateY(10px)" }}>
              <svg width="80" height="88" viewBox="0 0 100 110">
                <ellipse cx="50" cy="65" rx="26" ry="30" fill="#5f1e1e" stroke="#ef4444" strokeWidth="1.5"/>
                <ellipse cx="50" cy="65" rx="15" ry="17" fill="#ef4444" opacity="0.5"/>
                <path d="M 34 42 Q 25 20 30 15 Q 32 25 38 38 Z" fill="#dc2626"/>
                <path d="M 66 42 Q 75 20 70 15 Q 68 25 62 38 Z" fill="#dc2626"/>
                <ellipse cx="41" cy="59" rx="5.5" ry="5" fill="#1a0000"/><ellipse cx="59" cy="59" rx="5.5" ry="5" fill="#1a0000"/>
                <ellipse cx="42" cy="58" rx="2.5" ry="2.5" fill="#ef4444"/><ellipse cx="60" cy="58" rx="2.5" ry="2.5" fill="#ef4444"/>
              </svg>
            </div>
            <div style={{ transform: "translateY(-10px)" }}>
              <svg width="80" height="88" viewBox="0 0 100 110">
                <ellipse cx="50" cy="66" rx="27" ry="31" fill="#1a3d20" stroke="#22c55e" strokeWidth="1.5"/>
                <ellipse cx="50" cy="66" rx="15" ry="18" fill="#22c55e" opacity="0.35"/>
                <path d="M 25 48 Q 15 30 22 25 Q 28 35 32 45 Z" fill="#16a34a"/>
                <path d="M 75 48 Q 85 30 78 25 Q 72 35 68 45 Z" fill="#16a34a"/>
                <ellipse cx="41" cy="61" rx="5.5" ry="6" fill="#052e16"/><ellipse cx="59" cy="61" rx="5.5" ry="6" fill="#052e16"/>
                <ellipse cx="42" cy="60" rx="2.5" ry="3" fill="#22c55e"/><ellipse cx="60" cy="60" rx="2.5" ry="3" fill="#22c55e"/>
              </svg>
            </div>
            <div style={{ transform: "translateY(10px)" }}>
              <svg width="80" height="88" viewBox="0 0 100 110">
                <rect x="24" y="42" width="52" height="50" rx="10" fill="#3d2a00" stroke="#eab308" strokeWidth="1.5"/>
                <rect x="30" y="48" width="40" height="36" rx="7" fill="#4a3500" stroke="#ca8a04" strokeWidth="1"/>
                <rect x="33" y="58" width="34" height="10" rx="5" fill="#1a1000" stroke="#eab308" strokeWidth="1"/>
                <circle cx="42" cy="63" r="3" fill="#eab308"/><circle cx="58" cy="63" r="3" fill="#eab308"/>
                <rect x="46" y="28" width="8" height="16" rx="3" fill="#ca8a04" stroke="#eab308" strokeWidth="1"/>
                <circle cx="50" cy="26" r="5" fill="#1a1000" stroke="#eab308" strokeWidth="1.5"/>
                <circle cx="50" cy="26" r="2.5" fill="#eab308"/>
              </svg>
            </div>
          </motion.div>
          <h1 className="splash-title">Welcome to NEXUS</h1>
          <p className="splash-sub">
            A living on-chain universe powered by Somnia Reactivity.<br/>
            Every blockchain event shapes the world in real-time.
          </p>
          <button className="connect-btn-lg" onClick={connectWallet}>Enter the Universe</button>
          <div className="splash-features">
            <div className="feature">🧬 Your wallet DNA = Your unique creature</div>
            <div className="feature">⚔️ 4 factions battle for dominance</div>
            <div className="feature">🌊 Whale txs shake the entire arena</div>
            <div className="feature">🏆 Win STT prizes every 24 hours</div>
          </div>
        </div>
      )}

      {/* REGISTER */}
      {account && !isRegistered && (
        <div className="register-screen">
          <h2>🧬 Summon Your Creature</h2>
          <p>Your wallet DNA will determine your faction and traits</p>
          <input
            className="name-input"
            placeholder="Name your creature..."
            value={creatureName}
            onChange={e => setCreatureName(e.target.value)}
            maxLength={20}
          />
          <button className="summon-btn" onClick={() => registerCreature(creatureName || "Unnamed")} disabled={loading}>
            {loading ? "Summoning..." : "Summon ✨"}
          </button>
        </div>
      )}

      {/* MAIN ARENA */}
      {account && isRegistered && creature && god && (
        <main className="arena">

          {/* LEFT: YOUR CREATURE */}
          <div className="your-panel">
            <h3 className="panel-title">Your Creature</h3>
            <div className="your-creature-display" style={{ boxShadow: `0 0 40px ${MOOD_CONFIG[creature.mood].glow}` }}>
              <CreatureRenderer faction={creature.faction} mood={creature.mood} size={160} />
            </div>
            <p className="your-creature-name">{creature.name}</p>
            <p className="your-creature-faction" style={{ color: FACTION_CONFIG[creature.faction].color }}>
              {FACTION_CONFIG[creature.faction].icon} {FACTION_CONFIG[creature.faction].label} Faction
            </p>

            <div className="energy-section">
              <div className="energy-label"><span>Energy</span><span>{creature.energy}/100</span></div>
              <div className="energy-bar">
                <motion.div
                  className="energy-fill"
                  animate={{ width: `${creature.energy}%` }}
                  transition={{ duration: 0.8 }}
                  style={{ background: FACTION_CONFIG[creature.faction].color }}
                />
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span className="stat-label">Mood</span>
                <span className="stat-value" style={{ color: MOOD_CONFIG[creature.mood].color }}>{MOOD_CONFIG[creature.mood].label}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Level</span>
                <span className="stat-value">⭐ {creature.level}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Pokes Given</span>
                <span className="stat-value">👉 {creature.pokesGiven}</span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Pokes Taken</span>
                <span className="stat-value">💀 {creature.pokesReceived}</span>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="actions">
              <button className="action-btn feed" onClick={feedGod} disabled={loading}>
                Feed The Prime <span className="cost">0.001 STT</span>
              </button>
              {selectedRival ? (
                <div className="taunt-input-wrapper">
                  <input
                    className="taunt-input"
                    placeholder="Add a taunt (optional)..."
                    value={tauntMsg}
                    onChange={e => setTauntMsg(e.target.value)}
                    maxLength={40}
                  />
                  <button
                    className="action-btn poke"
                    onClick={() => { pokeRival(selectedRival, tauntMsg); setSelectedRival(null); setTauntMsg(""); }}
                    disabled={loading}
                  >
                    {loading ? "Poking..." : `Poke ${allCreatures.find(c => c.owner === selectedRival)?.name || "Rival"} 👉`}
                  </button>
                </div>
              ) : (
                <button className="action-btn poke-select" onClick={() => setActiveTab("arena")} disabled={loading || rivals.length === 0}>
                  Select Rival ⚔️ {rivals.length === 0 ? "(none yet)" : `(${rivals.length} available)`}
                </button>
              )}
            </div>

            <Achievements achievements={achievements} />
            <ProgressPanel creature={creature} achievements={achievements} myBattles={myBattles} onTrain={train} onClaimQuest={claimQuest} loading={loading} />
            <BountyPanel rivals={rivals} onPlaceBounty={placeBounty} loading={loading} />
            <BattlePanel rivals={rivals} myBattles={myBattles} account={account} onChallenge={challengeBattle} onAccept={acceptBattle} loading={loading} />
          </div>

          {/* CENTER: THE PRIME + ARENA */}
          <div className="center-panel">
            <div className="prime-section">
              <p className="prime-label">⚡ THE PRIME</p>
              <div className="prime-display" style={{ boxShadow: `0 0 60px ${MOOD_CONFIG[god.mood].glow}` }}>
                <PrimeCreature mood={god.mood} size={180} />
              </div>
              <p className="prime-mood" style={{ color: MOOD_CONFIG[god.mood].color }}>{MOOD_CONFIG[god.mood].label}</p>
              <div className="prime-stats">
                <span>Level {god.level}</span>
                <span>·</span>
                <span>Fed {god.totalFeedings}x</span>
                <span>·</span>
                <span>Last: {god.lastEvent}</span>
              </div>
            </div>

            {/* TABS */}
            <div className="tabs">
              {(["arena", "faction", "taunts", "events"] as const).map(tab => (
                <button key={tab} className={`tab ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>
                  {tab === "arena" ? "🌌 Arena" : tab === "faction" ? "⚔️ Factions" : tab === "taunts" ? "💬 Taunts" : "📡 Events"}
                </button>
              ))}
            </div>

            {/* ARENA TAB */}
            {activeTab === "arena" && (
              <div className="arena-grid">
                <AnimatePresence>
                  {allCreatures.map((c, i) => {
                    const isRival    = !!rivals.find(r => r.owner === c.owner);
                    const isSelected = selectedRival === c.owner;
                    return (
                      <motion.div
                        key={c.owner}
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className={`arena-slot ${isRival ? "rival" : ""} ${isSelected ? "selected" : ""}`}
                        onClick={() => isRival && setSelectedRival(c.owner === selectedRival ? null : c.owner)}
                      >
                        <CreatureCard creature={c} size={80} showName={true} />
                        {isRival    && <div className="rival-badge">RIVAL</div>}
                        {isSelected && <div className="selected-badge">SELECTED</div>}
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {allCreatures.length === 0 && <p className="empty-text">No creatures yet. Be the first!</p>}
              </div>
            )}

            {/* FACTION TAB */}
            {activeTab === "faction" && (
              <div className="faction-grid">
                {FACTIONS.map((f, i) => {
                  const stats = factionStats[i];
                  const fc    = FACTION_CONFIG[f];
                  return (
                    <div key={f} className="faction-card" style={{ borderColor: fc.border, background: fc.bg }}>
                      <div className="faction-header" style={{ color: fc.color }}>{fc.icon} {fc.label}</div>
                      <div className="faction-stat"><span>Members</span><span>{stats ? Number(stats.memberCount) : 0}</span></div>
                      <div className="faction-stat"><span>Points</span><span style={{ color: fc.color }}>{stats ? Number(stats.points) : 0}</span></div>
                      <div className="faction-stat"><span>Wins</span><span>🏆 {stats ? Number(stats.wins) : 0}</span></div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAUNTS TAB */}
            {activeTab === "taunts" && (
              <TauntsFeed taunts={taunts} allNames={allNames} />
            )}

            {/* EVENTS TAB */}
            {activeTab === "events" && (
              <div className="events-list">
                {arenaEvents.length === 0 ? (
                  <p className="empty-text">👀 Watching for arena events...</p>
                ) : (
                  <AnimatePresence>
                    {arenaEvents.map((e, i) => (
                      <motion.div key={i} className="event-item"
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                        style={{ borderColor: MOOD_CONFIG[e.mood].color + "44" }}
                      >
                        <div className="event-type">{e.type}</div>
                        <div className="event-time">{e.time}</div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </div>
            )}
          </div>

          {/* RIGHT: LEADERBOARD */}
          <div className="right-panel">
            <h3 className="panel-title">🏆 Leaderboard</h3>
            <div className="leaderboard">
              {[...allCreatures]
                .sort((a, b) => b.level * 100 + b.energy - (a.level * 100 + a.energy))
                .slice(0, 8)
                .map((c, i) => (
                  <div key={c.owner} className="lb-item">
                    <span className="lb-rank">#{i + 1}</span>
                    <CreatureRenderer faction={c.faction} mood={c.mood} size={36} />
                    <div className="lb-info">
                      <span className="lb-name">{c.name}</span>
                      <span className="lb-faction" style={{ color: FACTION_CONFIG[c.faction].color }}>
                        {FACTION_CONFIG[c.faction].icon} Lvl {c.level}
                      </span>
                    </div>
                    <span className="lb-energy" style={{ color: FACTION_CONFIG[c.faction].color }}>{c.energy}⚡</span>
                  </div>
                ))}
              {allCreatures.length === 0 && <p className="empty-text">No players yet</p>}
            </div>

            <div className="prize-box">
              <h4>💰 Prize Pool</h4>
              <p>Resets every 24hrs</p>
              <p className="prize-note">Top faction wins STT rewards</p>
            </div>

            <div className="reactivity-box">
              <h4>⚡ Somnia Reactivity</h4>
              <p>Arena events pushed in real-time via Somnia native reactivity — no backend needed.</p>
              <a href={`https://shannon-explorer.somnia.network/address/${import.meta.env.VITE_CONTRACT_ADDRESS}`} target="_blank" rel="noreferrer" className="explorer-link">
                View Contract →
              </a>
            </div>
          </div>
        </main>
      )}

      <Shockwave trigger={shockwaveTrigger} type={shockwaveType} />
    </div>
  );
}
