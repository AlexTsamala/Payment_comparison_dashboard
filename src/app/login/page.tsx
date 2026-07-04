"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { FormInput } from "@/components/form/formInput";

type Mode = "sign-in" | "sign-up";
type LoginValues = { email: string; password: string };

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("sign-in");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setError(null);
    setInfo(null);

    const supabase = createClient();

    if (mode === "sign-in") {
      const { error } = await supabase.auth.signInWithPassword(values);
      if (error) {
        setError(error.message);
        return;
      }
      router.replace("/");
      router.refresh();
      return;
    }

    const { data, error } = await supabase.auth.signUp(values);
    if (error) {
      setError(error.message);
      return;
    }
    // When email confirmation is enabled, no session is returned yet.
    if (!data.session) {
      setInfo("ანგარიში შეიქმნა. დაადასტურეთ ელ. ფოსტა და შემდეგ შედით.");
      setMode("sign-in");
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>გადახდების შედარება</CardTitle>
          <CardDescription>
            {mode === "sign-in"
              ? "შედით სისტემაში დაფაზე წვდომისთვის."
              : "დასაწყებად შექმენით ანგარიში."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">იმეილი</Label>
              <FormInput
                control={control}
                name="email"
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                rules={{
                  required: "შეავსეთ ელ. ფოსტა",
                  pattern: {
                    value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
                    message: "არასწორი ელ. ფოსტის ფორმატი",
                  },
                }}
              />
              {errors.email ? (
                <p className="text-destructive text-sm" role="alert">
                  {errors.email.message}
                </p>
              ) : null}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">პასვორდი</Label>
              <FormInput
                control={control}
                name="password"
                id="password"
                type="password"
                autoComplete={
                  mode === "sign-in" ? "current-password" : "new-password"
                }
                placeholder="••••••••"
                rules={{
                  required: "შეიყვანეთ პაროლი",
                  minLength: { value: 6, message: "მინიმუმ 6 სიმბოლო" },
                }}
              />
              {errors.password ? (
                <p className="text-destructive text-sm" role="alert">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            {error ? (
              <p className="text-destructive text-sm" role="alert">
                {error}
              </p>
            ) : null}
            {info ? (
              <p className="text-muted-foreground text-sm" role="status">
                {info}
              </p>
            ) : null}

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting
                ? "გთხოვთ დაელოდოთ…"
                : mode === "sign-in"
                  ? "შესვლა"
                  : "ანგარიშის შექმნა"}
            </Button>
          </form>

          <div className="mt-4 text-center text-sm">
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground underline underline-offset-4"
              onClick={() => {
                setMode(mode === "sign-in" ? "sign-up" : "sign-in");
                setError(null);
                setInfo(null);
              }}
            >
              {mode === "sign-in"
                ? "არ გაქვთ ანგარიში? შექმენით"
                : "უკვე გაქვთ ანგარიში? შედით"}
            </button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
