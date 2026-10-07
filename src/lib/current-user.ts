import { cookies } from "next/headers";

import { SESSION_COOKIE_NAME } from "@/lib/auth-session";
import { getUserById } from "@/services/user-service";
import type { User } from "@/types/user";

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!userId) {
    return null;
  }

  return getUserById(userId);
}