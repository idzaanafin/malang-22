import { prisma } from "@/lib/prisma";
import { addSkillAction, deleteSkillAction } from "./actions";
import {
  Card,
  Field,
  inputClass,
  Button,
  Badge,
  PageHeader,
  Stagger,
  displayFont,
} from "@/components/ui";

export default async function AdminSkillPage() {
  const skills = await prisma.skill.findMany({
    orderBy: { kategori: "asc" },
    include: {
      _count: { select: { jobSeekerSkills: true, requiredSkills: true } },
    },
  });

  const byCategory = skills.reduce<Record<string, typeof skills>>((acc, s) => {
    (acc[s.kategori] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Katalog Skill" subtitle={`${skills.length} skill baku`} />

      <Stagger delay={0.06}>
        <Card>
          <form action={addSkillAction} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-[2]">
              <Field label="Nama skill">
                <input name="name" required className={inputClass} />
              </Field>
            </div>
            <div className="flex-1">
              <Field label="Kategori">
                <input name="kategori" required className={inputClass} placeholder="Teknis" />
              </Field>
            </div>
            <Button type="submit" variant="accent" className="sm:shrink-0">
              Tambah
            </Button>
          </form>
        </Card>
      </Stagger>

      {Object.entries(byCategory).map(([kategori, items], gi) => (
        <Stagger key={kategori} delay={0.12 + gi * 0.06}>
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <span className="h-1 w-5 rounded-full bg-[#C5F04A]" />
              <h2 className={`${displayFont} text-sm font-extrabold`}>{kategori}</h2>
              <Badge color="neutral">{items.length}</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {items.map((s) => (
                <form key={s.id} action={deleteSkillAction}>
                  <input type="hidden" name="skillId" value={s.id} />
                  <button
                    type="submit"
                    title={`${s._count.jobSeekerSkills} pencari kerja · ${s._count.requiredSkills} lowongan — klik untuk hapus`}
                    className="group flex items-center gap-1.5 rounded-xl border border-[#E3E1D8] bg-[#F6F5F0] py-1.5 pr-2 pl-3 text-sm font-semibold transition hover:border-[#B3303A] hover:bg-[#FBDFE0] hover:text-[#9E2A32] active:scale-95 dark:border-[#1F3A33] dark:bg-[#0F1D19] dark:hover:bg-rose-500/10"
                  >
                    {s.name}
                    <span className="rounded-md bg-white px-1.5 py-0.5 font-mono text-[10px] dark:bg-[#1C322C]">
                      {s._count.jobSeekerSkills}/{s._count.requiredSkills}
                    </span>
                    <span className="text-[#B4B1A4] group-hover:text-[#9E2A32]">×</span>
                  </button>
                </form>
              ))}
            </div>
          </Card>
        </Stagger>
      ))}
    </div>
  );
}
