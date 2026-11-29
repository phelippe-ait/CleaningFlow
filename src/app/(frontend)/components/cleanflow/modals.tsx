"use client"

import { useState, type FormEvent } from "react"
import type { createCleanerAction, createJobAction } from "../../actions"
import type { Cleaner, DashboardProps } from "./types"
import { Field, Icon } from "./ui"

export function NewCleanerModal({
  pending,
  error,
  close,
  submit,
}: {
  pending: boolean
  error: string
  close: () => void
  submit: (data: Parameters<typeof createCleanerAction>[0]) => void
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

  

    const data = new FormData(event.currentTarget)
    submit({
      name: String(data.get("name")),
      email: String(data.get("email")),
      phone: String(data.get("phone")),
      password: String(data.get("password")),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-teal-600">Team member</p>
            <h2 className="mt-1 text-2xl font-semibold">Add a new cleaner</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Create or reissue their sign-in account, then share the temporary
              password with them securely.
            </p>
          </div>
          <button
            onClick={close}
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-slate-100"
            aria-label="Close"
          >
            <Icon name="close" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <Field
            label="Full name"
            name="name"
            placeholder="Taylor Morgan"
            autoComplete="off"
          />
          <Field
            label="Email address"
            name="email"
            type="email"
            placeholder="taylor@company.com"
            autoComplete="off"
          />
          <Field
            label="Phone number"
            name="phone"
            type="tel"
            placeholder="0400 000 000"
            autoComplete="off"
          />
          <Field
            label="Temporary password"
            name="password"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />

          <div className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
            CleanFlow does not email credentials automatically. Copy the
            temporary password before closing this form and send it through a
            secure channel.
          </div>
          {error && (
            <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={close}
              className="rounded-xl px-5 py-3 text-sm font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              disabled={pending}
              className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-50"
            >
              {pending ? "Adding cleaner…" : "Create cleaner account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function NewJobModal({
  cleaners,
  clients,
  pending,
  close,
  submit,
}: {
  cleaners: Cleaner[]
  clients: DashboardProps["clients"]
  pending: boolean
  close: () => void
  submit: (data: Parameters<typeof createJobAction>[0]) => void
}) {

  const [checklistTasks, setChecklistTasks] = useState<string[]>([
  "Kitchen surfaces and sink",
  "Bathrooms and mirrors",
  "Vacuum and mop floors",
  "Final quality check",
])

const [newChecklistTask, setNewChecklistTask] = useState("")

const [selectedClientId, setSelectedClientId] = useState("")
const [selectedPropertyId, setSelectedPropertyId] = useState("")

const activeClients = clients.filter(
  (client) => client.is_active
)

const selectedClient = activeClients.find(
  (client) => client.id === selectedClientId
)

const activeProperties = (selectedClient?.properties ?? []).filter(
  (property) => property.is_active
)

const selectedProperty = activeProperties.find(
  (property) => property.id === selectedPropertyId
)

function addChecklistTask() {
  const task = newChecklistTask.trim()

  if (!task) return

  setChecklistTasks((current) => [...current, task])
  setNewChecklistTask("")
}

function removeChecklistTask(index: number) {
  setChecklistTasks((current) =>
    current.filter((_, itemIndex) => itemIndex !== index)
  )
}



function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    submit({
      title: String(data.get("title")),
      clientId: String(data.get("clientId") ?? ""),
propertyId: String(data.get("propertyId") ?? ""),
      cleaner: String(data.get("cleaner")),
      scheduledAt: String(data.get("scheduledAt")),
      durationMinutes: Number(data.get("durationMinutes")),
      estimatedEarnings: Number(data.get("estimatedEarnings")),
      instructions: String(data.get("instructions")),
      checklistTasks: checklistTasks,
    })
  }
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && close()}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl sm:p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-teal-600">
              New assignment
            </p>
            <h2 className="mt-1 text-2xl font-semibold">
              Create a cleaning job
            </h2>
          </div>
          <button
            onClick={close}
            className="grid size-10 place-items-center rounded-xl bg-slate-100"
          >
            <Icon name="close" />
          </button>
        </div>
        {cleaners.length ? (
          <form
            onSubmit={handleSubmit}
            className="mt-7 grid gap-5 sm:grid-cols-2"
          >
            <Field
              label="Job title"
              name="title"
              placeholder="Standard home clean"
            />
           <label className="block text-sm font-medium text-slate-700">
  Client
  <select
    required
    name="clientId"
    value={selectedClientId}
    onChange={(event) => {
      setSelectedClientId(event.target.value)
      setSelectedPropertyId("")
    }}
    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-500"
  >
    <option value="">Select a client</option>

    {activeClients.map((client) => (
      <option key={client.id} value={client.id}>
        {client.full_name}
      </option>
    ))}
  </select>
</label>

<label className="sm:col-span-2 block text-sm font-medium text-slate-700">
  Property
  <select
    required
    name="propertyId"
    value={selectedPropertyId}
    disabled={!selectedClientId}
    onChange={(event) => {
      setSelectedPropertyId(event.target.value)
    }}
    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-500 disabled:bg-slate-100 disabled:text-slate-400"
  >
    <option value="">
      {selectedClientId
        ? "Select a property"
        : "Select a client first"}
    </option>

    {activeProperties.map((property) => (
      <option key={property.id} value={property.id}>
        {property.property_name || "Property"} — {property.address_line1}, {property.suburb}
      </option>
    ))}
  </select>
</label>

{activeClients.length === 0 && (
  <div className="sm:col-span-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
    No active clients available. Register a client in the
    Clients section first.
  </div>
)}

{selectedClientId && activeProperties.length === 0 && (
  <div className="sm:col-span-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
    This client has no active properties. Add or activate
    a property in the Clients section first.
  </div>
)}

{selectedProperty && (
  <div className="sm:col-span-2 rounded-xl border border-teal-100 bg-teal-50 p-4">

    <div className="flex items-center gap-2 text-teal-700">
      <Icon name="pin" className="size-5" />

      <p className="text-sm font-semibold">
        Service address
      </p>
    </div>

    <p className="mt-2 text-sm font-medium text-slate-800">
      {[
        selectedProperty.address_line1,
        selectedProperty.address_line2,
        selectedProperty.suburb,
        selectedProperty.state,
        selectedProperty.postcode,
      ].filter(Boolean).join(", ")}
    </p>

    <p className="mt-1 text-xs capitalize text-slate-500">
      {selectedProperty.property_type}
    </p>

  </div>
)}
            <label className="block text-sm font-medium text-slate-700">
              Assign cleaner
              <select
                required
                name="cleaner"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-teal-500"
              >
                <option value="">Select a cleaner</option>
                {cleaners.map((cleaner) => (
                  <option key={cleaner.id} value={cleaner.id}>
                    {cleaner.name}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="Date and time"
              name="scheduledAt"
              type="datetime-local"
            />
            <Field
              label="Duration (minutes)"
              name="durationMinutes"
              type="number"
              placeholder="120"
            />
            <Field
              label="Estimated earnings (AUD)"
              name="estimatedEarnings"
              type="number"
              placeholder="120"
            />
            <label className="sm:col-span-2 block text-sm font-medium text-slate-700">
              Instructions
              <textarea
                name="instructions"
                rows={3}
                placeholder="Entry details, priority areas and special notes…"
                className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-teal-500"
              />
            </label>
                  <div className="sm:col-span-2 space-y-3">
  <label className="block text-sm font-medium text-slate-700">
    Cleaning checklist
  </label>

  <p className="text-xs text-slate-500">
    Add or remove tasks for this cleaning job.
  </p>

  <div className="space-y-2">
    {checklistTasks.map((task, index) => (
      <div
        key={index}
        className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3"
      >
        <span className="flex-1 text-sm text-slate-700">
          {task}
        </span>

        <button
          type="button"
          onClick={() => removeChecklistTask(index)}
          className="text-sm font-medium text-red-500"
        >
          Remove
        </button>
      </div>
    ))}
  </div>

  <div className="flex gap-2">
    <input
      type="text"
      value={newChecklistTask}
      onChange={(event) => setNewChecklistTask(event.target.value)}
      placeholder="Add a cleaning task..."
      className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm"
    />

    <button
      type="button"
      onClick={addChecklistTask}
      className="rounded-xl bg-teal-600 px-4 py-3 text-sm font-medium text-white"
    >
      Add
    </button>
  </div>
</div>
            
            <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={close}
                className="rounded-xl px-5 py-3 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                disabled={pending}
                className="rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {pending ? "Creating…" : "Create & assign job"}
              </button>
            </div>
          </form>
        ) : (
          <div className="py-16 text-center">
            <p className="font-semibold">Add a cleaner first</p>
            <p className="mt-2 text-sm text-slate-500">
              New team members can create their own cleaner account from the
              sign-in page.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

