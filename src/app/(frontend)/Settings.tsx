"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  updateMyProfileAction,
  changeMyPasswordAction,
} from "./actions"

type SettingsProps = {
  user: {
    id: string
    name: string
    email: string
    phone?: string | null
    role: "manager" | "cleaner"
  }
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"

const readonlyClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"

const buttonClass =
  "rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"

function Feedback({
  message,
  error,
}: {
  message: string
  error: string
}) {
  if (!message && !error) return null

  return (
    <div
      role={error ? "alert" : "status"}
      className={`rounded-xl px-4 py-3 text-sm font-medium ${
        error
          ? "bg-red-50 text-red-700"
          : "bg-teal-50 text-teal-700"
      }`}
    >
      {error || message}
    </div>
  )
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: string
}) {
  const [visible, setVisible] = useState(false)

  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </span>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          placeholder="Enter password"
          className={`${inputClass} pr-20`}
          required
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-teal-700"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  )
}

export default function Settings({ user }: SettingsProps) {
  const router = useRouter()

  const [name, setName] = useState(user.name)
  const [phone, setPhone] = useState(user.phone ?? "")

  const [profileBusy, setProfileBusy] = useState(false)
  const [profileMessage, setProfileMessage] = useState("")
  const [profileError, setProfileError] = useState("")

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState("")
  const [passwordError, setPasswordError] = useState("")

  useEffect(() => {
    setName(user.name)
    setPhone(user.phone ?? "")
  }, [user.id, user.name, user.phone])

  const profileChanged =
    name.trim() !== user.name ||
    phone.trim() !== (user.phone ?? "")

  async function saveProfile() {
    if (profileBusy) return

    setProfileBusy(true)
    setProfileMessage("")
    setProfileError("")

    try {
      const result = await updateMyProfileAction({
        name,
        phone,
      })

      if (!result.ok) {
        setProfileError(result.error)
        return
      }

      setProfileMessage("Your profile has been updated successfully.")
      router.refresh()
    } catch {
      setProfileError("Something went wrong. Please try again.")
    } finally {
      setProfileBusy(false)
    }
  }

  async function savePassword() {
    if (passwordBusy) return

    setPasswordBusy(true)
    setPasswordMessage("")
    setPasswordError("")

    try {
      const result = await changeMyPasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      })

      if (!result.ok) {
        setPasswordError(result.error)
        return
      }

      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")

      setPasswordMessage("Your password has been updated successfully.")
    } catch {
      setPasswordError("Something went wrong. Please try again.")
    } finally {
      setPasswordBusy(false)
    }
  }

  return (
    <div className="space-y-6">
      

      {/* MY PROFILE */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-4 border-b border-slate-100 p-5 sm:p-6">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-teal-100 text-xl font-bold text-teal-800">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-950">
              My profile
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage your personal details.
            </p>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            void saveProfile()
          }}
          className="space-y-5 p-5 sm:p-6"
        >
          <Feedback
            message={profileMessage}
            error={profileError}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Full name
              </span>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                className={inputClass}
                minLength={2}
                maxLength={100}
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Email address
              </span>

              <input
                type="email"
                value={user.email}
                className={readonlyClass}
                readOnly
              />

              <p className="mt-2 text-xs text-slate-400">
                Email address cannot be changed here.
              </p>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Phone number
              </span>

              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                placeholder="Enter your phone number"
                maxLength={30}
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Account type
              </span>

              <input
                type="text"
                value={user.role === "manager" ? "Manager" : "Cleaner"}
                className={readonlyClass}
                readOnly
              />
            </label>
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={profileBusy || !profileChanged}
              className={`${buttonClass} w-full sm:w-auto`}
            >
              {profileBusy ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      {/* ACCOUNT SECURITY */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-4 border-b border-slate-100 p-5 sm:p-6">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-teal-50 text-teal-700">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              <path d="M12 15v2" />
            </svg>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-950">
              Account security
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Update your account password.
            </p>
          </div>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            void savePassword()
          }}
          className="space-y-5 p-5 sm:p-6"
        >
          <Feedback
            message={passwordMessage}
            error={passwordError}
          />

          <PasswordField
            label="Current password"
            value={currentPassword}
            onChange={setCurrentPassword}
            autoComplete="current-password"
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <PasswordField
              label="New password"
              value={newPassword}
              onChange={setNewPassword}
              autoComplete="new-password"
            />

            <PasswordField
              label="Confirm new password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              autoComplete="new-password"
            />
          </div>

          <p className="text-xs text-slate-500">
            Your new password must contain at least 8 characters.
          </p>

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={
                passwordBusy ||
                !currentPassword ||
                newPassword.length < 8 ||
                !confirmPassword
              }
              className={`${buttonClass} w-full sm:w-auto`}
            >
              {passwordBusy ? "Updating..." : "Update password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}