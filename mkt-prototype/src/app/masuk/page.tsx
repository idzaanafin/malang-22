import Link from "next/link";
import { loginAction } from "./actions";
import { Field, inputClass, Button } from "@/components/ui";
import { AuthLayout, FormError } from "@/components/auth-layout";

export default async function MasukPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <AuthLayout
      title="Masuk"
      caption="Satu pintu untuk semua peran."
      footer={
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm">
          <Link
            href="/pencari-kerja/daftar"
            className="font-semibold text-[#0F2A24] underline-offset-4 hover:underline dark:text-[#C5F04A]"
          >
            Daftar pencari kerja
          </Link>
          <Link
            href="/perusahaan/daftar"
            className="font-semibold text-[#0F2A24] underline-offset-4 hover:underline dark:text-[#C5F04A]"
          >
            Daftar perusahaan
          </Link>
        </div>
      }
    >
      <FormError message={error} />
      <form action={loginAction} className="flex flex-col gap-4">
        <Field label="Email">
          <input
            name="email"
            type="email"
            required
            className={inputClass}
            placeholder="nama@contoh.id"
          />
        </Field>
        <Field label="Kata sandi">
          <input name="password" type="password" required className={inputClass} />
        </Field>
        <Button type="submit" className="mt-1 w-full">
          Masuk
        </Button>
      </form>
    </AuthLayout>
  );
}
