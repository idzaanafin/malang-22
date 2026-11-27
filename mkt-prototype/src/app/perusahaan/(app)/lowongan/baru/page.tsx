import { prisma } from "@/lib/prisma";
import { createListingAction } from "./actions";
import { Card, Field, inputClass, Button, PageHeader, Stagger } from "@/components/ui";

const KECAMATAN = ["Klojen", "Blimbing", "Sukun", "Lowokwaru", "Kedungkandang"];
const JOB_TYPES = ["FULL_TIME", "PART_TIME", "MAGANG", "KONTRAK", "HARIAN"];

function SkillPicker({ name, skills }: { name: string; skills: { id: string; name: string }[] }) {
  return (
    <div className="flex flex-wrap gap-2 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] p-3 dark:border-[#1F3A33] dark:bg-[#0F1D19]">
      {skills.map((s) => (
        <label
          key={s.id}
          className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E3E1D8] bg-white px-2.5 py-1.5 text-xs font-semibold transition select-none hover:border-[#0F2A24] has-checked:border-[#0F2A24] has-checked:bg-[#C5F04A] dark:border-[#1F3A33] dark:bg-[#132420] dark:has-checked:text-[#0F2A24]"
        >
          <input type="checkbox" name={name} value={s.id} className="h-3.5 w-3.5 accent-[#0F2A24]" />
          {s.name}
        </label>
      ))}
    </div>
  );
}

export default async function LowonganBaruPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const skills = await prisma.skill.findMany({ orderBy: { kategori: "asc" } });

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Pasang Lowongan" subtitle="Ditinjau Admin sebelum tayang" />

      {error ? (
        <div className="rounded-xl bg-[#FBDFE0] px-3.5 py-2.5 text-sm font-medium text-[#9E2A32] dark:bg-rose-500/10 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <Stagger delay={0.06}>
        <Card>
          <form action={createListingAction} className="flex flex-col gap-4">
            <Field label="Judul posisi">
              <input name="title" required className={inputClass} />
            </Field>
            <Field label="Deskripsi">
              <textarea name="deskripsi" required rows={3} className={inputClass} />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Kecamatan">
                <select name="kecamatan" required className={inputClass} defaultValue="">
                  <option value="" disabled>
                    Pilih
                  </option>
                  {KECAMATAN.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Jenis">
                <select name="jobType" required className={inputClass} defaultValue="FULL_TIME">
                  {JOB_TYPES.map((j) => (
                    <option key={j} value={j}>
                      {j.replaceAll("_", " ")}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Gaji min" hint="Rupiah, opsional">
                <input name="gajiMin" type="number" min={0} className={inputClass} />
              </Field>
              <Field label="Gaji maks" hint="Rupiah, opsional">
                <input name="gajiMax" type="number" min={0} className={inputClass} />
              </Field>
              <Field label="Batas lamaran">
                <input name="batasLamaran" type="date" required className={inputClass} />
              </Field>
            </div>

            <Field label="Skill wajib" hint="Bobot 70% skor kecocokan">
              <SkillPicker name="wajibSkillIds" skills={skills} />
            </Field>
            <Field label="Skill plus" hint="Opsional, bobot 30% skor kecocokan">
              <SkillPicker name="tambahanSkillIds" skills={skills} />
            </Field>

            <Button type="submit" variant="accent" className="w-full sm:w-auto sm:self-start">
              Pasang Lowongan
            </Button>
          </form>
        </Card>
      </Stagger>
    </div>
  );
}
