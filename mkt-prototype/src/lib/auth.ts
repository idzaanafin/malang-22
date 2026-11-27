import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { getSession, type SessionPayload } from "@/lib/session";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/masuk");
  return session;
}

export async function requireRole(
  role: SessionPayload["role"]
): Promise<SessionPayload> {
  const session = await requireSession();
  if (session.role !== role) redirect("/");
  return session;
}
