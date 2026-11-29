"use client"

import { useState } from "react"
import type { Job } from "./types"
import { Icon, type IconName } from "./ui"
import { formatDate, formatTime, money } from "./formatters"

export function Metric({
  icon,
  label,
  value,
  detail,
  accent,
}: {
  icon: IconName
  label: string
  value: string | number
  detail: string
  accent: string
}) {
  const colors: Record<string, string> = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-sky-50 text-sky-700",
    amber: "bg-amber-50 text-amber-700",
    violet: "bg-violet-50 text-violet-700",
  }
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
        </div>
        <span
          className={`grid size-11 place-items-center rounded-2xl ${colors[accent]}`}
        >
          <Icon name={icon} />
        </span>
      </div>
      <p className="mt-4 text-xs text-slate-400">{detail}</p>
    </div>
  )
}

export function JobCalendar({
  jobs,
  onSelect,
}: {
  jobs: Job[]
  onSelect: (job: Job) => void
}) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })

  const [selectedDay, setSelectedDay] = useState(() =>
  new Date().getDate()
)

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const today = new Date()

function isToday(day: number) {
  return (
    day === today.getDate() &&
    month === today.getMonth() &&
    year === today.getFullYear()
  )
}

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const monthLabel = new Intl.DateTimeFormat("en-AU", {
    month: "long",
    year: "numeric",
  }).format(currentMonth)

  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const cells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  function changeMonth(offset: number) {
  setCurrentMonth(new Date(year, month + offset, 1))
  setSelectedDay(1)
}

  function jobsForDay(day: number) {
    return jobs.filter((job) => {
      const date = new Date(job.scheduledAt)

      return (
        date.getFullYear() === year &&
        date.getMonth() === month &&
        date.getDate() === day
      )
    })
  }

  const statusColors: Record<Job["status"], string> = {
    scheduled: "bg-sky-50 text-sky-700",
    accepted: "bg-violet-50 text-violet-700",
    "in-progress": "bg-amber-50 text-amber-700",
    completed: "bg-emerald-50 text-emerald-700",
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 p-5">
        <h2 className="text-lg font-semibold text-slate-900">
          {monthLabel}
        </h2>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="rounded-lg border px-3 py-2 hover:bg-slate-50"
          >
            ←
          </button>

          <button
            type="button"
            onClick={() => setCurrentMonth(new Date(
              new Date().getFullYear(),
              new Date().getMonth(),
              1
            ))}
            className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="rounded-lg border px-3 py-2 hover:bg-slate-50"
          >
            →
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-200">
        {weekdays.map((day) => (
          <div
            key={day}
            className="py-3 text-center text-xs font-semibold text-slate-500"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {cells.map((day, index) => (
          <div
           key={index}
             className="min-h-14 border-b border-r border-slate-100 p-1 sm:min-h-28 sm:p-2"
          >
            {day !== null && (
              <>
                <button
  type="button"
  onClick={() => setSelectedDay(day)}
  className={`inline-flex size-8 items-center justify-center rounded-full text-sm font-semibold transition ${
    isToday(day)
      ? "bg-teal-600 text-white"
      : selectedDay === day
        ? "bg-teal-100 text-teal-800"
        : "text-slate-700 hover:bg-slate-100"
  }`}
>
  {day}
</button>
  {jobsForDay(day).length > 0 && (
  <div className="mt-1 flex justify-center sm:hidden">
    <span className="size-1.5 rounded-full bg-teal-500" />
  </div>
)}
                <div className="mt-2 hidden space-y-1 sm:block">
                  {jobsForDay(day).map((job) => (
                    <button
                      key={job.id}
                      type="button"
                      onClick={() => onSelect(job)}
                      className={`block w-full truncate rounded-md px-2 py-1 text-left text-xs font-medium hover:opacity-75 ${
                        statusColors[job.status]
                      }`}
                      title={job.title}
                    >
                      {new Date(job.scheduledAt).toLocaleTimeString(
                        "en-AU",
                        { hour: "numeric", minute: "2-digit" }
                      )}{" "}
                      {job.title}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

<div className="border-t border-slate-200 p-4 sm:hidden">
  <h3 className="mb-3 font-semibold text-slate-900">
    {new Date(year, month, selectedDay).toLocaleDateString("en-AU", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })}
  </h3>

  {jobsForDay(selectedDay).length === 0 ? (
    <p className="text-sm text-slate-500">
      No jobs scheduled for this day.
    </p>
  ) : (
    <div className="space-y-2">
      {jobsForDay(selectedDay).map((job) => (
        <button
          key={job.id}
          type="button"
          onClick={() => onSelect(job)}
          className="w-full rounded-xl border border-slate-200 p-3 text-left hover:border-teal-300"
        >
          <p className="font-semibold text-slate-900">
            {job.title}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            {new Date(job.scheduledAt).toLocaleTimeString("en-AU", {
              hour: "numeric",
              minute: "2-digit",
            })}
            {" · "}
            {job.serviceAddress}
          </p>

          <span className="mt-2 inline-block text-xs font-medium capitalize text-teal-700">
            {job.status}
          </span>
        </button>
      ))}
    </div>
  )}
</div>


    </div>
  )
}

export function JobList({
  title,
  jobs,
  onSelect,
}: {
  title: string
  jobs: Job[]
  onSelect: (job: Job) => void
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
        <h2 className="font-semibold">{title}</h2>
        <span className="text-xs font-semibold text-slate-400">
          {jobs.length} JOBS
        </span>
      </div>
      {jobs.length ? (
        <div className="divide-y divide-slate-100">
          {jobs.map((job) => (
            <button
              key={job.id}
              onClick={() => onSelect(job)}
              className="group grid w-full gap-4 px-6 py-5 text-left transition hover:bg-slate-50 sm:grid-cols-[auto_1fr_auto] sm:items-center"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-50 font-bold text-teal-700">
                {new Date(job.scheduledAt).getDate()}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{job.title}</p>
                  <Status value={job.status} />
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                  <Icon name="pin" className="size-3.5" />
                  {job.serviceAddress}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {job.clientName} · {formatDate(job.scheduledAt)}
                </p>
              </div>
              <div className="flex items-center justify-between gap-5 sm:justify-end">
                <div className="text-right">
                  <p className="text-sm font-semibold">
                    {formatTime(job.scheduledAt)}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {job.durationMinutes} min · {money(job.estimatedEarnings)}
                  </p>
                </div>
                <Icon
                  name="arrow"
                  className="size-4 text-slate-300 transition group-hover:translate-x-1 group-hover:text-teal-600"
                />
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="px-6 py-16 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
            <Icon name="calendar" />
          </span>
          <p className="mt-4 font-semibold">No jobs here yet</p>
          <p className="mt-1 text-sm text-slate-500">
            New assignments will appear here.
          </p>
        </div>
      )}
    </div>
  )
}

export function Status({ value }: { value: Job["status"] }) {
  const styles = {
    scheduled: "bg-sky-50 text-sky-700",
    accepted: "bg-violet-50 text-violet-700",
    "in-progress": "bg-amber-50 text-amber-700",
    completed: "bg-emerald-50 text-emerald-700",
  }
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${styles[value]}`}
    >
      {value.replace("-", " ")}
    </span>
  )
}

export function QuickAction({
  icon,
  label,
  action,
}: {
  icon: IconName
  label: string
  action: () => void
}) {
  return (
    <button
      onClick={action}
      className="rounded-xl bg-slate-50 p-4 text-left text-sm font-semibold text-slate-700 transition hover:bg-teal-50 hover:text-teal-700"
    >
      <Icon name={icon} className="mb-3 size-5" />
      {label}
    </button>
  )
}

export function EmptyPanel({
  icon,
  title,
  text,
}: {
  icon: IconName
  title: string
  text: string
}) {
  return (
    <div className="col-span-full rounded-2xl border border-slate-200 bg-white px-6 py-20 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-teal-50 text-teal-700">
        <Icon name={icon} />
      </span>
      <h2 className="mt-5 text-xl font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {text}
      </p>
    </div>
  )
}

