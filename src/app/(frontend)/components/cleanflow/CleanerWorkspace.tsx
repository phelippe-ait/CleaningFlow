"use client"

import { useState } from "react"
import NotificationBell from "../../NotificationBell"
import Settings from "../../Settings"
import type { DashboardProps, Job } from "./types"
import { Icon, Logo, type IconName } from "./ui"
import { formatDate, formatTime, money } from "./formatters"
import { JobCalendar, JobList, Metric, Status } from "./widgets"
import { JobDrawer } from "./JobDrawer"

export function CleanerWorkspace({
  user,
  jobs,
  notice,
  pending,
  selected,
  setNotice,
  setSelected,
  changeStatus,
  toggleChecklist,
  signOut,
  restoreJob,
}: {
  user: DashboardProps["user"]
  jobs: Job[]
  notice: string
  pending: boolean
  selected: Job | null
  setNotice: (notice: string) => void
  setSelected: (job: Job | null) => void
  changeStatus: (job: Job, status: Job["status"]) => void
  toggleChecklist: (
  checklistItemId: string,
  completed: boolean
) => void
  signOut: () => void
  restoreJob: (jobId: string) => void
}) {
  const [view, setView] = useState<
  "My day" | "All jobs" | "Calendar" | "Earnings" | "Archived" | "Settings"
>("My day")
  const activeJobs = jobs.filter(
  (job) => job.status !== "completed" && !job.archived
)

const completedJobs = jobs.filter(
  (job) => job.status === "completed" && !job.archived
)

const archivedJobs = jobs.filter(
  (job) => job.status === "completed" && job.archived
)
  const nextShift = activeJobs[0]
  const earned = completedJobs.reduce(
    (total, job) => total + job.estimatedEarnings,
    0,
  )
  const pendingEarnings = activeJobs.reduce(
    (total, job) => total + job.estimatedEarnings,
    0,
  )

  function primaryAction(job: Job) {
    if (job.status === "scheduled") changeStatus(job, "accepted")
    else if (job.status === "accepted") changeStatus(job, "in-progress")
    else setSelected(job)
  }

  const actionLabel = (status: Job["status"]) => {
    if (status === "scheduled") return "Accept shift"
    if (status === "accepted") return "Start shift"
    if (status === "in-progress") return "Continue shift"
    return "View details"
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-24 text-slate-950 md:pb-8">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 md:px-8">
          <Logo onClick={() => setView("My day")} />
          <div className="flex items-center gap-3">
            <NotificationBell
  onOpenJob={(jobId) => {
    const job = jobs.find((item) => item.id === jobId)

    if (job) {
      setSelected(job)
    } else {
      setNotice("Job not available. Please refresh and try again.")
    }
  }}
/>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user.name}</p>
              <p className="text-xs text-slate-400">Cleaner</p>
            </div>
            <span className="grid size-10 place-items-center rounded-xl bg-teal-100 font-bold text-teal-800">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <button
              onClick={signOut}
              className="grid size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-slate-950"
              aria-label="Sign out"
            >
              <Icon name="logout" className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-7 md:px-8 md:py-10">
        {notice && (
          <button
            onClick={() => setNotice("")}
            className="mb-6 w-full rounded-xl bg-teal-50 px-4 py-3 text-left text-sm font-medium text-teal-800"
          >
            {notice}
          </button>
        )}

        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-teal-700">
              {new Intl.DateTimeFormat("en-AU", {
                weekday: "long",
                day: "numeric",
                month: "long",
              }).format(new Date())}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              {view === "Settings"
  ? "Settings"
  : `Hi ${user.name.split(" ")[0]}, here's your day`}
            </h1>
            <p className="mt-2 text-slate-500">
              {view === "Settings"
  ? "Manage your personal information and account security."
  : "Review your assigned shifts and keep your progress up to date."}
            </p>
          </div>
          <div className="hidden rounded-xl border border-slate-200 bg-white p-1 md:flex">
            {(["My day", "All jobs", "Calendar", "Earnings", "Archived", "Settings"] as const).map((item) => (
              <button
                key={item}
                onClick={() => setView(item)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                  view === item
                    ? "bg-slate-950 text-white"
                    : "text-slate-500 hover:text-slate-950"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
{view === "Settings" && (
  <div className="mt-8">
    <Settings user={user} />
  </div>
)}
            {view === "Calendar" && (
  <div className="mt-8">
    <JobCalendar
      jobs={jobs.filter((job) => !job.archived)}
      onSelect={setSelected}
    />
  </div>
)}

        {view === "My day" && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <Metric
                icon="calendar"
                label="Assigned shifts"
                value={activeJobs.length}
                detail={`${jobs.filter((job) => job.status === "accepted").length} accepted`}
                accent="teal"
              />
              <Metric
                icon="clock"
                label="Hours scheduled"
                value={`${Math.round(activeJobs.reduce((sum, job) => sum + job.durationMinutes, 0) / 60)}h`}
                detail="Across upcoming shifts"
                accent="blue"
              />
              <Metric
                icon="money"
                label="Expected earnings"
                value={money(pendingEarnings)}
                detail="From active assignments"
                accent="amber"
              />
            </div>

            {nextShift ? (
              <section className="mt-7 overflow-hidden rounded-3xl bg-slate-950 text-white shadow-xl shadow-slate-300/30">
                <div className="grid lg:grid-cols-[1fr_auto]">
                  <div className="p-6 md:p-9">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-sm font-semibold uppercase tracking-[.16em] text-teal-300">
                        {nextShift.status === "in-progress"
                          ? "Shift in progress"
                          : "Your next shift"}
                      </p>
                      <Status value={nextShift.status} />
                    </div>
                    <h2 className="mt-5 text-3xl font-semibold tracking-tight">
                      {nextShift.title}
                    </h2>
                    <p className="mt-2 text-slate-400">
                      {nextShift.clientName}
                    </p>
                    <div className="mt-7 grid gap-4 text-sm sm:grid-cols-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-teal-300">
                          <Icon name="calendar" className="size-4" />
                        </span>
                        <span>
                          <span className="block text-xs text-slate-500">
                            Date
                          </span>
                          {formatDate(nextShift.scheduledAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-teal-300">
                          <Icon name="clock" className="size-4" />
                        </span>
                        <span>
                          <span className="block text-xs text-slate-500">
                            Time
                          </span>
                          {formatTime(nextShift.scheduledAt)} ·{" "}
                          {nextShift.durationMinutes} min
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-teal-300">
                          <Icon name="money" className="size-4" />
                        </span>
                        <span>
                          <span className="block text-xs text-slate-500">
                            Earnings
                          </span>
                          {money(nextShift.estimatedEarnings)}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelected(nextShift)}
                      className="mt-7 flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white"
                    >
                      <Icon name="pin" className="size-4" />
                      {nextShift.serviceAddress}
                      <Icon name="arrow" className="size-4" />
                    </button>
                  </div>
                  <div className="flex flex-col justify-center gap-3 border-t border-white/10 bg-white/5 p-6 lg:min-w-64 lg:border-l lg:border-t-0">
                    <button
                      disabled={pending}
                      onClick={() => primaryAction(nextShift)}
                      className="rounded-xl bg-teal-400 px-6 py-3.5 font-semibold text-slate-950 hover:bg-teal-300 disabled:opacity-50"
                    >
                      {pending ? "Updating…" : actionLabel(nextShift.status)}
                    </button>
                    <button
                      onClick={() => setSelected(nextShift)}
                      className="rounded-xl border border-white/15 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                    >
                      View shift details
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <section className="mt-7 rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-teal-50 text-teal-700">
                  <Icon name="check" />
                </span>
                <h2 className="mt-5 text-xl font-semibold">
                  You’re all caught up
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  New assigned shifts will appear here.
                </p>
              </section>
            )}

            <section className="mt-8">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold">
                    Upcoming assignments
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Only jobs assigned to your account are shown.
                  </p>
                </div>
                <button
                  onClick={() => setView("All jobs")}
                  className="text-sm font-semibold text-teal-700"
                >
                  View all
                </button>
              </div>
              <CleanerJobGrid
                jobs={activeJobs}
                pending={pending}
                onOpen={setSelected}
                onAction={primaryAction}
                actionLabel={actionLabel}
              />
            </section>
          </>
        )}

        {view === "All jobs" && (
          <section className="mt-8">
            <div className="mb-5">
              <h2 className="text-xl font-semibold">All assigned jobs</h2>
              <p className="mt-1 text-sm text-slate-500">
                Upcoming and completed shifts assigned to you.
              </p>
            </div>
            <CleanerJobGrid
              jobs={jobs.filter((job) => !job.archived)}
              pending={pending}
              onOpen={setSelected}
              onAction={primaryAction}
              actionLabel={actionLabel}
            />
          </section>
        )}

        {view === "Earnings" && (
          <section className="mt-8 grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
            <div className="rounded-3xl bg-slate-950 p-7 text-white">
              <p className="text-sm text-slate-400">Completed earnings</p>
              <p className="mt-3 text-5xl font-semibold tracking-tight">
                {money(earned)}
              </p>
              <p className="mt-4 text-sm text-slate-400">
                Across {completedJobs.length} completed{" "}
                {completedJobs.length === 1 ? "shift" : "shifts"}
              </p>
            </div>
            <JobList
              title="Completed shifts"
              jobs={completedJobs}
              onSelect={setSelected}
            />
          </section>
        )}
      </div>

      {view === "Archived" && (
  <section className="mx-auto mt-8 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
    <h2 className="text-xl font-semibold">
      Archived jobs
    </h2>

    <p className="mt-1 text-sm text-slate-500">
      Completed jobs you have archived.
    </p>

    {archivedJobs.length === 0 ? (
      <p className="mt-6 text-sm text-slate-500">
        No archived jobs yet.
      </p>
    ) : (
      <div className="mt-5 space-y-3">
        {archivedJobs.map((job) => (
  <div
    key={job.id}
    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
  >
    <button
      type="button"
      onClick={() => setSelected(job)}
      className="min-w-0 flex-1 text-left"
    >
      <p className="font-semibold">{job.title}</p>
      <p className="mt-1 text-sm text-slate-500">
        {job.serviceAddress}
      </p>
      <p className="mt-1 text-xs text-slate-400">
        {new Date(job.scheduledAt).toLocaleDateString("en-AU")}
      </p>
    </button>

    <button
      type="button"
      disabled={pending}
      onClick={() => restoreJob(job.id)}
      className="rounded-xl border border-teal-600 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-50 disabled:opacity-50"
    >
      Restore job
    </button>
  </div>
))}
      </div>
    )}
  </section>
)}

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-slate-200 bg-white/95 px-3 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur md:hidden">
        {([
  ["My day", "grid"],
  ["All jobs", "briefcase"],
  ["Calendar", "calendar"],
  ["Earnings", "money"],
  ["Archived", "clock"],
  ["Settings", "settings"],
] as [typeof view, IconName][]).map(([item, icon]) => (
          <button
            key={item}
            onClick={() => setView(item)}
            className={`flex flex-col items-center gap-1 py-1 text-xs font-semibold ${
              view === item ? "text-teal-700" : "text-slate-400"
            }`}
          >
            <Icon name={icon} className="size-5" />
            {item}
          </button>
        ))}
      </nav>

      {selected && (
        <JobDrawer
          job={selected}
          pending={pending}
          isManager={false}
          close={() => setSelected(null)}
          changeStatus={changeStatus}
          toggleChecklist={toggleChecklist}
        />
      )}
    </main>
  )
}

function CleanerJobGrid({
  jobs,
  pending,
  onOpen,
  onAction,
  actionLabel,
}: {
  jobs: Job[]
  pending: boolean
  onOpen: (job: Job) => void
  onAction: (job: Job) => void
  actionLabel: (status: Job["status"]) => string
}) {
  if (!jobs.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
        <p className="font-semibold">No assigned jobs here</p>
        <p className="mt-1 text-sm text-slate-500">
          Your manager’s next assignment will appear automatically.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {jobs.map((job) => (
        <article
          key={job.id}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/20"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <Status value={job.status} />
              <h3 className="mt-3 text-lg font-semibold">
  <button
    type="button"
    onClick={() => onOpen(job)}
    className="text-left transition hover:text-teal-700 hover:underline"
  >
    {job.title}
  </button>
</h3>
              <p className="mt-1 text-sm text-slate-500">{job.clientName}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatTime(job.scheduledAt)}</p>
              <p className="mt-1 text-xs text-slate-400">
                {formatDate(job.scheduledAt)}
              </p>
            </div>
          </div>
          <button
            onClick={() => onOpen(job)}
            className="mt-5 flex w-full items-center gap-2 rounded-xl bg-slate-50 px-3 py-3 text-left text-sm text-slate-600 hover:bg-teal-50 hover:text-teal-800"
          >
            <Icon name="pin" className="size-4 shrink-0" />
            <span className="truncate">{job.serviceAddress}</span>
          </button>
          <div className="mt-4">
  <p className="text-sm font-semibold">
    {job.durationMinutes} min · {money(job.estimatedEarnings)}
  </p>

  <div className="mt-4 flex flex-wrap gap-2">
    {job.status !== "completed" && (
      <button
        type="button"
        onClick={() => onOpen(job)}
        className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700"
      >
        View shift details
      </button>
    )}

    <button
      type="button"
      disabled={pending}
      onClick={() =>
        job.status === "completed" ? onOpen(job) : onAction(job)
      }
      className="flex-1 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-default disabled:bg-slate-100 disabled:text-slate-500"
    >
      {actionLabel(job.status)}
    </button>
  </div>
</div>
        </article>
      ))}
    </div>
  )
}

