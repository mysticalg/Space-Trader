export type GearSlot = "core" | "weapon" | "armor" | "trinket";

export interface EquipGearRequest {
  monsterId: string;
  gearInstanceId: string;
}

export interface UnequipGearRequest {
  gearInstanceId: string;
}
