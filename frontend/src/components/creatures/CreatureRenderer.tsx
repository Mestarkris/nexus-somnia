import BlueCreature  from "./BlueCreature";
import RedCreature   from "./RedCreature";
import GreenCreature from "./GreenCreature";
import GoldCreature  from "./GoldCreature";
import type { Faction, Mood } from "../../hooks/useNexus";

interface Props { faction: Faction; mood: Mood; size?: number; }

export default function CreatureRenderer({ faction, mood, size = 120 }: Props) {
  switch (faction) {
    case "BLUE":  return <BlueCreature  mood={mood} size={size} />;
    case "RED":   return <RedCreature   mood={mood} size={size} />;
    case "GREEN": return <GreenCreature mood={mood} size={size} />;
    case "GOLD":  return <GoldCreature  mood={mood} size={size} />;
  }
}
