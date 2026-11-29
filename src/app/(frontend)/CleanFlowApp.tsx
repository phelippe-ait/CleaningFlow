"use client"

import {
  useMemo,
  useState,
  useTransition,
  useEffect,
  useRef,
} from "react"
import { useRouter } from "next/navigation"
import {
  createCleanerAction,
  updateCleanerAction,
  createJobAction,
  createClientAction,
  updateClientAction,
  deleteClientAction,
  createPropertyAction,
  updatePropertyAction,
  deletePropertyAction,
  logoutAction,
  updateJobStatusAction,
  updateChecklistAction,
  toggleJobArchiveAction,
} from "./actions"
import NotificationBell from "./NotificationBell"
import Settings from "./Settings"

import type { Cleaner, DashboardProps, Job } from "./components/cleanflow/types"
import { Icon, Logo, type IconName } from "./components/cleanflow/ui"
import { money } from "./components/cleanflow/formatters"
import { CleanerWorkspace } from "./components/cleanflow/CleanerWorkspace"
import { JobCalendar, JobList, Metric, QuickAction } from "./components/cleanflow/widgets"
import { NewCleanerModal, NewJobModal } from "./components/cleanflow/modals"
import { JobDrawer } from "./components/cleanflow/JobDrawer"
export { AuthScreen } from "./components/cleanflow/AuthScreen"

export function Dashboard({
  user,
  jobs,
  cleaners,
  clients,
  clientCount,
  propertyCount,
}: DashboardProps) {
  const router = useRouter()
  const [tab, setTab] = useState("Overview")
  const [query, setQuery] = useState("")

  const searchRef = useRef<HTMLDivElement>(null)

useEffect(() => {
  function handleClickOutside(event: MouseEvent) {
    if (
      searchRef.current &&
      !searchRef.current.contains(event.target as Node)
    ) {
      setQuery("")
    }
  }

  function handleEscape(event: KeyboardEvent) {
    if (event.key === "Escape") {
      setQuery("")
    }
  }

  document.addEventListener("mousedown", handleClickOutside)
  document.addEventListener("keydown", handleEscape)

  return () => {
    document.removeEventListener("mousedown", handleClickOutside)
    document.removeEventListener("keydown", handleEscape)
  }
}, [])

  const [editingCleaner, setEditingCleaner] =
  useState<Cleaner | null>(null)

const [editCleanerError, setEditCleanerError] =
  useState("")
  const [cleanerSearch, setCleanerSearch] = useState("")

const [cleanerFilter, setCleanerFilter] = useState<
  "all" | "active" | "inactive"
>("all")

const [selectedCleanerId, setSelectedCleanerId] = useState<
  string | null
>(null)
  const [clientSearch, setClientSearch] = useState("")
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null)

const [expandedPropertyId, setExpandedPropertyId] = useState<string | null>(null)
  const [newClient, setNewClient] = useState(false)
const [clientError, setClientError] = useState("")
const [editingClient, setEditingClient] = useState<
  DashboardProps["clients"][number] | null
>(null)

const [deletingClient, setDeletingClient] = useState<
  DashboardProps["clients"][number] | null
>(null)

const [deleteClientError, setDeleteClientError] = useState("")
const [propertyClient, setPropertyClient] = useState<
  DashboardProps["clients"][number] | null
>(null)

const [propertyError, setPropertyError] = useState("")
const [editingProperty, setEditingProperty] = useState<
  DashboardProps["clients"][number]["properties"][number] | null
>(null)

const [deletingProperty, setDeletingProperty] = useState<
  DashboardProps["clients"][number]["properties"][number] | null
>(null)

const [deletePropertyError, setDeletePropertyError] = useState("")
const [clientFilter, setClientFilter] = useState<
  "all" | "active" | "inactive"
>("all")
  const [mobileNav, setMobileNav] = useState(false)
  const [newJob, setNewJob] = useState(false)
  const [newCleaner, setNewCleaner] = useState(false)
  const [cleanerError, setCleanerError] = useState("")
  const [selected, setSelected] = useState<Job | null>(null)
  const [notice, setNotice] = useState("")
  const [pending, startTransition] = useTransition()
  const [scheduleView, setScheduleView] = useState<"list" | "calendar">("list")
  const [earningsPeriod, setEarningsPeriod] = useState<
  "all" | "week" | "month" | "custom"
>("all")

const [earningsCleaner, setEarningsCleaner] = useState("all")

const [earningsFrom, setEarningsFrom] = useState("")
const [earningsTo, setEarningsTo] = useState("")
  const [scheduleFilter, setScheduleFilter] = useState<
  "all" | "active" | "completed"
>("all")
  const manager = user.role === "manager"
const selectedClient = clients.find(
  (client) => client.id === selectedClientId
) ?? null

const selectedCleaner = cleaners.find(
  (cleaner) => cleaner.id === selectedCleanerId
) ?? null

const selectedCleanerJobs = jobs.filter(
  (job) =>
    typeof job.cleaner !== "string" &&
    job.cleaner.id === selectedCleanerId
)

const selectedCleanerCompletedJobs =
  selectedCleanerJobs.filter(
    (job) => job.status === "completed"
  )

const selectedCleanerWorkedMinutes =
  selectedCleanerCompletedJobs.reduce((total, job) => {
    if (!job.actualStart || !job.actualEnd) {
      return total
    }

    const start = new Date(job.actualStart).getTime()
    const end = new Date(job.actualEnd).getTime()

    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return total
    }

    return total + Math.max(0, (end - start) / 60000)
  }, 0)

const selectedCleanerHours = Math.floor(
  selectedCleanerWorkedMinutes / 60
)

const selectedCleanerMinutes = Math.floor(
  selectedCleanerWorkedMinutes % 60
)

const selectedCleanerEarnings =
  selectedCleanerCompletedJobs.reduce(
    (total, job) => total + job.estimatedEarnings,
    0
  )

const activeCleanerCount = cleaners.filter(
  (cleaner) => cleaner.isActive === true
).length

const filteredCleaners = cleaners.filter((cleaner) => {
  const search = cleanerSearch.trim().toLowerCase()

  const matchesSearch =
    cleaner.name.toLowerCase().includes(search) ||
    cleaner.email.toLowerCase().includes(search) ||
    (cleaner.phone ?? "").toLowerCase().includes(search)

  const matchesStatus =
    cleanerFilter === "all" ||
    (cleanerFilter === "active" && cleaner.isActive === true) ||
    (cleanerFilter === "inactive" && cleaner.isActive === false)

  return matchesSearch && matchesStatus
})
  const filteredClients = clients.filter((client) => {
  const search = clientSearch.trim().toLowerCase()

  const searchableText = [
    client.full_name,
    client.email,
    client.phone,
    ...client.properties.map((property) =>
      [
        property.address_line1,
        property.address_line2,
        property.suburb,
        property.state,
        property.postcode,
      ].filter(Boolean).join(" ")
    ),
  ].filter(Boolean).join(" ").toLowerCase()

  const matchesSearch = searchableText.includes(search)

  const matchesStatus =
    clientFilter === "all" ||
    (clientFilter === "active" && client.is_active) ||
    (clientFilter === "inactive" && !client.is_active)

  return matchesSearch && matchesStatus
})

  const filtered = useMemo(
    () =>
      jobs.filter((job) =>
        (manager || !job.archived) &&
        `${job.title} ${job.clientName} ${job.serviceAddress}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [jobs, query],
  )

  const globalSearch = query.trim().toLowerCase()

const globalJobResults = globalSearch
  ? jobs.filter((job) =>
      `${job.title} ${job.clientName} ${job.serviceAddress}`
        .toLowerCase()
        .includes(globalSearch)
    ).slice(0, 5)
  : []

const globalClientResults = globalSearch
  ? clients.filter((client) =>
      [client.full_name, client.email, client.phone]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(globalSearch)
    ).slice(0, 5)
  : []

const globalPropertyResults = globalSearch
  ? clients.flatMap((client) =>
      client.properties.map((property) => ({
        ...property,
        clientId: client.id,
        clientName: client.full_name,
      }))
    ).filter((property) =>
      [
        property.property_name,
        property.address_line1,
        property.address_line2,
        property.suburb,
        property.state,
        property.postcode,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(globalSearch)
    ).slice(0, 5)
  : []

const globalCleanerResults = globalSearch
  ? cleaners.filter((cleaner) =>
      [cleaner.name, cleaner.email, cleaner.phone]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(globalSearch)
    ).slice(0, 5)
  : []

  const scheduleJobs = filtered.filter((job) => {
  if (scheduleFilter === "completed") {
    return job.status === "completed"
  }

  if (scheduleFilter === "active") {
    return job.status !== "completed"
  }

  return true
})

  const upcoming = filtered.filter((job) => job.status !== "completed")
  const completed = jobs.filter(
  (job) =>
    job.status === "completed" &&
    (manager || !job.archived)
)

const archived = jobs.filter(
  (job) =>
    !manager &&
    job.status === "completed" &&
    job.archived
)
  const earnings = jobs.reduce(
    (sum, job) =>
      sum + (job.status === "completed" ? job.estimatedEarnings : 0),
    0,
  )

  const now = new Date()

const weekStart = new Date(now)
weekStart.setHours(0, 0, 0, 0)
weekStart.setDate(
  now.getDate() - ((now.getDay() + 6) % 7)
)

const weekEnd = new Date(weekStart)
weekEnd.setDate(weekStart.getDate() + 7)

const monthStart = new Date(
  now.getFullYear(),
  now.getMonth(),
  1
)

const monthEnd = new Date(
  now.getFullYear(),
  now.getMonth() + 1,
  1
)

const weeklyEarnings = completed
  .filter((job) => {
    const date = new Date(job.actualEnd ?? job.scheduledAt)
    return date >= weekStart && date < weekEnd
  })
  .reduce((sum, job) => sum + job.estimatedEarnings, 0)

const monthlyEarnings = completed
  .filter((job) => {
    const date = new Date(job.actualEnd ?? job.scheduledAt)
    return date >= monthStart && date < monthEnd
  })
  .reduce((sum, job) => sum + job.estimatedEarnings, 0)

const filteredEarningsJobs = completed.filter((job) => {
  const date = new Date(job.actualEnd ?? job.scheduledAt)

  if (earningsCleaner !== "all") {
    if (
      typeof job.cleaner === "string" ||
      job.cleaner.id !== earningsCleaner
    ) {
      return false
    }
  }

  if (earningsPeriod === "week") {
    return date >= weekStart && date < weekEnd
  }

  if (earningsPeriod === "month") {
    return date >= monthStart && date < monthEnd
  }

  if (earningsPeriod === "custom") {
    const from = earningsFrom
      ? new Date(`${earningsFrom}T00:00:00`)
      : null

    const to = earningsTo
      ? new Date(`${earningsTo}T23:59:59.999`)
      : null

    if (from && date < from) return false
    if (to && date > to) return false
  }

  return true
})

const filteredEarnings = filteredEarningsJobs.reduce(
  (sum, job) => sum + job.estimatedEarnings,
  0
)


  function changeStatus(job: Job, status: Job["status"]) {
    startTransition(async () => {
      const result = await updateJobStatusAction(job.id, status)
      if (!result.ok) setNotice(result.error)
      else {
        setSelected(null)
        setNotice("Job status updated.")
        router.refresh()
      }
    })
  }


  function restoreJob(jobId: string) {
  startTransition(async () => {
    const result = await toggleJobArchiveAction(jobId, false)

    if (!result.ok) {
      setNotice(result.error)
    } else {
      setSelected(null)
      setNotice("Job restored successfully.")
      router.refresh()
    }
  })
}
  function toggleChecklist(
  checklistItemId: string,
  completed: boolean
) {
  startTransition(async () => {
    const result = await updateChecklistAction(
      checklistItemId,
      completed
    )

    if (!result.ok) {
      setNotice(result.error)
    } else {
      setSelected((current) => {
        if (!current) return null

        return {
          ...current,
          checklist: current.checklist?.map((item) =>
            item.id === checklistItemId
              ? { ...item, completed }
              : item
          ),
        }
      })

      setNotice("Checklist updated.")
      router.refresh()
    }
  })
}

  function signOut() {
    startTransition(async () => {
      await logoutAction()
      router.refresh()
    })
  }

  const nav = [
  ["Overview", "grid"],
  ["Schedule", "calendar"],
  ...(manager
    ? [
        ["Earnings", "money"],
        ["Clients", "users"],
        ["Cleaners", "team"],
        ["Settings", "settings"],
      ]
    : []),
] as [string, IconName][]

  if (!manager) {
    return (
      <CleanerWorkspace
        user={user}
        jobs={jobs}
        notice={notice}
        pending={pending}
        selected={selected}
        setNotice={setNotice}
        setSelected={setSelected}
        changeStatus={changeStatus}
        signOut={signOut}
        toggleChecklist={toggleChecklist}
        restoreJob={restoreJob}
      />
    )
  }

  return (
    <main className="min-h-screen bg-[#f6f8f8] text-slate-900">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white p-6 transition-transform lg:translate-x-0 ${
          mobileNav ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
         <Logo
  onClick={() => {
    setTab("Overview")
    setMobileNav(false)
  }}
/>
          <button className="lg:hidden" onClick={() => setMobileNav(false)}>
            <Icon name="close" />
          </button>
        </div>
        <nav className="mt-12 space-y-2">
          {nav.map(([label, icon]) => (
            <button
              key={label}
              onClick={() => {
                setTab(label)
                setMobileNav(false)
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                tab === label
                  ? "bg-teal-50 text-teal-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon name={icon} className="size-5" />
              {label}
            </button>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-slate-950 p-5 text-white">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-teal-400 font-bold text-slate-950">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="capitalize text-xs text-slate-400">{user.role}</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white"
          >
            <Icon name="logout" className="size-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-5 backdrop-blur md:px-9">
          <button className="lg:hidden" onClick={() => setMobileNav(true)}>
            <Icon name="menu" />
          </button>
          <div
  ref={searchRef}
  className="mx-3 min-w-0 max-w-lg flex-1 md:relative lg:ml-0 lg:mr-6"
>
<div className="relative">

  <Icon
    name="search"
    className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-600"
  />

  <input
    value={query}
    onChange={(event) => setQuery(event.target.value)}
    placeholder="Search anything..."
    aria-label="Global search"
    className="w-full rounded-xl border-2 border-slate-300 bg-white py-3 pl-12 pr-12 text-sm font-medium text-slate-900 placeholder:text-slate-500 outline-none transition hover:border-slate-400 focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10"
  />

  {query && (
    <button
      type="button"
      onClick={() => setQuery("")}
      aria-label="Clear search"
      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    >
      <Icon name="close" className="size-4" />
    </button>
  )}

</div>
  {globalSearch && (
  <div className="absolute left-5 right-5 top-full z-50 mt-2 max-h-[60vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl md:left-0 md:right-0">

    {/* Jobs */}
    {globalJobResults.length > 0 && (
      <div className="p-2">
        <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Jobs
        </p>

        {globalJobResults.map((job) => (
          <button
            key={job.id}
            type="button"
            onClick={() => {
              setQuery("")
              setTab("Schedule")
              setSelected(job)
            }}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-teal-50"
          >
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
              <Icon name="briefcase" className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {job.title}
              </p>
              <p className="truncate text-xs text-slate-500">
                {job.clientName} · {job.serviceAddress}
              </p>
            </div>
          </button>
        ))}
      </div>
    )}

    {/* Clients */}
    {globalClientResults.length > 0 && (
      <div className="border-t border-slate-100 p-2">
        <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Clients
        </p>

        {globalClientResults.map((client) => (
          <button
            key={client.id}
            type="button"
            onClick={() => {
              setQuery("")
              setTab("Clients")
              setSelectedClientId(client.id)
              setExpandedPropertyId(null)
            }}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-teal-50"
          >
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
              <Icon name="users" className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {client.full_name}
              </p>
              <p className="truncate text-xs text-slate-500">
                {client.email || client.phone || "Client profile"}
              </p>
            </div>
          </button>
        ))}
      </div>
    )}

    {/* Properties */}
    {globalPropertyResults.length > 0 && (
      <div className="border-t border-slate-100 p-2">
        <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Properties
        </p>

        {globalPropertyResults.map((property) => (
          <button
            key={property.id}
            type="button"
            onClick={() => {
              setQuery("")
              setTab("Clients")
              setSelectedClientId(property.clientId)
              setExpandedPropertyId(property.id)
            }}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-teal-50"
          >
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
              <Icon name="pin" className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {property.property_name || property.address_line1}
              </p>
              <p className="truncate text-xs text-slate-500">
                {property.clientName} · {property.suburb} {property.postcode}
              </p>
            </div>
          </button>
        ))}
      </div>
    )}

    {/* Cleaners */}
    {globalCleanerResults.length > 0 && (
      <div className="border-t border-slate-100 p-2">
        <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Cleaners
        </p>

        {globalCleanerResults.map((cleaner) => (
          <button
            key={cleaner.id}
            type="button"
            onClick={() => {
              setQuery("")
              setTab("Cleaners")
              setSelectedCleanerId(cleaner.id)
            }}
            className="flex w-full items-center gap-3 rounded-xl p-3 text-left transition hover:bg-teal-50"
          >
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
              <Icon name="team" className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">
                {cleaner.name}
              </p>
              <p className="truncate text-xs text-slate-500">
                {cleaner.email || "Cleaner profile"}
              </p>
            </div>
          </button>
        ))}
      </div>
    )}

    {/* No results */}
    {globalJobResults.length === 0 &&
      globalClientResults.length === 0 &&
      globalPropertyResults.length === 0 &&
      globalCleanerResults.length === 0 && (
        <div className="p-6 text-center">
          <Icon
            name="search"
            className="mx-auto mb-3 size-6 text-slate-400"
          />
          <p className="text-sm font-semibold text-slate-700">
            No results found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try a different name, address or job title.
          </p>
        </div>
      )}
  </div>
)}

</div>
          <div className="ml-auto flex items-center gap-3">
            <NotificationBell
  onOpenJob={(jobId) => {
    const job = jobs.find((item) => item.id === jobId)

    if (job) {
      setQuery("")
      setTab("Schedule")
      setSelected(job)
    } else {
      router.refresh()
      setNotice("Job not available yet. Please try again.")
    }
  }}
/>
            {manager && (
              <button
                onClick={() =>
                  tab === "Cleaners"
                    ? (setCleanerError(""), setNewCleaner(true))
                    : setNewJob(true)
                }
                className="flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700"
              >
                <Icon name="plus" className="size-4" />
                <span className="hidden sm:inline">
                  {tab === "Cleaners" ? "Add cleaner" : "New job"}
                </span>
              </button>
            )}
          </div>
        </header>

        <section className="mx-auto max-w-[1500px] p-5 md:p-9">
          {notice && (
            <button
              onClick={() => setNotice("")}
              className="mb-5 w-full rounded-xl bg-teal-50 px-4 py-3 text-left text-sm font-medium text-teal-800"
            >
              {notice}
            </button>
          )}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-semibold text-teal-600">
                {new Intl.DateTimeFormat("en-AU", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                }).format(new Date())}
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
                {tab === "Overview"
                  ? `Good ${
                      new Date().getHours() < 12 ? "morning" : "afternoon"
                    }, ${user.name.split(" ")[0]}`
                  : tab}
              </h1>
              <p className="mt-2 text-slate-500">
                {tab === "Overview"
                  ? manager
                    ? "Here’s how your operation is moving today."
                    : "Everything you need for a smooth day."
                  : `Manage your ${tab.toLowerCase()} in one place.`}
              </p>
            </div>
            {tab === "Schedule" && (
  <div className="flex rounded-xl border border-slate-200 bg-white p-1">
    <button
      type="button"
      onClick={() => setScheduleView("list")}
      className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
        scheduleView === "list"
          ? "bg-slate-950 text-white"
          : "text-slate-500 hover:bg-slate-50"
      }`}
    >
      List
    </button>

    <button
      type="button"
      onClick={() => setScheduleView("calendar")}
      className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
        scheduleView === "calendar"
          ? "bg-slate-950 text-white"
          : "text-slate-500 hover:bg-slate-50"
      }`}
    >
      Calendar
    </button>
  </div>
)}
          </div>

          {tab === "Overview" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <button
  type="button"
  className="w-full rounded-2xl text-left transition hover:ring-2 hover:ring-teal-300"
  onClick={() => {
    setTab("Schedule")
    setScheduleView("list")
    setScheduleFilter("active")
  }}
>
  <Metric
    icon="briefcase"
    label={manager ? "Active jobs" : "Upcoming jobs"}
    value={upcoming.length}
    detail={
      upcoming.length
        ? `${upcoming.filter((j) => j.status === "in-progress").length} in progress`
        : "Ready for new work"
    }
    accent="teal"
  />
</button>
                <button
  type="button"
  onClick={() => {
    setScheduleFilter("completed")
    setScheduleView("list")
    setTab("Schedule")
  }}
  className="w-full rounded-2xl text-left transition hover:ring-2 hover:ring-teal-300"
>
  <Metric
    icon="check"
    label="Completed"
    value={completed.length}
    detail="View completed jobs"
    accent="blue"
  />
</button>
                <button
  type="button"
  onClick={() => setTab("Earnings")}
  className="w-full rounded-2xl text-left transition hover:ring-2 hover:ring-teal-300"
>
  <Metric
    icon="money"
    label="Earnings"
    value={money(earnings)}
    detail="View earnings history"
    accent="amber"
  />
</button>
                <button
  type="button"
  onClick={() => setTab("Clients")}
  className="w-full rounded-2xl text-left transition hover:ring-2 hover:ring-teal-300"
>
  <Metric
    icon={manager ? "users" : "clock"}
    label={manager ? "Clients & properties" : "Scheduled hours"}
    value={
      manager
        ? clientCount + propertyCount
        : Math.round(
            jobs.reduce((s, j) => s + j.durationMinutes, 0) / 60,
          )
    }
    detail={
      manager
        ? `${clientCount} clients · ${propertyCount} properties`
        : "Across assigned jobs"
    }
    accent="violet"
  />
</button>
              </div>

              
              <div className="mt-7 grid gap-7 xl:grid-cols-[1.5fr_.7fr]">
                <JobList
                  title="Next up"
                  jobs={upcoming.slice(0, 5)}
                  onSelect={setSelected}
                />
                <div className="space-y-7">
                  <div className="overflow-hidden rounded-2xl bg-slate-950 p-6 text-white">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-slate-400">Today’s flow</p>
                        <p className="mt-2 text-2xl font-semibold">
                          {upcoming.length ? "On track" : "All clear"}
                        </p>
                      </div>
                      <span className="grid size-11 place-items-center rounded-2xl bg-teal-400/15 text-teal-300">
                        <Icon name="sparkle" />
                      </span>
                    </div>
                    <div className="mt-8 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-teal-400"
                        style={{
                          width: `${
                            jobs.length
                              ? Math.max(
                                  8,
                                  (completed.length / jobs.length) * 100,
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <div className="mt-3 flex justify-between text-xs text-slate-400">
                      <span>{completed.length} completed</span>
                      <span>{jobs.length} total</span>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-6">
                    <p className="font-semibold">Quick actions</p>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <QuickAction
                        icon="calendar"
                        label="Schedule"
                        action={() => setTab("Schedule")}
                      />
                      <QuickAction
                        icon={manager ? "plus" : "pin"}
                        label={manager ? "Add job" : "Directions"}
                        action={() =>
                          manager
                            ? setNewJob(true)
                            : upcoming[0] &&
                              window.open(
                                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(upcoming[0].serviceAddress)}`,
                                "_blank",
                              )
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === "Schedule" && (
  <div className="space-y-5">
    <div className="flex flex-wrap gap-2">
      {(["all", "active", "completed"] as const).map((filter) => (
        <button
          key={filter}
          type="button"
          onClick={() => setScheduleFilter(filter)}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            scheduleFilter === filter
              ? "bg-teal-600 text-white"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          {filter === "all"
            ? "All jobs"
            : filter === "active"
              ? "Active jobs"
              : "Completed jobs"}
        </button>
      ))}
    </div>

    {scheduleView === "list" ? (
      <JobList
        title={`${scheduleJobs.length} jobs`}
        jobs={scheduleJobs}
        onSelect={setSelected}
      />
    ) : (
      <JobCalendar
        jobs={scheduleJobs}
        onSelect={setSelected}
      />
    )}
  </div>
)}

{tab === "Settings" && manager && (
  <Settings user={user} />
)}

  {tab === "Earnings" && manager && (
  <div className="space-y-6">

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Metric
        icon="money"
        label="Total earnings"
        value={money(earnings)}
        detail="All-time completed job value"
        accent="teal"
      />

      <Metric
        icon="check"
        label="Completed jobs"
        value={completed.length}
        detail="Successfully completed services"
        accent="blue"
      />

      <Metric
        icon="calendar"
        label="This week"
        value={money(weeklyEarnings)}
        detail="Monday – Sunday"
        accent="amber"
      />

      <Metric
        icon="money"
        label="This month"
        value={money(monthlyEarnings)}
        detail="Current calendar month"
        accent="violet"
      />
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Filter earnings
        </h2>

        <button
          type="button"
          onClick={() => {
            setEarningsPeriod("all")
            setEarningsCleaner("all")
            setEarningsFrom("")
            setEarningsTo("")
          }}
          className="text-sm font-semibold text-teal-600 hover:text-teal-800"
        >
          Reset filters
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-600">
            Period
          </label>

          <select
            value={earningsPeriod}
            onChange={(event) =>
              setEarningsPeriod(
                event.target.value as
                  | "all"
                  | "week"
                  | "month"
                  | "custom"
              )
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500"
          >
            <option value="all">All time</option>
            <option value="week">This week</option>
            <option value="month">This month</option>
            <option value="custom">Custom dates</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-600">
            Cleaner
          </label>

          <select
            value={earningsCleaner}
            onChange={(event) =>
              setEarningsCleaner(event.target.value)
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500"
          >
            <option value="all">All cleaners</option>

            {cleaners.map((cleaner) => (
              <option key={cleaner.id} value={cleaner.id}>
                {cleaner.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {earningsPeriod === "custom" && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              From
            </label>

            <input
              type="date"
              value={earningsFrom}
              max={earningsTo || undefined}
              onChange={(event) =>
                setEarningsFrom(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-600">
              To
            </label>

            <input
              type="date"
              value={earningsTo}
              min={earningsFrom || undefined}
              onChange={(event) =>
                setEarningsTo(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
            />
          </div>
        </div>
      )}

      <div className="mt-5 rounded-xl bg-teal-50 p-5">
        <p className="text-sm font-medium text-teal-700">
          Filtered earnings
        </p>

        <p className="mt-1 text-3xl font-bold text-teal-900">
          {money(filteredEarnings)}
        </p>

        <p className="mt-2 text-sm text-teal-700">
          {filteredEarningsJobs.length} completed jobs
        </p>
      </div>
    </div>

    <JobList
      title="Earnings history"
      jobs={filteredEarningsJobs}
      onSelect={setSelected}
    />

  </div>
)}

{selectedClient && manager && tab === "Clients" && (
  <div className="fixed inset-0 z-40 flex justify-end">

    <div
      className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
      onClick={() => setSelectedClientId(null)}
    />

    <aside className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">

      <div className="flex items-center justify-between border-b border-slate-200 p-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Client details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage client information and properties.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSelectedClientId(null)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
        >
          <Icon name="close" className="size-5" />
        </button>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto p-6">

        <div className="flex items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center rounded-2xl bg-teal-50 text-2xl font-bold text-teal-700">
            {selectedClient.full_name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h3 className="text-xl font-bold text-slate-900">
              {selectedClient.full_name}
            </h3>

            <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
              selectedClient.is_active
                ? "bg-teal-50 text-teal-700"
                : "bg-slate-100 text-slate-500"
            }`}>
              {selectedClient.is_active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 p-5">
          <h3 className="mb-4 font-semibold text-slate-900">
            Contact information
          </h3>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Email address
              </p>
              <p className="mt-1 text-sm text-slate-900">
                {selectedClient.email || "Not registered"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Phone number
              </p>
              <p className="mt-1 text-sm text-slate-900">
                {selectedClient.phone || "Not registered"}
              </p>
            </div>
          </div>
        </div>

            <div className="rounded-2xl border border-slate-200 p-5">

  <div className="mb-4 flex items-center justify-between gap-3">
    <h3 className="font-semibold text-slate-900">
      Properties ({selectedClient.properties.length})
    </h3>

    <button
      type="button"
      onClick={() => {
  setEditingProperty(null)
  setPropertyError("")
  setPropertyClient(selectedClient)
}}
      className="flex items-center gap-1.5 rounded-lg border border-teal-200 px-3 py-2 text-xs font-semibold text-teal-700 transition hover:bg-teal-50"
    >
      <Icon name="plus" className="size-4" />
      Add property
    </button>
  </div>

  {selectedClient.properties.length === 0 ? (
    <div className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
      No properties registered yet.
    </div>
  ) : (
    <div className="space-y-3">

      {selectedClient.properties.map((property) => (
        <div
          key={property.id}
          className="overflow-hidden rounded-xl border border-slate-200"
        >

          <button
            type="button"
            aria-expanded={expandedPropertyId === property.id}
            onClick={() =>
              setExpandedPropertyId(
                expandedPropertyId === property.id
                  ? null
                  : property.id
              )
            }
            className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-slate-50"
          >

            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700">
              <Icon name="pin" className="size-5" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">
                {property.property_name || "Property"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {property.address_line1}, {property.suburb}
              </p>
            </div>

            <span className="text-lg text-slate-400">
              {expandedPropertyId === property.id ? "−" : "+"}
            </span>

          </button>

          {expandedPropertyId === property.id && (
            <div className="space-y-4 border-t border-slate-200 bg-slate-50 p-4">

              <div className="flex items-center gap-2">
                <span className="rounded-full bg-white px-3 py-1 text-xs font-medium capitalize text-slate-600">
                  {property.property_type}
                </span>

                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  property.is_active
                    ? "bg-teal-100 text-teal-700"
                    : "bg-slate-200 text-slate-500"
                }`}>
                  {property.is_active ? "Active" : "Inactive"}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Full address
                </p>
                <p className="mt-1 text-sm text-slate-700">
                  {[
                    property.address_line1,
                    property.address_line2,
                    property.suburb,
                    property.state,
                    property.postcode,
                  ].filter(Boolean).join(", ")}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Access instructions
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                  {property.access_instructions || "No instructions provided."}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-500">
                  Cleaning instructions
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                  {property.cleaning_instructions || "No instructions provided."}
                </p>
              </div>

              <div className="flex justify-between gap-2 border-t border-slate-200 pt-4">

  <button
    type="button"
    onClick={() => {
      setDeletePropertyError("")
      setDeletingProperty(property)
    }}
    className="rounded-lg border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-600 transition hover:border-red-500 hover:bg-red-50"
  >
    Delete property
  </button>

  <button
    type="button"
    onClick={() => {
      setEditingProperty(property)
      setPropertyError("")
      setPropertyClient(selectedClient)
    }}
    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-teal-500 hover:text-teal-700"
  >
    Edit property
  </button>

</div>

            </div>
          )}

        </div>
      ))}

    </div>
  )}

</div>

        <div className="rounded-2xl border border-slate-200 p-5">
          <h3 className="mb-3 font-semibold text-slate-900">
            Client notes
          </h3>

          <p className="whitespace-pre-wrap text-sm text-slate-600">
            {selectedClient.notes || "No additional notes."}
          </p>
        </div>

      </div>
<div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white p-6">

  <button
    type="button"
    onClick={() => {
      setDeleteClientError("")
      setDeletingClient(selectedClient)
    }}
    className="rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 hover:border-red-500"
  >
    Delete client
  </button>

  <button
    type="button"
    onClick={() => {
      setEditingClient(selectedClient)
      setClientError("")
      setNewClient(true)
    }}
    className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
  >
    Edit client
  </button>

</div>
    </aside>
  </div>
)}

{propertyClient && manager && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">

      <div className="flex items-center justify-between border-b border-slate-100 p-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {editingProperty ? "Edit property" : "Add property"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {editingProperty
  ? "Update the information for this property."
  : "Register a new property for this client."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPropertyClient(null)}
          disabled={pending}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
        >
          <Icon name="close" className="size-5" />
        </button>
      </div>

      <form
        className="space-y-5 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          setPropertyError("")

          const form = new FormData(event.currentTarget)

          const propertyData = {
            clientId: propertyClient.id,
            propertyName: String(form.get("propertyName") || ""),
            addressLine1: String(form.get("addressLine1") || ""),
            addressLine2: String(form.get("addressLine2") || ""),
            suburb: String(form.get("suburb") || ""),
            state: String(form.get("state") || ""),
            postcode: String(form.get("postcode") || ""),
            propertyType: String(form.get("propertyType") || ""),
            accessInstructions: String(form.get("accessInstructions") || ""),
            cleaningInstructions: String(form.get("cleaningInstructions") || ""),
            isActive: form.has("isActive"),
          }

          startTransition(async () => {
            try {
              const result = editingProperty
  ? await updatePropertyAction({
      ...propertyData,
      propertyId: editingProperty.id,
    })
  : await createPropertyAction(propertyData)

              if (!result.ok) {
                setPropertyError(
                  result.error || "Could not create property."
                )
                return
              }

              setPropertyClient(null)
setEditingProperty(null)
router.refresh()
            } catch {
              setPropertyError("An unexpected error occurred.")
            }
          })
        }}
      >

        <div className="rounded-xl bg-teal-50 p-4">
          <p className="text-xs font-medium text-teal-600">
            Selected client
          </p>
          <p className="mt-1 font-semibold text-teal-800">
            {propertyClient.full_name}
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Property name
          </label>
          <input
            name="propertyName"
            placeholder="Main house, Office, Apartment..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
            defaultValue={editingProperty?.property_name ?? ""}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Address line 1 *
          </label>
          <input
            name="addressLine1"
            required
            placeholder="Street address"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
            defaultValue={editingProperty?.address_line1 ?? ""}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Address line 2
          </label>
          <input
            name="addressLine2"
            placeholder="Unit, apartment, suite..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
            defaultValue={editingProperty?.address_line2 ?? ""}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Suburb *
          </label>
          <input
            name="suburb"
            required
            placeholder="Ryde"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
            defaultValue={editingProperty?.suburb ?? ""}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              State *
            </label>
            <select
              name="state"
              
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500"
              defaultValue={editingProperty?.state ?? "NSW"}
            >
              {["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT"].map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Postcode *
            </label>
            <input
              name="postcode"
              required
              inputMode="numeric"
              pattern="[0-9]{4}"
              maxLength={4}
              placeholder="2112"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
              	defaultValue={editingProperty?.postcode ?? ""}
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Property type
          </label>
          <select
            name="propertyType"
          
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500"
            	defaultValue={editingProperty?.property_type ?? "house"}
          >
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="townhouse">Townhouse</option>
            <option value="office">Office</option>
            <option value="commercial">Commercial</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Access instructions
          </label>
          <textarea
            name="accessInstructions"
            rows={3}
            defaultValue={editingProperty?.access_instructions ?? ""}
            placeholder="Keys, parking, access instructions..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Cleaning instructions
          </label>
          <textarea
            name="cleaningInstructions"
            rows={3}
            	defaultValue={editingProperty?.cleaning_instructions ?? ""}
            placeholder="Specific cleaning requirements..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
          />
        </div>


{editingProperty && (
  <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

    <div>
      <p className="text-sm font-semibold text-slate-900">
        Active property
      </p>

      <p className="mt-1 text-xs text-slate-500">
        Deactivate this property without deleting its history.
      </p>
    </div>

    <input
      type="checkbox"
      name="isActive"
      defaultChecked={editingProperty.is_active}
      className="size-5 shrink-0 cursor-pointer accent-teal-600"
    />

  </label>
)}
        {propertyError && (
          <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {propertyError}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={pending}
            onClick={() => {
  setPropertyClient(null)
  setEditingProperty(null)
}}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
          >
            {pending
  ? "Saving..."
  : editingProperty
    ? "Save changes"
    : "Add property"}
          </button>
        </div>

      </form>
    </div>
  </div>
)}


{deletingProperty && manager && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">
          Delete property
        </h2>

        <button
          type="button"
          disabled={pending}
          onClick={() => setDeletingProperty(null)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
        >
          <Icon name="close" className="size-5" />
        </button>
      </div>

      <p className="text-sm text-slate-600">
        Are you sure you want to delete this property?
      </p>

      <div className="my-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="font-semibold text-slate-900">
          {deletingProperty.property_name || "Property"}
        </p>

        <p className="mt-1 text-sm text-slate-500">
          {deletingProperty.address_line1},{" "}
          {deletingProperty.suburb}
        </p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        This action cannot be undone. Properties with associated
        jobs cannot be deleted and should be deactivated instead.
      </div>

      {deletePropertyError && (
        <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {deletePropertyError}
        </div>
      )}

      <div className="mt-6 flex justify-end gap-3">

        <button
          type="button"
          disabled={pending}
          onClick={() => setDeletingProperty(null)}
          className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setDeletePropertyError("")

            startTransition(async () => {
              try {
                const result = await deletePropertyAction(
                  deletingProperty.id
                )

                if (!result.ok) {
                  setDeletePropertyError(
                    result.error || "Could not delete property."
                  )
                  return
                }

                setDeletingProperty(null)
                setExpandedPropertyId(null)
                router.refresh()

              } catch {
                setDeletePropertyError(
                  "An unexpected error occurred."
                )
              }
            })
          }}
          className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {pending ? "Deleting..." : "Delete property"}
        </button>

      </div>

    </div>
  </div>
)}

{deletingClient && manager && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-red-100">
        <span className="text-2xl font-bold text-red-600">!</span>
      </div>

      <h2 className="text-xl font-bold text-slate-900">
        Delete client?
      </h2>

      <p className="mt-3 text-sm text-slate-600">
        Are you sure you want to delete{" "}
        <strong>{deletingClient.full_name}</strong>?
      </p>

      <p className="mt-2 text-sm text-slate-500">
        This action is permanent and cannot be undone.
      </p>

      {deletingClient.properties.length > 0 && (
        <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
          This client has registered properties and cannot
          be deleted. Please deactivate the client instead.
        </div>
      )}

      {deleteClientError && (
        <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {deleteClientError}
        </div>
      )}

      <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">

        <button
          type="button"
          onClick={() => setDeletingClient(null)}
          className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
  type="button"
  disabled={deletingClient.properties.length > 0 || pending}
  onClick={() => {
    setDeleteClientError("")

    startTransition(async () => {
      try {
        const result = await deleteClientAction(deletingClient.id)

        if (!result.ok) {
          setDeleteClientError(
            result.error || "Could not delete client."
          )
          return
        }

        setDeletingClient(null)
        router.refresh()
      } catch {
        setDeleteClientError("An unexpected error occurred.")
      }
    })
  }}
  className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
>
  {pending ? "Deleting..." : "Delete client"}
</button>

      </div>
    </div>
  </div>
)}

{newClient && manager && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl">

      <div className="flex items-center justify-between border-b border-slate-100 p-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
  {editingClient ? "Edit client" : "Add client"}
</h2>
          <p className="mt-1 text-sm text-slate-500">
            {editingClient
  ? "Update client information."
  : "Create a new client profile."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setNewClient(false)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
        >
          <Icon name="close" className="size-5" />
        </button>
      </div>

      <form
        className="space-y-5 p-6"
        onSubmit={async (event) => {
          event.preventDefault()
          setClientError("")

          const form = new FormData(event.currentTarget)

          try {
            const clientData = {
  fullName: String(form.get("fullName") || ""),
  email: String(form.get("email") || ""),
  phone: String(form.get("phone") || ""),
  notes: String(form.get("notes") || ""),
  isActive: form.get("status") === "active",
}

const result = editingClient
  ? await updateClientAction({
      id: editingClient.id,
      ...clientData,
    })
  : await createClientAction(clientData)

            if (!result.ok) {
              setClientError(result.error || "Could not create client.")
              return
            }

            setNewClient(false)
setEditingClient(null)
router.refresh()
          } catch {
            setClientError("An unexpected error occurred.")
          }
        }}
      >

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Full name *
          </label>
          <input
  name="fullName"
  defaultValue={editingClient?.full_name ?? ""}
  required
  placeholder="Enter client's full name"
  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
/>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Email address
          </label>
          <input
  name="email"
  defaultValue={editingClient?.email ?? ""}
  type="email"
  placeholder="client@example.com"
  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
/>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Phone number
          </label>
          <input
  name="phone"
  defaultValue={editingClient?.phone ?? ""}
  type="tel"
  placeholder="04XX XXX XXX"
  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
/>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Client notes
          </label>
          <textarea
  name="notes"
  defaultValue={editingClient?.notes ?? ""}
  rows={3}
  placeholder="Additional information about this client..."
  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
/>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Status
          </label>
          <select
  name="status"
  defaultValue={editingClient?.is_active === false ? "inactive" : "active"}
  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500"
>
  <option value="active">Active</option>
  <option value="inactive">Inactive</option>
</select>
        </div>

        {clientError && (
          <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {clientError}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => setNewClient(false)}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700"
          >
            {editingClient ? "Save changes" : "Create client"}
          </button>
        </div>

      </form>
    </div>
  </div>
)}

          {tab === "Clients" && manager && (
  <div className="space-y-6">

    <div className="grid gap-4 sm:grid-cols-3">
      <Metric
        icon="users"
        label="Total clients"
        value={clients.length}
        detail="Registered clients"
        accent="teal"
      />

      <Metric
        icon="check"
        label="Active clients"
        value={clients.filter((client) => client.is_active).length}
        detail="Currently active"
        accent="blue"
      />

      <Metric
        icon="pin"
        label="Properties"
        value={propertyCount}
        detail="Registered properties"
        accent="violet"
      />
    </div>

    <div className="rounded-2xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
  <div>
    <h2 className="text-lg font-semibold">
      Client directory
    </h2>

    <p className="mt-1 text-sm text-slate-500">
      Manage your clients and their properties.
    </p>
  </div>

  <button
    type="button"
    onClick={() => {
  setEditingClient(null)
  setClientError("")
  setNewClient(true)
}}
    className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
  >
    <Icon name="plus" className="size-4" />
    Add client
  </button>
</div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">

  <div className="relative flex-1">
    <Icon
      name="search"
      className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
    />

    <input
      type="text"
      placeholder="Search clients..."
      value={clientSearch}
      onChange={(event) => setClientSearch(event.target.value)}
      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
    />
  </div>

  <div className="flex rounded-xl border border-slate-200 bg-white p-1">
    {(["all", "active", "inactive"] as const).map((filter) => (
      <button
        key={filter}
        type="button"
        onClick={() => setClientFilter(filter)}
        className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
          clientFilter === filter
            ? "bg-slate-950 text-white"
            : "text-slate-500 hover:bg-slate-50"
        }`}
      >
        {filter === "all"
          ? "All clients"
          : filter === "active"
            ? "Active"
            : "Inactive"}
      </button>
    ))}
  </div>

</div>

<p className="mt-4 text-xs font-medium text-slate-500">
  {filteredClients.length}{" "}
  {filteredClients.length === 1 ? "client" : "clients"} found
</p>

      </div>

     {filteredClients.length === 0 ? (
  <div className="p-12 text-center text-slate-500">
    No clients match your search.
  </div>
) : (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-sm">

      <thead className="border-b border-slate-200 bg-slate-50">
        <tr>
          <th className="px-6 py-4 font-semibold text-slate-500">
            Client
          </th>
          <th className="px-6 py-4 font-semibold text-slate-500">
            Phone
          </th>
          <th className="px-6 py-4 text-center font-semibold text-slate-500">
            Properties
          </th>
          <th className="px-6 py-4 font-semibold text-slate-500">
            Status
          </th>
          <th className="px-6 py-4 text-right font-semibold text-slate-500">
            Actions
          </th>
        </tr>
      </thead>

      <tbody className="divide-y divide-slate-100">
        {filteredClients.map((client) => (
          <tr
            key={client.id}
            className="transition hover:bg-slate-50"
          >

            <td className="px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 font-bold text-teal-700">
                  {client.full_name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="font-semibold text-slate-900">
                    {client.full_name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {client.email || "No email registered"}
                  </p>
                </div>
              </div>
            </td>

            <td className="whitespace-nowrap px-6 py-4 text-slate-600">
              {client.phone || "—"}
            </td>

            <td className="px-6 py-4 text-center">
              <span className="rounded-lg bg-slate-100 px-3 py-1 font-semibold text-slate-600">
                {client.properties.length}
              </span>
            </td>

            <td className="px-6 py-4">
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                client.is_active
                  ? "bg-teal-50 text-teal-700"
                  : "bg-slate-100 text-slate-500"
              }`}>
                {client.is_active ? "Active" : "Inactive"}
              </span>
            </td>

            <td className="px-6 py-4 text-right">
              <button
                type="button"
                onClick={() => {
                  setSelectedClientId(client.id)
                  setExpandedPropertyId(null)
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700"
              >
                View details
              </button>
            </td>

          </tr>
        ))}
      </tbody>

    </table>
  </div>
)}
    </div>
  </div>
)}
          {tab === "Cleaners" && (
  <div className="space-y-6">

    {/* Cleaner statistics */}
    <div className="grid gap-4 sm:grid-cols-3">
      {[
        {
          label: "Total cleaners",
          value: cleaners.length,
        },
        {
          label: "Active cleaners",
          value: activeCleanerCount,
        },
        {
          label: "Inactive cleaners",
          value: cleaners.length - activeCleanerCount,
        },
      ].map((metric) => (
        <div
          key={metric.label}
          className="rounded-2xl border border-slate-200 bg-white p-6"
        >
          <div className="grid size-11 place-items-center rounded-xl bg-teal-50 text-teal-700">
            <Icon name="team" className="size-5" />
          </div>

          <p className="mt-4 text-sm font-medium text-slate-500">
            {metric.label}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {metric.value}
          </p>
        </div>
      ))}
    </div>

    {/* Cleaner directory */}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Cleaner directory
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage your cleaning team and their information.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCleanerError("")
            setNewCleaner(true)
          }}
          className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <Icon name="plus" className="size-4" />
          Add cleaner
        </button>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-6 sm:flex-row">

        <div className="relative flex-1">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={cleanerSearch}
            onChange={(event) =>
              setCleanerSearch(event.target.value)
            }
            placeholder="Search by name, email or phone..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-teal-500"
          />
        </div>

        <select
          value={cleanerFilter}
          onChange={(event) =>
            setCleanerFilter(
              event.target.value as "all" | "active" | "inactive"
            )
          }
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-teal-500"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

      </div>

      <div className="px-6 py-3 text-xs text-slate-500">
        Showing {filteredCleaners.length} of {cleaners.length} cleaners
      </div>

      {/* Cleaner table */}
      {filteredCleaners.length === 0 ? (
        <div className="p-12 text-center text-sm text-slate-500">
          No cleaners match your search.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">

            <thead className="border-y border-slate-200 bg-slate-50">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-500">
                  Cleaner
                </th>

                <th className="px-6 py-4 font-semibold text-slate-500">
                  Phone
                </th>

                <th className="px-6 py-4 text-center font-semibold text-slate-500">
                  Loaded jobs
                </th>

                <th className="px-6 py-4 font-semibold text-slate-500">
                  Status
                </th>

                <th className="px-6 py-4 text-right font-semibold text-slate-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {filteredCleaners.map((cleaner) => {
                const assignedJobs = jobs.filter(
                  (job) =>
                    typeof job.cleaner !== "string" &&
                    job.cleaner.id === cleaner.id
                ).length

                return (
                  <tr
                    key={cleaner.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">

                        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 font-bold text-teal-700">
                          {cleaner.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-900">
                            {cleaner.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {cleaner.email || "No email available"}
                          </p>
                        </div>

                      </div>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {cleaner.phone || "—"}
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className="rounded-lg bg-slate-100 px-3 py-1 font-semibold text-slate-600">
                        {assignedJobs}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          cleaner.isActive
                            ? "bg-teal-50 text-teal-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {cleaner.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedCleanerId(cleaner.id)
                        }
                        className="whitespace-nowrap rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700"
                      >
                        View details
                      </button>
                    </td>
                  </tr>
                )
              })}

            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
)}
        </section>
      </div>
{selectedCleaner && manager && tab === "Cleaners" && (
  <div className="fixed inset-0 z-40 flex justify-end">

    {/* Background overlay */}
    <button
      type="button"
      aria-label="Close cleaner details"
      onClick={() => setSelectedCleanerId(null)}
      className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
    />

    {/* Cleaner drawer */}
    <aside className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">

      {/* Header */}
      <div className="flex items-center gap-4 border-b border-slate-200 p-6">

        <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-teal-50 text-xl font-bold text-teal-700">
          {selectedCleaner.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold text-slate-900">
            {selectedCleaner.name}
          </h2>

          <span
            className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${
              selectedCleaner.isActive
                ? "bg-teal-50 text-teal-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {selectedCleaner.isActive
              ? "Active cleaner"
              : "Inactive cleaner"}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSelectedCleanerId(null)}
          className="rounded-xl bg-slate-100 p-2.5 text-slate-500 hover:bg-slate-200"
        >
          <Icon name="close" className="size-5" />
        </button>

      </div>

      {/* Drawer content */}
      <div className="flex-1 space-y-6 overflow-y-auto p-6">

        {/* Contact information */}
        <div>
          <h3 className="mb-4 text-sm font-bold text-slate-900">
            Contact information
          </h3>

          <div className="space-y-4 rounded-xl border border-slate-200 p-4">

            <div>
              <p className="text-xs font-medium text-slate-500">
                Full name
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {selectedCleaner.name}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Email address
              </p>
              <p className="mt-1 break-all text-sm text-slate-700">
                {selectedCleaner.email || "Not registered"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Phone number
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {selectedCleaner.phone || "Not registered"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Member since
              </p>
              <p className="mt-1 text-sm text-slate-700">
                {selectedCleaner.createdAt
                  ? new Date(
                      selectedCleaner.createdAt
                    ).toLocaleDateString("en-AU", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                      timeZone: "Australia/Sydney",
                    })
                  : "Not available"}
              </p>
            </div>

          </div>
        </div>

                    {/* Performance overview */}
<div>
  <h3 className="mb-4 text-sm font-bold text-slate-900">
    Performance overview
  </h3>

  <div className="grid grid-cols-2 gap-3">
    {[
      {
        label: "Loaded jobs",
        value: selectedCleanerJobs.length,
        icon: "briefcase" as const,
      },
      {
        label: "Completed jobs",
        value: selectedCleanerCompletedJobs.length,
        icon: "check" as const,
      },
      {
        label: "Hours worked",
        value: `${selectedCleanerHours}h ${selectedCleanerMinutes}m`,
        icon: "clock" as const,
      },
      {
        label: "Estimated earnings",
        value: selectedCleanerEarnings.toLocaleString("en-AU", {
          style: "currency",
          currency: "AUD",
        }),
        icon: "money" as const,
      },
    ].map((metric) => (
      <div
        key={metric.label}
        className="rounded-xl border border-slate-200 bg-white p-4"
      >
        <div className="grid size-9 place-items-center rounded-lg bg-teal-50 text-teal-700">
          <Icon name={metric.icon} className="size-5" />
        </div>

        <p className="mt-3 text-xs font-medium text-slate-500">
          {metric.label}
        </p>

        <p className="mt-1 text-xl font-bold text-slate-900">
          {metric.value}
        </p>
      </div>
    ))}
  </div>

  <p className="mt-3 text-xs text-slate-400">
    Based on loaded jobs. Working hours and estimated
    earnings are calculated from completed jobs.
  </p>
</div>

{/* Job history */}
<div>
  <div className="mb-4 flex items-center justify-between">
    <h3 className="text-sm font-bold text-slate-900">
      Job history
    </h3>

    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
      {selectedCleanerJobs.length} jobs
    </span>
  </div>

  {selectedCleanerJobs.length === 0 ? (
    <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
      No jobs assigned to this cleaner.
    </div>
  ) : (
    <div className="max-h-96 space-y-3 overflow-y-auto">

      {[...selectedCleanerJobs]
        .sort(
          (a, b) =>
            new Date(b.scheduledAt).getTime() -
            new Date(a.scheduledAt).getTime()
        )
        .map((job) => (
          <div
            key={job.id}
            className="rounded-xl border border-slate-200 p-4 transition hover:border-teal-300"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">
                  {job.title}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {job.clientName}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  job.status === "completed"
                    ? "bg-teal-50 text-teal-700"
                    : job.status === "in-progress"
                    ? "bg-amber-50 text-amber-700"
                    : job.status === "accepted"
                    ? "bg-blue-50 text-blue-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {job.status === "completed"
                  ? "Completed"
                  : job.status === "in-progress"
                  ? "In progress"
                  : job.status === "accepted"
                  ? "Accepted"
                  : "Scheduled"}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Icon name="pin" className="size-4" />
                {job.serviceAddress}
                {job.suburb ? `, ${job.suburb}` : ""}
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Icon name="calendar" className="size-4" />

                {new Date(job.scheduledAt).toLocaleDateString(
                  "en-AU",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "Australia/Sydney",
                  }
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-xs text-slate-500">
                Estimated earnings
              </span>

              <span className="text-sm font-bold text-teal-700">
                {job.estimatedEarnings.toLocaleString("en-AU", {
                  style: "currency",
                  currency: "AUD",
                })}
              </span>
            </div>
          </div>
        ))}

    </div>
  )}

  <p className="mt-2 text-xs text-slate-400">
    Showing currently loaded jobs, most recent first.
  </p>
</div>

        {/* Internal notes */}
        <div>
          <h3 className="mb-3 text-sm font-bold text-slate-900">
            Internal notes
          </h3>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="whitespace-pre-wrap text-sm text-slate-600">
              {selectedCleaner.notes ||
                "No internal notes registered."}
            </p>
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Only managers can view these notes.
          </p>
        </div>

      </div>

     {/* Footer */}
<div className="flex gap-3 border-t border-slate-200 p-6">
  <button
    type="button"
    onClick={() => setSelectedCleanerId(null)}
    className="flex-1 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
  >
    Close
  </button>

  <button
    type="button"
    onClick={() => {
      setEditCleanerError("")
      setEditingCleaner(selectedCleaner)
    }}
    className="flex-1 rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
  >
    Edit cleaner
  </button>
</div>

    </aside>
  </div>
)}

{editingCleaner && manager && (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl">

      <div className="flex items-center justify-between border-b border-slate-200 p-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Edit cleaner
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Update cleaner information and status.
          </p>
        </div>

        <button
          type="button"
          disabled={pending}
          onClick={() => setEditingCleaner(null)}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
        >
          <Icon name="close" className="size-5" />
        </button>
      </div>

      <form
        className="space-y-5 p-6"
        onSubmit={(event) => {
          event.preventDefault()
          setEditCleanerError("")

          const form = new FormData(event.currentTarget)

          startTransition(async () => {
            try {
              const result = await updateCleanerAction({
  id: editingCleaner.id,
  name: String(form.get("name") || ""),
  email: editingCleaner.email,
  phone: String(form.get("phone") || ""),
  notes: String(form.get("notes") || ""),
  isActive: form.get("status") === "active",
})

              if (!result.ok) {
                setEditCleanerError(
                  result.error || "Could not update cleaner."
                )
                return
              }

              setEditingCleaner(null)
              router.refresh()
            } catch {
              setEditCleanerError(
                "An unexpected error occurred."
              )
            }
          })
        }}
      >

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Full name
          </label>
          <input
            required
            name="name"
            defaultValue={editingCleaner.name}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Email address
          </label>
          <input
            disabled
            value={editingCleaner.email}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500"
          />
          <p className="mt-2 text-xs text-slate-400">
            Email is linked to the cleaner's login account.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Phone number
          </label>
          <input
            name="phone"
            type="tel"
            defaultValue={editingCleaner.phone ?? ""}
            placeholder="0400 000 000"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Status
          </label>
          <select
            name="status"
            defaultValue={
              editingCleaner.isActive ? "active" : "inactive"
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">
            Internal notes
          </label>
          <textarea
            name="notes"
            rows={4}
            defaultValue={editingCleaner.notes ?? ""}
            placeholder="Add internal notes about this cleaner..."
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-teal-500"
          />
        </div>

        {editCleanerError && (
          <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
            {editCleanerError}
          </div>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={pending}
            onClick={() => setEditingCleaner(null)}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={pending}
            className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-50"
          >
            {pending ? "Saving..." : "Save changes"}
          </button>
        </div>

      </form>
    </div>
  </div>
)}

      {newJob && (
        <NewJobModal
          cleaners={cleaners.filter(
  (cleaner) => cleaner.isActive === true
)}
          clients={clients}
          pending={pending}
          close={() => setNewJob(false)}
          submit={(data) => {
  startTransition(async () => {
    try {
      const result = await createJobAction(data)

      if (!result.ok) {
        setNotice(result.error)
      } else {
        setNotice("Job created and assigned.")
        setNewJob(false)
        router.refresh()
      }
    } catch {
      setNotice("Failed to create job. Please try again.")
    }
  })
}}
        />
      )}
      {newCleaner && (
        <NewCleanerModal
          pending={pending}
          error={cleanerError}
          close={() => setNewCleaner(false)}
          submit={(data) =>
            startTransition(async () => {
              const result = await createCleanerAction(data)
              if (!result.ok) setCleanerError(result.error)
              else {
                setNotice(
                  `${data.name.trim()} can now sign in with the email and temporary password you provided.`,
                )
                setNewCleaner(false)
                setTab("Cleaners")
                router.refresh()
              }
            })
          }
        />
      )}
      {selected && (
        <JobDrawer
          job={selected}
          pending={pending}
          isManager
          close={() => setSelected(null)}
          changeStatus={changeStatus}
          toggleChecklist={toggleChecklist}
        />
      )}
    </main>
  )
}
