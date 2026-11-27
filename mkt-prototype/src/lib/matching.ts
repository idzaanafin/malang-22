// Mesin pencocokan skill rule-based (FR-5).
// Transparan dan bisa dijelaskan ke pengguna -- bukan model AI/ML (sesuai larangan generative AI
// pada pengerjaan modul, dan sesuai desain "rule-based scoring" di T2.2/T2.3/T2.4).
//
// Bobot: skill WAJIB menyumbang 70% skor, skill TAMBAHAN menyumbang 30%.
// Jika lowongan tidak punya skill tambahan, seluruh bobot (100%) jatuh ke skill wajib.

export type RequiredSkillRef = { skillId: string; wajib: boolean };

export type MatchResult = {
  score: number; // 0-100, dibulatkan 1 desimal
  matchedWajib: string[];
  missingWajib: string[];
  matchedTambahan: string[];
  missingTambahan: string[];
};

export function computeMatch(
  profileSkillIds: string[],
  requiredSkills: RequiredSkillRef[]
): MatchResult {
  const owned = new Set(profileSkillIds);
  const wajib = requiredSkills.filter((s) => s.wajib).map((s) => s.skillId);
  const tambahan = requiredSkills.filter((s) => !s.wajib).map((s) => s.skillId);

  const matchedWajib = wajib.filter((id) => owned.has(id));
  const missingWajib = wajib.filter((id) => !owned.has(id));
  const matchedTambahan = tambahan.filter((id) => owned.has(id));
  const missingTambahan = tambahan.filter((id) => !owned.has(id));

  const wajibRatio = wajib.length > 0 ? matchedWajib.length / wajib.length : 1;
  const tambahanRatio =
    tambahan.length > 0 ? matchedTambahan.length / tambahan.length : null;

  let score: number;
  if (tambahanRatio === null) {
    score = wajibRatio * 100;
  } else {
    score = (wajibRatio * 0.7 + tambahanRatio * 0.3) * 100;
  }

  return {
    score: Math.round(score * 10) / 10,
    matchedWajib,
    missingWajib,
    matchedTambahan,
    missingTambahan,
  };
}
