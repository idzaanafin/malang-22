import Link from "next/link";
import { registerCompanyAction } from "./actions";
import { Field, inputClass, Button } from "@/components/ui";
import { AuthLayout, FormError } from "@/components/auth-layout";

const KECAMATAN = ["Klojen", "Blimbing", "Sukun", "Lowokwaru", "Kedungkandang"];

export default async function DaftarPerusahaanPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <AuthLayout
      title="Daftar Perusahaan"
      caption="Lowongan ditinjau Admin sebelum tayang."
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
      <form action={registerCompanyAction} className="flex flex-col gap-4">
        <Field label="Nama perusahaan">
          <input name="companyName" required className={inputClass} />
        </Field>
        <Field label="Email">
          <input name="email" type="email" required className={inputClass} />
        </Field>
        <Field label="Kata sandi">
          <input name="password" type="password" required minLength={6} className={inputClass} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Industri">
            <input name="industri" required className={inputClass} placeholder="Ritel, F&B..." />
          </Field>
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
        </div>
        <Field label="Deskripsi" hint="Opsional">
          <textarea name="deskripsi" className={inputClass} rows={2} />
        </Field>
        <Button type="submit" className="mt-1 w-full">
          Daftar
        </Button>
      </form>
    </AuthLayout>
  );
}
