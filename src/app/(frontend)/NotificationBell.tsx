"use client"

import { useEffect, useRef, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import {
  getNotificationsAction,
  markNotificationAsReadAction,
  markAllNotificationsAsReadAction,
  type AppNotification,
} from "./actions"

type NotificationBellProps = {
  onOpenJob?: (jobId: string) => void
}

export default function NotificationBell({
  onOpenJob,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const containerRef = useRef<HTMLDivElement>(null)

  async function loadNotifications() {
    try {
      const result = await getNotificationsAction()

      if (result.ok) {
        setNotifications(result.notifications)
        setUnreadCount(result.unreadCount)
        setError("")
      } else {
        setError(result.error)
      }
    } catch {
      setError("Could not load notifications.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  const supabase = createClient()

  void loadNotifications()

  const channel = supabase
    .channel("notifications-realtime")
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "notifications",
      },
      () => {
        void loadNotifications()
      }
    )
    .on(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "notifications",
      },
      () => {
        void loadNotifications()
      }
    )
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        void loadNotifications()
      }
    })

  return () => {
    void supabase.removeChannel(channel)
  }
}, [])

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false)
      }
    }

    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  async function handleNotification(
    notification: AppNotification
  ) {
    if (busy) return

    setBusy(true)

    try {
      if (!notification.is_read) {
        const result = await markNotificationAsReadAction(
          notification.id
        )

        if (!result.ok) {
          setError(result.error)
          return
        }

        await loadNotifications()
      }

      if (notification.job_id && onOpenJob) {
        onOpenJob(notification.job_id)
        setOpen(false)
      }
    } catch {
      setError("Could not update notification.")
    } finally {
      setBusy(false)
    }
  }

  async function handleMarkAll() {
    if (busy) return

    setBusy(true)

    try {
      const result = await markAllNotificationsAsReadAction()

      if (!result.ok) {
        setError(result.error)
        return
      }

      await loadNotifications()
    } catch {
      setError("Could not update notifications.")
    } finally {
      setBusy(false)
    }
  }

  function formatDate(date: string) {
    const minutes = Math.max(
      0,
      Math.floor(
        (Date.now() - new Date(date).getTime()) / 60000
      )
    )

    if (minutes < 1) return "Just now"
    if (minutes < 60) return `${minutes}m ago`

    const hours = Math.floor(minutes / 60)

    if (hours < 24) return `${hours}h ago`

    const days = Math.floor(hours / 24)

    if (days < 7) return `${days}d ago`

    return new Date(date).toLocaleDateString("en-AU")
  }

  return (
    <div ref={containerRef} className="md:relative">
      <button
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open)

          if (!open) {
            void loadNotifications()
          }
        }}
        className="relative grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-teal-500 hover:text-teal-700"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-teal-600 px-1.5 py-0.5 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute left-5 right-5 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl md:left-auto md:right-0 md:w-[380px]">

          {/* Header */}
          <div className="border-b border-slate-100 p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">
                Notifications
              </h2>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="rounded-lg px-2 py-1 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-900"
              >
                ×
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="text-xs text-slate-500">
                {unreadCount} unread notifications
              </p>

              {unreadCount > 0 && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleMarkAll}
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900 disabled:opacity-50"
                >
                  Mark all as read
                </button>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="m-3 rounded-lg bg-red-50 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Notifications list */}
          <div className="max-h-[60vh] overflow-y-auto p-2">
            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-10 text-center">
                <div className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-slate-100 text-xl text-slate-400">
                  ✓
                </div>

                <p className="text-sm font-semibold text-slate-700">
                  You're all caught up
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  New notifications will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <button
                  key={notification.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleNotification(notification)}
                  className={`mb-1 flex w-full items-start gap-3 rounded-xl p-3 text-left transition hover:bg-slate-100 disabled:opacity-70 ${
                    notification.is_read
                      ? "bg-white"
                      : "bg-teal-50/70"
                  }`}
                >
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-100 text-sm font-bold text-teal-700">
                    {notification.type === "job_completed"
                      ? "✓"
                      : notification.type === "job_started"
                        ? "▶"
                        : notification.type === "job_updated"
                          ? "↻"
                          : notification.type === "job_reassigned"
                            ? "↔"
                            : notification.type === "job_accepted"
                              ? "✓"
                              : "+"}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {notification.title}
                    </p>

                    <p className="mt-1 break-words text-xs leading-relaxed text-slate-600">
                      {notification.message}
                    </p>

                    <p className="mt-2 text-[11px] text-slate-400">
                      {formatDate(notification.created_at)}
                    </p>
                  </div>

                  {!notification.is_read && (
                    <span className="mt-2 size-2 shrink-0 rounded-full bg-teal-500" />
                  )}
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-slate-100 p-3 text-center">
            <p className="text-[11px] text-slate-400">
              Showing your latest notifications
            </p>
          </div>
        </div>
      )}
    </div>
  )
}