// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Nexus {

    // ═══════════════════════════════════════
    //  ENUMS & STRUCTS
    // ═══════════════════════════════════════

    enum Faction { BLUE, RED, GREEN, GOLD }
    enum Mood    { SLEEPING, HAPPY, ENERGIZED, SCARED, EXCITED, EVOLVING }
    enum BattleStatus { PENDING, ACCEPTED, RESOLVED, EXPIRED }

    struct Creature {
        address owner;
        string  name;
        Faction faction;
        uint256 energy;
        Mood    mood;
        uint256 level;
        uint256 xp;
        uint256 xpToNextLevel;
        uint256 eventCount;
        uint256 lastUpdated;
        bytes32 dna;
        bool    alive;
        string  lastTrigger;
        uint256 pokesReceived;
        uint256 pokesGiven;
        uint256 timesShielded;
        uint256 feedCount;
        uint256 battlesWon;
        uint256 battlesLost;
        uint256 trainCount;
    }

    struct GodCreature {
        Mood    mood;
        uint256 energy;
        uint256 level;
        uint256 totalFeedings;
        uint256 lastUpdated;
        string  lastEvent;
    }

    struct FactionStats {
        uint256 totalEnergy;
        uint256 memberCount;
        uint256 points;
        uint256 wins;
    }

    struct Taunt {
        address from;
        address to;
        string  message;
        uint256 timestamp;
    }

    struct Bounty {
        address placer;
        address target;
        uint256 amount;
        bool    claimed;
        uint256 expiresAt;
    }

    struct Battle {
        address challenger;
        address defender;
        uint256 stake;
        BattleStatus status;
        address winner;
        uint256 createdAt;
        uint256 resolvedAt;
    }

    struct Achievement {
        bool firstRegistered;
        bool survived10Pokes;
        bool fed50Times;
        bool reached10Level;
        bool witnessedWhale;
        bool placedBounty;
        bool wonFaction;
        bool wonBattle;
        bool trained10Times;
        bool completedQuest;
    }

    struct Quest {
        string  name;
        uint256 xpReward;
        bool    completed;
    }

    // ═══════════════════════════════════════
    //  STATE
    // ═══════════════════════════════════════

    mapping(address => Creature)     public creatures;
    mapping(Faction => FactionStats) public factions;
    mapping(address => bool)         public registered;
    mapping(address => Achievement)  public achievements;
    mapping(uint256 => Bounty)       public bounties;
    mapping(address => uint256[])    public activeBounties;
    mapping(uint256 => Battle)       public battles;
    mapping(address => uint256[])    public creatureBattles;

    address[]  public creatureList;
    Taunt[]    public taunts;

    GodCreature public god;
    address     public owner;
    uint256     public arenaEventCount;
    uint256     public lastResetTime;
    uint256     public prizePool;
    uint256     public bountyCount;
    uint256     public battleCount;
    bool        public firstRegistered;

    uint256 public constant TRAIN_COST       = 0.002 ether;
    uint256 public constant TRAIN_XP         = 30;
    uint256 public constant TRAIN_ENERGY     = 20;
    uint256 public constant BATTLE_MIN_STAKE = 0.005 ether;
    uint256 public constant BASE_XP_REQUIRED = 100;

    // ═══════════════════════════════════════
    //  EVENTS
    // ═══════════════════════════════════════

    event CreatureRegistered(address indexed wallet, uint8 faction, bytes32 dna, string name);
    event ArenaEvent(string eventType, uint8 newGodMood, uint256 timestamp);
    event CreatureUpdated(address indexed wallet, uint8 mood, uint256 energy, uint256 level);
    event GodFed(address indexed feeder, uint8 faction, uint256 newEnergy);
    event CreaturePoked(address indexed poker, address indexed target, string tauntMsg);
    event CreatureShielded(address indexed protector, address indexed target);
    event FactionWinner(uint8 faction, uint256 prize, uint256 timestamp);
    event TauntSent(address indexed from, address indexed to, string message, uint256 timestamp);
    event BountyPlaced(uint256 indexed bountyId, address indexed placer, address indexed target, uint256 amount);
    event BountyClaimed(uint256 indexed bountyId, address indexed claimedBy, uint256 amount);
    event AchievementUnlocked(address indexed wallet, string achievement);
    event CreatureTrained(address indexed wallet, uint256 newEnergy, uint256 newXp, uint256 newLevel);
    event LevelUp(address indexed wallet, uint256 newLevel);
    event BattleCreated(uint256 indexed battleId, address indexed challenger, address indexed defender, uint256 stake);
    event BattleAccepted(uint256 indexed battleId, address indexed defender);
    event BattleResolved(uint256 indexed battleId, address indexed winner, uint256 prize);
    event QuestCompleted(address indexed wallet, string questName, uint256 xpRewarded);

    // ═══════════════════════════════════════
    //  MODIFIERS
    // ═══════════════════════════════════════

    modifier onlyOwner()        { require(msg.sender == owner,      "Not owner");       _; }
    modifier mustBeRegistered() { require(registered[msg.sender],   "Register first");  _; }

    // ═══════════════════════════════════════
    //  CONSTRUCTOR
    // ═══════════════════════════════════════

    constructor() {
        owner = msg.sender;
        lastResetTime = block.timestamp;
        god = GodCreature({
            mood: Mood.SLEEPING, energy: 50, level: 1,
            totalFeedings: 0, lastUpdated: block.timestamp, lastEvent: "genesis"
        });
    }

    // ═══════════════════════════════════════
    //  REGISTRATION
    // ═══════════════════════════════════════

    function register(string calldata creatureName) external {
        require(!registered[msg.sender], "Already registered");

        bytes32 dna         = keccak256(abi.encodePacked(msg.sender, block.timestamp));
        Faction faction     = Faction(uint256(uint160(msg.sender)) % 4);
        uint256 startEnergy = 40 + (uint256(dna) % 40);

        creatures[msg.sender] = Creature({
            owner: msg.sender, name: creatureName,
            faction: faction, energy: startEnergy,
            mood: Mood.SLEEPING, level: 1,
            xp: 0, xpToNextLevel: BASE_XP_REQUIRED,
            eventCount: 0, lastUpdated: block.timestamp,
            dna: dna, alive: true, lastTrigger: "born",
            pokesReceived: 0, pokesGiven: 0,
            timesShielded: 0, feedCount: 0,
            battlesWon: 0, battlesLost: 0, trainCount: 0
        });

        factions[faction].memberCount++;
        factions[faction].totalEnergy += startEnergy;
        registered[msg.sender] = true;
        creatureList.push(msg.sender);

        if (!firstRegistered) {
            firstRegistered = true;
            achievements[msg.sender].firstRegistered = true;
            emit AchievementUnlocked(msg.sender, "first_registered");
        }

        emit CreatureRegistered(msg.sender, uint8(faction), dna, creatureName);
    }

    // ═══════════════════════════════════════
    //  TRAINING SYSTEM
    // ═══════════════════════════════════════

    function train() external payable mustBeRegistered {
        require(msg.value >= TRAIN_COST, "Min 0.002 STT");
        prizePool += msg.value;

        Creature storage c = creatures[msg.sender];
        c.energy    = c.energy + TRAIN_ENERGY > 100 ? 100 : c.energy + TRAIN_ENERGY;
        c.trainCount++;
        c.mood      = Mood.ENERGIZED;
        c.lastTrigger = "training";

        _addXP(msg.sender, TRAIN_XP);

        factions[c.faction].points += 3;

        if (c.trainCount >= 10 && !achievements[msg.sender].trained10Times) {
            achievements[msg.sender].trained10Times = true;
            emit AchievementUnlocked(msg.sender, "trained_10_times");
        }

        emit CreatureTrained(msg.sender, c.energy, c.xp, c.level);
    }

    // ═══════════════════════════════════════
    //  BATTLE SYSTEM
    // ═══════════════════════════════════════

    function challengeBattle(address defender) external payable mustBeRegistered {
        require(registered[defender],                                    "Defender not registered");
        require(defender != msg.sender,                                  "Cannot battle yourself");
        require(creatures[msg.sender].faction != creatures[defender].faction, "Cannot battle same faction");
        require(msg.value >= BATTLE_MIN_STAKE,                           "Min 0.005 STT stake");

        battles[battleCount] = Battle({
            challenger:  msg.sender,
            defender:    defender,
            stake:       msg.value,
            status:      BattleStatus.PENDING,
            winner:      address(0),
            createdAt:   block.timestamp,
            resolvedAt:  0
        });

        creatureBattles[msg.sender].push(battleCount);
        creatureBattles[defender].push(battleCount);

        creatures[msg.sender].mood = Mood.EXCITED;

        emit BattleCreated(battleCount, msg.sender, defender, msg.value);
        battleCount++;
    }

    function acceptBattle(uint256 battleId) external payable mustBeRegistered {
        Battle storage b = battles[battleId];
        require(b.defender == msg.sender,           "Not your battle");
        require(b.status == BattleStatus.PENDING,   "Battle not pending");
        require(msg.value >= b.stake,               "Must match stake");
        require(block.timestamp <= b.createdAt + 24 hours, "Battle expired");

        b.stake  += msg.value;
        b.status  = BattleStatus.ACCEPTED;

        creatures[msg.sender].mood = Mood.SCARED;

        emit BattleAccepted(battleId, msg.sender);

        _resolveBattle(battleId);
    }

    function _resolveBattle(uint256 battleId) internal {
        Battle storage b = battles[battleId];

        Creature storage challenger = creatures[b.challenger];
        Creature storage defender   = creatures[b.defender];

        uint256 challengerPower = challenger.level * 10 + challenger.energy + challenger.battlesWon * 5;
        uint256 defenderPower   = defender.level   * 10 + defender.energy   + defender.battlesWon   * 5;

        uint256 rand = uint256(keccak256(abi.encodePacked(
            block.timestamp, block.prevrandao, b.challenger, b.defender
        ))) % 100;

        uint256 total      = challengerPower + defenderPower;
        uint256 challengerChance = total > 0 ? (challengerPower * 100) / total : 50;

        address winner;
        address loser;

        if (rand < challengerChance) {
            winner = b.challenger;
            loser  = b.defender;
        } else {
            winner = b.defender;
            loser  = b.challenger;
        }

        b.winner     = winner;
        b.status     = BattleStatus.RESOLVED;
        b.resolvedAt = block.timestamp;

        creatures[winner].battlesWon++;
        creatures[winner].mood = Mood.EXCITED;
        creatures[loser].battlesLost++;
        creatures[loser].mood  = Mood.SCARED;
        creatures[loser].energy = creatures[loser].energy > 15 ? creatures[loser].energy - 15 : 0;

        _addXP(winner, 80);
        _addXP(loser,  20);

        factions[creatures[winner].faction].points += 15;

        if (creatures[winner].battlesWon >= 1 && !achievements[winner].wonBattle) {
            achievements[winner].wonBattle = true;
            emit AchievementUnlocked(winner, "won_battle");
        }

        uint256 prize = b.stake;
        b.stake = 0;
        payable(winner).transfer(prize);

        emit BattleResolved(battleId, winner, prize);
    }

    function expireBattle(uint256 battleId) external {
        Battle storage b = battles[battleId];
        require(b.status == BattleStatus.PENDING,               "Not pending");
        require(block.timestamp > b.createdAt + 24 hours,       "Not expired yet");

        b.status = BattleStatus.EXPIRED;
        payable(b.challenger).transfer(b.stake);
    }

    // ═══════════════════════════════════════
    //  QUEST SYSTEM
    // ═══════════════════════════════════════

    function claimQuestReward(uint8 questId) external mustBeRegistered {
        Creature storage c = creatures[msg.sender];
        Achievement storage ach = achievements[msg.sender];

        if (questId == 0) {
            require(c.feedCount >= 5,       "Feed The Prime 5 times first");
            require(!ach.completedQuest,    "Already claimed");
            _addXP(msg.sender, 50);
            ach.completedQuest = true;
            emit QuestCompleted(msg.sender, "Devoted Feeder", 50);

        } else if (questId == 1) {
            require(c.pokesGiven >= 3,      "Poke 3 rivals first");
            _addXP(msg.sender, 75);
            emit QuestCompleted(msg.sender, "Poke Master", 75);

        } else if (questId == 2) {
            require(c.trainCount >= 5,      "Train 5 times first");
            _addXP(msg.sender, 60);
            emit QuestCompleted(msg.sender, "Disciplined", 60);

        } else if (questId == 3) {
            require(c.pokesReceived >= 5,   "Survive 5 pokes first");
            _addXP(msg.sender, 80);
            emit QuestCompleted(msg.sender, "Iron Skin", 80);

        } else if (questId == 4) {
            require(c.battlesWon >= 1,      "Win a battle first");
            _addXP(msg.sender, 100);
            emit QuestCompleted(msg.sender, "Battle Hardened", 100);
        }
    }

    // ═══════════════════════════════════════
    //  XP & LEVEL UP
    // ═══════════════════════════════════════

    function _addXP(address wallet, uint256 amount) internal {
        Creature storage c = creatures[wallet];
        c.xp += amount;

        while (c.xp >= c.xpToNextLevel) {
            c.xp           -= c.xpToNextLevel;
            c.level++;
            c.xpToNextLevel = BASE_XP_REQUIRED + (c.level * 50);
            c.energy        = 100;
            c.mood          = Mood.EVOLVING;

            factions[c.faction].points += 20;

            if (c.level >= 10 && !achievements[wallet].reached10Level) {
                achievements[wallet].reached10Level = true;
                emit AchievementUnlocked(wallet, "reached_level_10");
            }

            emit LevelUp(wallet, c.level);
        }

        emit CreatureUpdated(wallet, uint8(c.mood), c.energy, c.level);
    }

    // ═══════════════════════════════════════
    //  INTERACTIONS
    // ═══════════════════════════════════════

    function feedGod() external payable mustBeRegistered {
        require(msg.value >= 0.001 ether, "Min 0.001 STT");
        prizePool += msg.value;

        god.energy      = god.energy < 95 ? god.energy + 5 : 100;
        god.totalFeedings++;
        god.lastUpdated = block.timestamp;
        god.mood        = Mood.HAPPY;

        Faction f = creatures[msg.sender].faction;
        factions[f].points += 10;

        creatures[msg.sender].energy    = creatures[msg.sender].energy < 90 ? creatures[msg.sender].energy + 3 : 100;
        creatures[msg.sender].mood      = Mood.HAPPY;
        creatures[msg.sender].feedCount++;

        _addXP(msg.sender, 10);

        if (creatures[msg.sender].feedCount >= 50 && !achievements[msg.sender].fed50Times) {
            achievements[msg.sender].fed50Times = true;
            emit AchievementUnlocked(msg.sender, "fed_50_times");
        }

        emit GodFed(msg.sender, uint8(f), god.energy);
    }

    function pokeRival(address target, string calldata tauntMsg) external mustBeRegistered {
        require(registered[target],                                         "Target not registered");
        require(target != msg.sender,                                       "Cannot poke yourself");
        require(creatures[msg.sender].faction != creatures[target].faction, "Cannot poke same faction");
        require(bytes(tauntMsg).length <= 40,                               "Taunt too long");

        creatures[target].energy       = creatures[target].energy > 10 ? creatures[target].energy - 10 : 0;
        creatures[target].mood         = Mood.SCARED;
        creatures[target].pokesReceived++;
        creatures[target].lastTrigger  = "poked";
        creatures[msg.sender].pokesGiven++;

        _addXP(msg.sender, 15);
        factions[creatures[msg.sender].faction].points += 5;

        if (bytes(tauntMsg).length > 0) {
            taunts.push(Taunt({ from: msg.sender, to: target, message: tauntMsg, timestamp: block.timestamp }));
            emit TauntSent(msg.sender, target, tauntMsg, block.timestamp);
        }

        if (creatures[target].pokesReceived >= 10 && !achievements[target].survived10Pokes) {
            achievements[target].survived10Pokes = true;
            emit AchievementUnlocked(target, "survived_10_pokes");
        }

        _checkBounties(msg.sender, target);

        emit CreaturePoked(msg.sender, target, tauntMsg);
        emit CreatureUpdated(target, uint8(creatures[target].mood), creatures[target].energy, creatures[target].level);
    }

    function shieldAlly(address ally) external payable mustBeRegistered {
        require(registered[ally],                                           "Ally not registered");
        require(creatures[msg.sender].faction == creatures[ally].faction,   "Can only shield same faction");
        require(msg.value >= 0.0005 ether,                                  "Min 0.0005 STT");

        prizePool += msg.value;
        creatures[ally].energy       = creatures[ally].energy < 90 ? creatures[ally].energy + 15 : 100;
        creatures[ally].mood         = Mood.EXCITED;
        creatures[ally].timesShielded++;

        _addXP(ally, 20);
        factions[creatures[msg.sender].faction].points += 7;

        emit CreatureShielded(msg.sender, ally);
        emit CreatureUpdated(ally, uint8(creatures[ally].mood), creatures[ally].energy, creatures[ally].level);
    }

    // ═══════════════════════════════════════
    //  BOUNTY SYSTEM
    // ═══════════════════════════════════════

    function placeBounty(address target) external payable mustBeRegistered {
        require(registered[target],         "Target not registered");
        require(target != msg.sender,       "Cannot bounty yourself");
        require(msg.value >= 0.005 ether,   "Min 0.005 STT");

        bounties[bountyCount] = Bounty({
            placer: msg.sender, target: target,
            amount: msg.value, claimed: false,
            expiresAt: block.timestamp + 24 hours
        });

        activeBounties[target].push(bountyCount);

        if (!achievements[msg.sender].placedBounty) {
            achievements[msg.sender].placedBounty = true;
            emit AchievementUnlocked(msg.sender, "placed_bounty");
        }

        emit BountyPlaced(bountyCount, msg.sender, target, msg.value);
        bountyCount++;
    }

    function _checkBounties(address poker, address target) internal {
        uint256[] storage bids = activeBounties[target];
        for (uint256 i = 0; i < bids.length; i++) {
            Bounty storage b = bounties[bids[i]];
            if (!b.claimed && block.timestamp <= b.expiresAt) {
                b.claimed = true;
                uint256 reward = b.amount;
                payable(poker).transfer(reward);
                emit BountyClaimed(bids[i], poker, reward);
            }
        }
    }

    // ═══════════════════════════════════════
    //  ARENA EVENTS
    // ═══════════════════════════════════════

    function triggerArenaEvent(string calldata eventType) external onlyOwner {
        arenaEventCount++;
        god.lastUpdated = block.timestamp;
        god.lastEvent   = eventType;

        bytes32 eType = keccak256(bytes(eventType));

        if (eType == keccak256(bytes("whale"))) {
            god.mood   = Mood.SCARED;
            god.energy = god.energy > 15 ? god.energy - 15 : 0;
            _affectAllCreatures(Mood.SCARED, false, 20, "whale");
            _awardWhaleAchievement();
        } else if (eType == keccak256(bytes("burst"))) {
            god.mood   = Mood.ENERGIZED;
            god.energy = god.energy < 90 ? god.energy + 10 : 100;
            _affectAllCreatures(Mood.ENERGIZED, true, 10, "burst");
        } else if (eType == keccak256(bytes("quiet"))) {
            god.mood   = Mood.SLEEPING;
            god.energy = god.energy > 5 ? god.energy - 5 : 0;
            _affectAllCreatures(Mood.SLEEPING, false, 5, "quiet");
        } else if (eType == keccak256(bytes("deploy"))) {
            god.mood   = Mood.EVOLVING;
            god.energy = 100;
            god.level++;
            _affectAllCreatures(Mood.EXCITED, true, 15, "deploy");
        } else {
            god.mood   = Mood.EXCITED;
            god.energy = god.energy < 95 ? god.energy + 5 : 100;
            _affectAllCreatures(Mood.HAPPY, true, 5, "event");
        }

        emit ArenaEvent(eventType, uint8(god.mood), block.timestamp);
    }

    function _awardWhaleAchievement() internal {
        for (uint256 i = 0; i < creatureList.length; i++) {
            address addr = creatureList[i];
            if (!achievements[addr].witnessedWhale) {
                achievements[addr].witnessedWhale = true;
                emit AchievementUnlocked(addr, "witnessed_whale");
            }
        }
    }

    function _affectAllCreatures(Mood mood, bool gainEnergy, uint256 amount, string memory trigger) internal {
        for (uint256 i = 0; i < creatureList.length; i++) {
            address addr = creatureList[i];
            if (!creatures[addr].alive) continue;

            creatures[addr].mood        = mood;
            creatures[addr].eventCount++;
            creatures[addr].lastTrigger = trigger;

            if (gainEnergy) {
                creatures[addr].energy = creatures[addr].energy + amount <= 100
                    ? creatures[addr].energy + amount : 100;
            } else {
                creatures[addr].energy = creatures[addr].energy > amount
                    ? creatures[addr].energy - amount : 0;
            }

            _addXP(addr, 5);
        }
    }

    // ═══════════════════════════════════════
    //  DAILY RESET
    // ═══════════════════════════════════════

    function dailyReset() external onlyOwner {
        require(block.timestamp >= lastResetTime + 24 hours, "Too soon");

        Faction winner    = Faction.BLUE;
        uint256 highScore = factions[Faction.BLUE].points;

        for (uint8 i = 1; i < 4; i++) {
            if (factions[Faction(i)].points > highScore) {
                highScore = factions[Faction(i)].points;
                winner    = Faction(i);
            }
        }

        factions[winner].wins++;

        for (uint8 i = 0; i < 4; i++) {
            factions[Faction(i)].points      = 0;
            factions[Faction(i)].totalEnergy = 0;
        }

        if (prizePool > 0) {
            uint256 prize = prizePool;
            prizePool = 0;
            _distributeToFaction(winner, prize);
        }

        emit FactionWinner(uint8(winner), prizePool, block.timestamp);
        lastResetTime = block.timestamp;
    }

    function _distributeToFaction(Faction faction, uint256 amount) internal {
        uint256 count = factions[faction].memberCount;
        if (count == 0) return;
        uint256 share = amount / count;
        for (uint256 i = 0; i < creatureList.length; i++) {
            if (creatures[creatureList[i]].faction == faction) {
                payable(creatureList[i]).transfer(share);
            }
        }
    }

    // ═══════════════════════════════════════
    //  TAUNTS
    // ═══════════════════════════════════════

    function getRecentTaunts(uint256 count) external view returns (Taunt[] memory) {
        uint256 total  = taunts.length;
        uint256 size   = count > total ? total : count;
        Taunt[] memory result = new Taunt[](size);
        for (uint256 i = 0; i < size; i++) {
            result[i] = taunts[total - size + i];
        }
        return result;
    }

    // ═══════════════════════════════════════
    //  VIEWS
    // ═══════════════════════════════════════

    function getCreature(address wallet)       external view returns (Creature memory)     { return creatures[wallet]; }
    function getGod()                          external view returns (GodCreature memory)  { return god; }
    function getFactionStats(Faction faction)  external view returns (FactionStats memory) { return factions[faction]; }
    function getAllCreatures()                 external view returns (address[] memory)     { return creatureList; }
    function getCreatureCount()                external view returns (uint256)              { return creatureList.length; }
    function getAchievements(address wallet)   external view returns (Achievement memory)  { return achievements[wallet]; }
    function getTauntCount()                   external view returns (uint256)              { return taunts.length; }
    function getBattle(uint256 battleId)       external view returns (Battle memory)        { return battles[battleId]; }
    function getCreatureBattles(address wallet) external view returns (uint256[] memory)   { return creatureBattles[wallet]; }

    receive() external payable { prizePool += msg.value; }
}
