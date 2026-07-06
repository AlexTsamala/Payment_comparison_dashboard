import { Dashboard } from "@/components/dashboard/dashboard";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold tracking-tight">
              გადახდების შედარების დეშბორდი
            </h1>
            <p className="text-muted-foreground text-sm">
              საბანკო გადარიცხვების დაკავშირება კომპანიებთან და ხელშეკრულებებთან
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Dashboard />
      </main>
    </div>
  );
}
