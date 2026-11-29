export type Cleaner = {
  id: string
  name: string
  email: string
  phone?: string | null
  isActive?: boolean
  createdAt?: string
  notes?: string | null
}
export type Job = {
  id: string
  archived: boolean
  title: string
  clientName: string
  serviceAddress: string
  suburb?: string
postcode?: string
  cleaner: Cleaner | string
  scheduledAt: string
actualStart: string | null
actualEnd: string | null
durationMinutes: number
  estimatedEarnings: number
  status: "scheduled" | "accepted" | "in-progress" | "completed"
  instructions?: string | null
  checklist?: {
    id?: string | null
    task: string
    completed?: boolean | null
  }[] | null
}

export type Property = {
  id: string
  property_name: string | null
  address_line1: string
  address_line2: string | null
  suburb: string
  state: string
  postcode: string
  property_type: string
  access_instructions: string | null
  cleaning_instructions: string | null
  is_active: boolean
}

export type Client = {
  id: string
  full_name: string
  email: string | null
  phone: string | null
  notes: string | null
  is_active: boolean
  created_at: string
  properties: Property[]
}


export type DashboardProps = {
  user: {
    id: string
    name: string
    email: string
    phone?: string | null
    role: "manager" | "cleaner"
  }
  jobs: Job[]
  cleaners: Cleaner[]
  clients: Client[]
  clientCount: number
  propertyCount: number
}

