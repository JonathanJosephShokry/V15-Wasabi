import { WasabiData, Member, Character, CraftingSet, PackSale, CardPack, EventOutcome } from './types';

export function parseDate(dateStr: string): Date {
  if (!dateStr || dateStr.toLowerCase() === 'none' || dateStr === '________') {
    return new Date();
  }
  const cleaned = dateStr.trim();
  const parts = cleaned.split(/[-/]/);
  if (parts.length === 3) {
    const p0 = parts[0];
    const p1 = parts[1];
    const p2 = parts[2];
    if (p2.length === 4) {
      const day = p0.padStart(2, '0');
      const month = p1.padStart(2, '0');
      const year = p2;
      return new Date(`${year}-${month}-${day}`);
    } else if (p0.length === 4) {
      const year = p0;
      const month = p1.padStart(2, '0');
      const day = p2.padStart(2, '0');
      return new Date(`${year}-${month}-${day}`);
    }
  }
  return new Date(cleaned);
}

export function calculateLevel(exp: number): number {
  if (exp === 0) return 1;
  let level = 1, req = 0;
  while (req <= exp) {
    level++;
    req = Math.pow(2, level - 2);
  }
  return level - 1;
}

export function calculateExpProgress(exp: number): number {
  const lvl = calculateLevel(exp);
  const cur = lvl === 1 ? 0 : Math.pow(2, lvl - 2);
  const nxt = Math.pow(2, lvl - 1);
  return ((exp - cur) / (nxt - cur)) * 100;
}

export function calcHiddenScore(characterId: string, degree: string, data: WasabiData): number {
  const char = data.characters.find(c => c.id === characterId);
  if (!char) return 0;

  // Find the pack that contains this character to get its score
  const pack = data.packs.find(p => p.packageId === char.packageId);
  const packScore = pack?.score ?? 5; // Fallback to 5 if not found

  const rarityScore = data.cardConfig.rarityScores[char.rarity] || 0;
  const degKey = degree || 'iron';
  const mult = data.cardConfig.degrees[degKey]?.multiplier || 1;

  return packScore * rarityScore * mult;
}

export function getMemberIcon(member: Member, data: WasabiData): string {
  if (member.collection && member.collection.length > 0) {
    const profileCard = member.collection.find(entry => entry.state === 'profile');
    if (profileCard) {
      const char = data.characters.find(c => c.id === profileCard.characterId);
      if (char) {
        const degree = profileCard.degree || 'iron';
        const img = char.images[degree] || char.images.iron;
        if (img && img !== '________') {
          return img;
        }
      }
    }
  }
  return member.icon || 'noicon.jpg';
}

export function getMemberTotalScore(member: Member, data: WasabiData): number {
  if (!member.collection || member.collection.length === 0) return 0;
  return member.collection.reduce((sum, entry) => {
    return sum + calcHiddenScore(entry.characterId, entry.degree || 'iron', data) * (entry.count || 1);
  }, 0);
}

export function getGlobalRank(memberId: string, data: WasabiData): number {
  const membersWithScores = data.members.map(m => ({
    id: m.id,
    score: getMemberTotalScore(m, data)
  }));
  
  const currentMember = membersWithScores.find(m => m.id === memberId);
  if (!currentMember) return 0;

  const uniqueScoresAbove = new Set(
    membersWithScores
      .filter(m => m.score > currentMember.score)
      .map(m => m.score)
  ).size;
  
  return uniqueScoresAbove + 1;
}

export function getActiveCraftingSet(data: WasabiData, now: Date): CraftingSet | undefined {
  return [...data.crafting_sets]
    .sort((a, b) => parseDate(b.start_date).getTime() - parseDate(a.start_date).getTime())
    .find(set => {
      const start = parseDate(set.start_date);
      const end = parseDate(set.end_date);
      end.setHours(23, 59, 59, 999);
      return now >= start && now <= end;
    });
}

export function getActivePackSale(data: WasabiData, now: Date): PackSale | undefined {
  return [...data.pack_sales]
    .sort((a, b) => parseDate(b.start_date).getTime() - parseDate(a.start_date).getTime())
    .find(sale => {
      const start = parseDate(sale.start_date);
      const end = parseDate(sale.end_date);
      end.setHours(23, 59, 59, 999);
      return now >= start && now <= end;
    });
}

export function getTimeRemaining(endDate: string, now: Date): string {
  const end = parseDate(endDate);
  const diffMs = end.getTime() - now.getTime();
  if (diffMs <= 0) return "Expired";

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / (24 * 3600));
  const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  const parts = [];
  if (days > 0) parts.push(`${days} Day${days > 1 ? 's' : ''}`);
  if (hours > 0) parts.push(`${hours} Hour${hours > 1 ? 's' : ''}`);
  if (days === 0 && minutes > 0) parts.push(`${minutes} Minute${minutes > 1 ? 's' : ''}`);

  return parts.length > 0 ? parts.join(' ') : "Less than a minute";
}

export function getProjectAge(startDate: string, now: Date = new Date()): string {
  const start = parseDate(startDate);
  const diffMs = now.getTime() - start.getTime();
  
  if (diffMs < 0) return "Just Born";
  
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  if (hours < 24) return `${hours}h`;
  
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30.44);
  if (weeks < 4 || months < 1) return `${weeks}w`;
  
  if (months < 12) return `${months}mo`;
  
  const years = Math.floor(days / 365.25);
  return `${years}y`;
}

export function getProjectTheme(startDate: string, now: Date = new Date()): { theme: string, visual: string } {
  const start = parseDate(startDate);
  const diffMs = now.getTime() - start.getTime();
  const days = diffMs / (1000 * 60 * 60 * 24);

  if (days < 1) return { theme: "Just Born", visual: "🐛" };
  if (days < 7) return { theme: "New", visual: "🦎" };
  if (days < 30) return { theme: "Surviving", visual: "🐊" };
  if (days < 365) return { theme: "Old", visual: "🦖" };
  return { theme: "Ancient", visual: "🐉" };
}

export function formatRarity(rarity: string): string {
  if (rarity === 'epic') return 'Epic';
  return rarity.charAt(0).toUpperCase() + rarity.slice(1);
}

export function formatDegree(degree: string): string {
  return degree.charAt(0).toUpperCase() + degree.slice(1);
}

export function calculateDaysRemaining(endDate: string, now: Date): number {
  const end = parseDate(endDate);
  const diffMs = end.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export interface ProjectLimitInfo {
  daysRemaining: number;
  cyclesRemaining: number;
  isLimited: boolean;
}

export function getProjectLimitInfo(project: { end_date?: string; endDate?: string }, now: Date): ProjectLimitInfo | null {
  const endDateStr = project.endDate || project.end_date;
  if (!endDateStr || endDateStr.toLowerCase() === 'none') {
    return null;
  }
  const daysRemaining = calculateDaysRemaining(endDateStr, now);
  const cyclesRemaining = Math.ceil(daysRemaining / 10);
  return {
    daysRemaining,
    cyclesRemaining,
    isLimited: true
  };
}

export function getActiveCraftingRecipes(data: WasabiData, now: Date) {
  const activeSet = getActiveCraftingSet(data, now);
  return activeSet ? activeSet.crafts : [];
}

export function getCurrentCycle(now: Date): { startDate: Date; endDate: Date; daysRemaining: number } {
  const baseDate = new Date("2026-03-01T00:00:00Z");
  const diffMs = now.getTime() - baseDate.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  const cycleNumber = Math.floor(diffDays / 10) + 1;
  const cycleStartDays = (cycleNumber - 1) * 10;
  
  const startDate = new Date(baseDate);
  startDate.setDate(baseDate.getDate() + cycleStartDays);
  
  const endDate = new Date(startDate);
  endDate.setDate(startDate.getDate() + 9);
  endDate.setHours(23, 59, 59, 999);
  
  const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  
  return { startDate, endDate, daysRemaining };
}

export interface ResolvedPackOutcome {
  outcome: EventOutcome;
  character: Character;
  weight: number;
  displayChance: string;
}

export function getPackOutcomesForCurrency(
  pack: CardPack,
  data: WasabiData,
  currency: 'spice' | 'wabi'
): { outcomes: ResolvedPackOutcome[]; removedCommon: boolean; removedRare: boolean } {
  const resolved = pack.outcomes
    .map(outcome => {
      const character = data.characters.find(c => c.id === outcome.characterId);
      if (!character) return null;
      const weight = parseFloat(outcome.chance.replace('%', ''));
      return {
        outcome,
        character,
        weight: Number.isFinite(weight) && weight > 0 ? weight : 0
      };
    })
    .filter((item): item is { outcome: EventOutcome; character: Character; weight: number } => item !== null);

  let filtered = resolved;
  let removedCommon = false;
  let removedRare = false;

  if (currency === 'wabi') {
    const withoutCommon = filtered.filter(item => item.character.rarity !== 'common');
    if (withoutCommon.length > 0 && withoutCommon.length < filtered.length) {
      filtered = withoutCommon;
      removedCommon = true;
    }

    const withoutRare = filtered.filter(item => item.character.rarity !== 'rare');
    if (withoutRare.length > 0 && withoutRare.length < filtered.length) {
      filtered = withoutRare;
      removedRare = true;
    }
  }

  const totalWeight = filtered.reduce((sum, item) => sum + item.weight, 0);

  const outcomes: ResolvedPackOutcome[] = filtered.map(item => {
    if (currency === 'spice' || totalWeight <= 0) {
      return { ...item, displayChance: item.outcome.chance };
    }
    const normalized = (item.weight / totalWeight) * 100;
    const displayChance = normalized < 0.01 ? '<0.01%' : `${Number(normalized.toFixed(2))}%`;
    return { ...item, displayChance };
  });

  return { outcomes, removedCommon, removedRare };
}
