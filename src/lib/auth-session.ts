export const SESSION_COOKIE_NAME = "edutrack_user_id";

export function saveDemoSession(
  userId: string,
  remember: boolean,
): void {
  const maxAge = remember ? "; Max-Age=604800" : "";
  const secure =
    window.location.protocol === "https:" ? "; Secure" : "";

  document.cookie =
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(userId)}` +
    `; Path=/; SameSite=Lax${maxAge}${secure}`;
}

export function clearDemoSession(): void {
  const secure =
    window.location.protocol === "https:" ? "; Secure" : "";

  document.cookie =
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0` +
    `; SameSite=Lax${secure}`;
}