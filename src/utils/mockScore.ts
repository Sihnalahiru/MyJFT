// Estimated JFT-Basic scaled score from a mock's % correct.
//
// The real test reports an equated score of 10–250 (200+ = A2.2 pass,
// 175–199 = A2.1, 145–174 = A1). We map % correct linearly onto that
// scale: 0% → 10, 100% → 250, so the 200 pass line sits at ~79% correct
// (40/50), matching the real exam's difficulty. Always labelled an
// estimate in the UI — it is not the official equating.

export function estimateScaledScore(correct: number, total: number): number {
  if (total <= 0) return 10;
  const pct = Math.min(1, Math.max(0, correct / total));
  return Math.round(10 + pct * 240);
}

export type ScoreBand = 'A2.2' | 'A2.1' | 'A1' | 'below';

export function scoreBand(scaled: number): ScoreBand {
  if (scaled >= 200) return 'A2.2';
  if (scaled >= 175) return 'A2.1';
  if (scaled >= 145) return 'A1';
  return 'below';
}

export function bandLabel(scaled: number): string {
  switch (scoreBand(scaled)) {
    case 'A2.2':
      return 'A2.2 — PASS level (ごうかく)';
    case 'A2.1':
      return 'A2.1 — close to pass';
    case 'A1':
      return 'A1 — foundation level';
    default:
      return 'Below A1 — keep building';
  }
}

export function mockEncouragementSi(scaled: number): string {
  if (scaled >= 230) return 'නියමයි මචන්! මේ ගමනින් විභාගය අනිවාර්යයෙන්ම ගොඩ! 🏆';
  if (scaled >= 200) return 'ගොඩ ගියා! 200 පාස් ලකුණ පැනලා. මේ විදිහටම තියාගන්න! 🎉';
  if (scaled >= 175) return 'තව ටිකයි මචන්! දුර්වල කොටස පුහුණු කළාම 200ට යන්න පුළුවන්. 💪';
  if (scaled >= 145) return 'අඩිතාලම හොඳයි. වැරදුණු ප්‍රශ්න review කරලා ආයෙත් mock එකක් කරමු. 🌱';
  return 'කමක් නැහැ, මේක ආරම්භය විතරයි. Daily target එකෙන් පියවරෙන් පියවර යමු. 🌅';
}
