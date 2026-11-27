import Link from "next/link";
import { registerJobSeekerAction } from "./actions";
import { Field, inputClass, Button } from "@/components/ui";
import { AuthLayout, FormError } from "@/components/auth-layout";

const KECAMATAN = ["Klojen", "Blimbing", "Sukun", "Lowokwaru", "Kedungkandang"];
const PENDIDIKAN = ["SMP", "SMA", "SMK", "D3", "S1"];

export default async function DaftarPencariKerjaPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <AuthLayout
      title="Daftar Pencari Kerja"
      caption="Lanjut isi keterampilan setelah akun dibuat."
      footer={
        <p className="text-center text-sm text-[#54675F] dark:text-[#9FB3AC]">
          Sudah punya akun?{" "}
          <Link
            href="/masuk"
            className="font-semibold text-[#0F2A24] underline-offset-4 hover:underline dark:text-[#C5F04A]"
          >
            Masuk
          </Link>
        </p>
      }
    >
      <FormError message={error} />
      <form action={registerJobSeekerAction} className="flex flex-col gap-4">
        <Field label="Nama lengkap">
          <input name="fullName" required className={inputClass} />
        </Field>
        <Field label="Email">
          <input name="email" type="email" required className={inputClass} />
        </Field>
        <Field label="Kata sandi">
          <input name="password" type="password" required minLength={6} className={inputClass} />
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
          <Field label="Pendidikan">
            <select name="pendidikan" required className={inputClass} defaultValue="">
              <option value="" disabled>
                Pilih
              </option>
              {PENDIDIKAN.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Jurusan" hint="Opsional">
          <input name="jurusan" className={inputClass} />
        </Field>
        <Button type="submit" className="mt-1 w-full">
          Daftar
        </Button>
      </form>
    </AuthLayout>
  );
}
