import { cookies } from "next/headers";
import { cycleTheme } from "@/app/actions";

export async function ThemeToggle() {
  const theme = (await cookies()).get("theme")?.value ?? "system";
  const label = theme === "day" ? "Day" : theme === "night" ? "Night" : "Auto";
  return (
    <form action={cycleTheme}>
      <button className="pt-btn pt-btn--quiet pt-btn--sm" aria-label={`Colour theme: ${label}. Change`}>
        <span className="pt-mono text-ink-muted">Theme</span> {label}
      </button>
    </form>
  );
}
