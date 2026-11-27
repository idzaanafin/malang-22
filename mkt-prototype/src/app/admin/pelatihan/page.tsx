import { prisma } from "@/lib/prisma";
import { addTrainingAction, deleteTrainingAction } from "./actions";
import {
  Card,
  Field,
  inputClass,
  Button,
  Badge,
  PageHeader,
  Stagger,
  surfaceCard,
} from "@/components/ui";

export default async function AdminPelatihanPage() {
  const [trainings, skills] = await Promise.all([
    prisma.trainingProgram.findMany({
      include: { skills: { include: { skill: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.skill.findMany({ orderBy: { kategori: "asc" } }),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Katalog Pelatihan" subtitle={`${trainings.length} program`} />

      <Stagger delay={0.06}>
        <Card>
          <form action={addTrainingAction} className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Judul">
                <input name="title" required className={inputClass} />
              </Field>
              <Field label="Penyelenggara">
                <input name="penyelenggara" required className={inputClass} />
              </Field>
              <Field label="Durasi">
                <input name="durasi" required className={inputClass} placeholder="5 hari" />
              </Field>
              <Field label="Moda">
                <input name="moda" required className={inputClass} placeholder="Luring" />
              </Field>
            </div>
            <Field label="Deskripsi">
              <textarea name="deskripsi" required rows={2} className={inputClass} />
            </Field>
            <Field label="Tautan" hint="Opsional">
              <input name="tautan" className={inputClass} />
            </Field>
            <Field label="Skill yang diajarkan">
              <div className="flex flex-wrap gap-2 rounded-xl border border-[#E3E1D8] bg-[#FBFAF7] p-3 dark:border-[#1F3A33] dark:bg-[#0F1D19]">
                {skills.map((s) => (
                  <label
                    key={s.id}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E3E1D8] bg-white px-2.5 py-1.5 text-xs font-semibold transition select-none hover:border-[#0F2A24] has-checked:border-[#0F2A24] has-checked:bg-[#C5F04A] dark:border-[#1F3A33] dark:bg-[#132420] dark:has-checked:text-[#0F2A24]"
                  >
                    <input
                      type="checkbox"
                      name="skillIds"
                      value={s.id}
                      className="h-3.5 w-3.5 accent-[#0F2A24]"
                    />
                    {s.name}
                  </label>
                ))}
              </div>
            </Field>
            <Button type="submit" variant="accent" className="w-full sm:w-auto sm:self-start">
              Tambah Pelatihan
            </Button>
          </form>
        </Card>
      </Stagger>

      <div className="grid gap-3 sm:grid-cols-2">
        {trainings.map((t, i) => (
          <Stagger key={t.id} delay={0.12 + Math.min(i, 8) * 0.04}>
            <div className={`${surfaceCard} flex h-full flex-col p-4`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-balance">{t.title}</h3>
                <form action={deleteTrainingAction}>
                  <input type="hidden" name="trainingId" value={t.id} />
                  <button
                    type="submit"
                    title="Hapus"
                    className="rounded-lg px-2 py-1 text-sm text-[#B4B1A4] transition hover:bg-[#FBDFE0] hover:text-[#9E2A32] active:scale-90"
                  >
                    ×
                  </button>
                </form>
              </div>
              <p className="mt-0.5 text-xs text-[#54675F] dark:text-[#9FB3AC]">
                {t.penyelenggara} · {t.durasi} · {t.moda}
              </p>
              <div className="mt-3 flex flex-wrap gap-1">
                {t.skills.map((s) => (
                  <Badge key={s.id} color="blue">
                    {s.skill.name}
                  </Badge>
                ))}
              </div>
            </div>
          </Stagger>
        ))}
      </div>
    </div>
  );
}
