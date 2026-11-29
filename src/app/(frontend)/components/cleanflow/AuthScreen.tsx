"use client"

import { useState, useTransition, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { loginAction } from "../../actions"
import { Field, Icon, Logo } from "./ui"

export function AuthScreen() {
  const router = useRouter()
  const [error, setError] = useState("")
  const [pending, startTransition] = useTransition()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setError("")
    startTransition(async () => {
      const result = await loginAction(
        String(form.get("email")),
        String(form.get("password")),
      )
      if (!result.ok) return setError(result.error)
      router.refresh()
    })
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6 sm:p-12">
      <section className="w-full max-w-md">
        <div className="mb-12 flex justify-center">
          <Logo />
        </div>
        <p className="text-center text-sm font-semibold uppercase tracking-[.2em] text-teal-600">
          Welcome back
        </p>
        <h2 className="mt-3 text-center text-4xl font-semibold tracking-tight text-slate-950">
          Sign in to CleanFlow
        </h2>
        <p className="mt-3 text-center text-slate-500">
          Enter your account details to continue.
        </p>

        <form className="mt-9 space-y-5" onSubmit={submit}>
          <Field
            label="Email address"
            name="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
          />
          <Field
            label="Password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
          />
          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}
          <button
            disabled={pending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3.5 font-semibold text-white transition hover:bg-teal-700 disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
            {!pending && <Icon name="arrow" className="size-4" />}
          </button>
        </form>
        <p className="mt-7 text-center text-sm leading-6 text-slate-500">
          Need access? Contact your CleanFlow manager.
        </p>
      </section>
    </main>
  )
}

