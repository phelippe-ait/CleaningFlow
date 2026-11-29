"use client"

import { useEffect, useState } from "react"
import { toggleJobArchiveAction, updateJobAction } from "../../actions"
import type { Job } from "./types"
import { Field, Icon, type IconName } from "./ui"
import { formatDate, formatTime, money } from "./formatters"
import { Status } from "./widgets"

function JobTimer({
  actualStart,
  actualEnd,
}: {
  actualStart: string
  actualEnd: string | null
}) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (actualEnd) return

    setNow(Date.now())

    const interval = setInterval(() => {
      setNow(Date.now())
    }, 1000)

    return () => clearInterval(interval)
  }, [actualStart, actualEnd])

  const start = new Date(actualStart).getTime()
  const end = actualEnd ? new Date(actualEnd).getTime() : now

  const totalSeconds = Math.max(0, Math.floor((end - start) / 1000))

  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const formattedTime = [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":")

  return (
    <div className="mt-5 rounded-2xl border border-teal-100 bg-teal-50 p-5 text-center">
      <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
        {actualEnd ? "Total time worked" : "Time worked"}
      </p>

      <p className="mt-2 text-4xl font-bold tabular-nums text-teal-900">
        {formattedTime}
      </p>

      <p className="mt-2 text-sm text-teal-700">
        {actualEnd ? "Job completed" : "Timer running"}
      </p>

      <div className="mt-4 space-y-2 border-t border-teal-200 pt-4 text-sm">
  <div className="flex justify-between">
    <span>Started at</span>
    <strong>
      {new Date(actualStart).toLocaleTimeString("en-AU", {
        hour: "numeric",
        minute: "2-digit",
      })}
    </strong>
  </div>

  {actualEnd && (
    <div className="flex justify-between">
      <span>Completed at</span>
      <strong>
        {new Date(actualEnd).toLocaleTimeString("en-AU", {
          hour: "numeric",
          minute: "2-digit",
        })}
      </strong>
    </div>
  )}
</div>

    </div>
  )
}


export function JobDrawer({
  job,
  pending,
  isManager,
  close,
  changeStatus,
  toggleChecklist,
}: {
  job: Job
  pending: boolean
  isManager: boolean
  close: () => void
  changeStatus: (job: Job, status: Job["status"]) => void
  toggleChecklist: (
    checklistItemId: string,
    completed: boolean
  ) => void
}) {
  const [editing, setEditing] = useState(false)

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/35 backdrop-blur-sm"
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <aside className="ml-auto flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="border-b border-slate-100 p-6">
          <div className="flex items-center justify-between">
            <Status value={job.status} />
            <button
              onClick={close}
              className="grid size-10 place-items-center rounded-xl bg-slate-100"
            >
              <Icon name="close" />
            </button>
          </div>
          <h2 className="mt-5 text-3xl font-semibold tracking-tight">
            {job.title}
          </h2>

          {job.actualStart && (
  <JobTimer
    actualStart={job.actualStart}
    actualEnd={job.actualEnd}
  />
)}

          {isManager && (
  <button
    type="button"
    onClick={() => setEditing(true)}
    className="mt-3 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
  >
    Edit job
  </button>
  
)}
{editing && isManager && (
  <form
  onSubmit={(event) => {
    event.preventDefault()

    const form = new FormData(event.currentTarget)

    const scheduledAt = String(form.get("scheduledAt"))
    const start = new Date(scheduledAt)

    if (Number.isNaN(start.getTime())) {
      alert("Please enter a valid date and time.")
      return
    }

    void (async () => {
      const result = await updateJobAction(job.id, {
        title: String(form.get("title") ?? ""),
        scheduledAt: start.toISOString(),
        durationMinutes: Number(form.get("durationMinutes")),
        estimatedEarnings: Number(form.get("estimatedEarnings")),
        instructions: String(form.get("instructions") ?? ""),
        serviceAddress: String(form.get("serviceAddress") ?? ""),
suburb: String(form.get("suburb") ?? ""),
postcode: String(form.get("postcode") ?? ""),
      })

      if (!result.ok) {
        alert(result.error)
        return
      }

      setEditing(false)
      window.location.reload()
    })()
  }}
    className="mt-4 space-y-4 rounded-2xl border border-teal-200 bg-teal-50 p-4"
  >
    <h3 className="text-lg font-semibold">
      Edit cleaning job
    </h3>

    <label className="block text-sm font-medium">
      Job title
      <input
        name="title"
        type="text"
        defaultValue={job.title}
        required
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3"
      />
    </label>


<label className="block text-sm font-medium">
  Service address
  <input
    name="serviceAddress"
    type="text"
    defaultValue={job.serviceAddress}
    required
    className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3"
  />
</label>

<label className="block text-sm font-medium">
  Suburb
  <input
    name="suburb"
    type="text"
    defaultValue={job.suburb ?? ""}
    required
    className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3"
  />
</label>

<label className="block text-sm font-medium">
  Postcode
  <input
    name="postcode"
    type="text"
    defaultValue={job.postcode ?? ""}
    required
    maxLength={4}
    pattern="[0-9]{4}"
    className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3"
  />
</label>


      <label className="block text-sm font-medium">
  Date and time
  <input
    name="scheduledAt"
    type="datetime-local"
    defaultValue={(() => {
      const date = new Date(job.scheduledAt)
      const local = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
      )
      return local.toISOString().slice(0, 16)
    })()}
    required
    className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3"
  />
</label>

<label className="block text-sm font-medium">
  Duration (minutes)
  <input
    name="durationMinutes"
    type="number"
    min="15"
    step="1"
    defaultValue={job.durationMinutes}
    required
    className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3"
  />
</label>

    <label className="block text-sm font-medium">
      Instructions
      <textarea
        name="instructions"
        defaultValue={job.instructions ?? ""}
        rows={3}
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3"
      />
    </label>

    <label className="block text-sm font-medium">
      Estimated earnings (AUD)
      <input
        name="estimatedEarnings"
        type="number"
        min="0"
        step="0.01"
        defaultValue={job.estimatedEarnings}
        className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3"
      />
    </label>

    <div className="flex gap-3">
      <button
        type="button"
        onClick={() => setEditing(false)}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm"
      >
        Cancel
      </button>

      <button
        type="submit"
        className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white"
      >
        Save changes
      </button>
    </div>
  </form>
)}

          <p className="mt-2 text-slate-500">{job.clientName}</p>
        </div>
        <div className="flex-1 space-y-7 p-6">
          <div className="grid grid-cols-2 gap-3">
            <Info
              icon="calendar"
              label="Date"
              value={formatDate(job.scheduledAt)}
            />
            <Info
              icon="clock"
              label="Time"
              value={`${formatTime(job.scheduledAt)} · ${job.durationMinutes} min`}
            />
            <Info
              icon="money"
              label="Earnings"
              value={money(job.estimatedEarnings)}
            />
            <Info
              icon="team"
              label="Cleaner"
              value={
                typeof job.cleaner === "string" ? "Assigned" : job.cleaner.name
              }
            />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Location
            </p>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.serviceAddress)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 flex items-center justify-between rounded-2xl border border-slate-200 p-4 transition hover:border-teal-300 hover:bg-teal-50"
            >
              <span className="flex items-center gap-3 text-sm font-medium">
                <span className="grid size-10 place-items-center rounded-xl bg-teal-50 text-teal-700">
                  <Icon name="pin" />
                </span>
                {job.serviceAddress}
              </span>
              <Icon name="arrow" className="size-4" />
            </a>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Instructions
            </p>
            <p className="mt-3 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              {job.instructions ||
                "Complete the standard clean and conduct a final quality check before leaving."}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Checklist
            </p>
            <div className="mt-3 space-y-2">
              {(job.checklist?.length
                ? job.checklist
                : [
                    { task: "Review property instructions" },
                    { task: "Complete cleaning service" },
                    { task: "Final quality check" },
                  ]
              ).map((item, index) => (
                <button
  type="button"
  key={item.id || index}
  disabled={
    pending ||
    isManager ||
    !item.id
  }
  onClick={() => {
    if (item.id) {
      toggleChecklist(item.id, !item.completed)
    }
  }}
  className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left text-sm transition-colors hover:bg-slate-50 disabled:cursor-default"
>
                  <span
                    className={`grid size-6 place-items-center rounded-lg border ${
                      item.completed
                        ? "border-teal-500 bg-teal-500 text-white"
                        : "border-slate-200 text-transparent"
                    }`}
                  >
                    <Icon name="check" className="size-3.5" />
                  </span>
                  {item.task}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="sticky bottom-0 border-t border-slate-100 bg-white p-6">

              {!isManager && job.status === "completed" && !job.archived && (
  <button
    type="button"
    disabled={pending}
    onClick={() => {
      if (!window.confirm("Archive this completed job?")) return

      void (async () => {
        const result = await toggleJobArchiveAction(job.id, true)

        if (!result.ok) {
          alert(result.error)
          return
        }

        window.location.reload()
      })()
    }}
    className="w-full rounded-xl bg-slate-900 py-3.5 font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
  >
    Archive Job
  </button>
)}

          {!isManager && job.status === "scheduled" && (
            <button
              disabled={pending}
              onClick={() => changeStatus(job, "accepted")}
              className="w-full rounded-xl bg-slate-950 py-3.5 font-semibold text-white hover:bg-teal-700"
            >
              Accept shift
            </button>
          )}
          {!isManager && job.status === "accepted" && (
            <button
              disabled={pending}
              onClick={() => changeStatus(job, "in-progress")}
              className="w-full rounded-xl bg-slate-950 py-3.5 font-semibold text-white hover:bg-teal-700"
            >
              Start shift
            </button>
          )}
          {!isManager && job.status === "in-progress" && (
            <button
              disabled={pending}
              onClick={() => changeStatus(job, "completed")}
              className="w-full rounded-xl bg-teal-600 py-3.5 font-semibold text-white hover:bg-teal-700"
            >
              Complete shift
            </button>
          )}
          {job.status === "completed" && (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3.5 font-semibold text-emerald-700">
              <Icon name="check" /> Job completed
            </div>
          )}
          {isManager && job.status !== "completed" && (
            <div className="rounded-xl bg-slate-50 px-4 py-3 text-center text-sm font-medium text-slate-600">
              Shift progress is updated by the assigned cleaner.
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}

function Info({
  icon,
  label,
  value,
}: {
  icon: IconName
  label: string
  value: string
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <Icon name={icon} className="size-4 text-teal-600" />
      <p className="mt-3 text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  )
}
