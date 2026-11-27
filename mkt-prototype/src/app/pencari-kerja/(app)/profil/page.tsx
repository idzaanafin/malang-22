import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProfileAction, addSkillAction, removeSkillAction } from "./actions";
import {
  Card,
  Field,
  inputClass,
  Button,
  PageHeader,
  SectionTitle,
  Stagger,
} from "@/components/ui";

const KECAMATAN = ["Klojen", "Blimbing", "Sukun", "Lowokwaru", "Kedungkandang"];
const PENDIDIKAN = ["SMP", "SMA", "SMK", "D3", "S1"];
const LEVELS = ["DASAR", "MENENGAH", "MAHIR"];

export default async function ProfilPage({
  searchParams,
}: {
  searchParams: Promise<{ onboarding?: string }>;
}) {
  const session = await requireRole("JOBSEEKER");
  const { onboarding } = await searchParams;
  const profile = await prisma.jobSeekerProfile.findUnique({
    where: { userId: session.userId },
    include: { skills: { include: { skill: true } } },
  });
  if (!profile) return <p>Profil tidak ditemukan.</p>;

  const allSkills = await prisma.skill.findMany({ orderBy: { kategori: "asc" } });
  const ownedSkillIds = new Set(profile.skills.map((s) => s.skillId));
  const availableSkills = allSkills.filter((s) => !ownedSkillIds.has(s.id));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Profil Saya" />

      {onboarding ? (
        <Stagger>
          <div className="rounded-2xl bg-[#C5F04A] p-4 text-sm font-semibold text-[#0F2A24]">
            Akun dibuat. Tambahkan keterampilan di bawah untuk mulai mendapat skor kecocokan.
          </div>
        </Stagger>
      ) : null}

      {/* Keterampilan didahulukan — ini yang menggerakkan pencocokan */}
      <Stagger delay={0.06}>
        <Card>
          <SectionTitle>Keterampilan ({profile.skills.length})</SectionTitle>

          {profile.skills.length > 0 ? (
            <div className="mb-4 flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <form key={s.id} action={removeSkillAction}>
                  <input type="hidden" name="jobSeekerSkillId" value={s.id} />
                  <button
                    type="submit"
                    title="Hapus keterampilan"
                    className="group flex items-center gap-1.5 rounded-xl border border-[#E3E1D8] bg-[#F6F5F0] py-1.5 pr-2 pl-3 text-sm font-semibold transition hover:border-[#B3303A] hover:bg-[#FBDFE0] hover:text-[#9E2A32] active:scale-95 dark:border-[#1F3A33] dark:bg-[#0F1D19] dark:hover:bg-rose-500/10"
                  >
                    {s.skill.name}
                    <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-bold tracking-wide uppercase dark:bg-[#1C322C]">
                      {s.level}
                    </span>
                    <span className="text-[#B4B1A4] group-hover:text-[#9E2A32]">×</span>
                  </button>
                </form>
              ))}
            </div>
          ) : (
            <p className="mb-4 text-sm text-[#54675F] dark:text-[#9FB3AC]">
              Belum ada keterampilan.
            </p>
          )}

          {availableSkills.length > 0 ? (
            <form
              action={addSkillAction}
              className="flex flex-col gap-2 border-t border-[#EDEBE2] pt-4 sm:flex-row sm:items-center dark:border-[#1F3A33]"
            >
              <select name="skillId" required className={`${inputClass} sm:flex-[2]`} defaultValue="">
                <option value="" disabled>
                  Pilih keterampilan…
                </option>
                {availableSkills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select name="level" className={`${inputClass} sm:flex-1`} defaultValue="DASAR">
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <Button type="submit" variant="accent" className="sm:shrink-0">
                Tambah
              </Button>
            </form>
          ) : null}
        </Card>
      </Stagger>

      <Stagger delay={0.12}>
        <Card>
          <SectionTitle>Data diri</SectionTitle>
          <form action={updateProfileAction} className="grid gap-4 sm:grid-cols-2">
            <Field label="Nama lengkap">
              <input name="fullName" defaultValue={profile.fullName} required className={inputClass} />
            </Field>
            <Field label="Kecamatan">
              <select name="kecamatan" defaultValue={profile.kecamatan} required className={inputClass}>
                {KECAMATAN.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Pendidikan">
              <select name="pendidikan" defaultValue={profile.pendidikan} required className={inputClass}>
                {PENDIDIKAN.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Jurusan">
              <input name="jurusan" defaultValue={profile.jurusan ?? ""} className={inputClass} />
            </Field>
            <Field label="Pengalaman">
              <textarea
                name="pengalaman"
                defaultValue={profile.pengalaman ?? ""}
                className={inputClass}
                rows={3}
              />
            </Field>
            <Field label="Sertifikasi">
              <textarea
                name="sertifikasi"
                defaultValue={profile.sertifikasi ?? ""}
                className={inputClass}
                rows={3}
              />
            </Field>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full sm:w-auto">
                Simpan
              </Button>
            </div>
          </form>
        </Card>
      </Stagger>
    </div>
  );
}
