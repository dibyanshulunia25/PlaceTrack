import { ApplicationStatus } from "@prisma/client"

export type ImportFieldKey =
  | "companyName"
  | "role"
  | "status"
  | "appliedAt"
  | "assessmentDate"
  | "interviewDate"
  | "location"
  | "salary"

export type ColumnMapping = Record<ImportFieldKey, string>

export interface SheetData {
  name: string
  headers: string[]
  rows: Record<string, unknown>[]
}

export interface ParsedImportRow {
  rowIndex: number
  companyName: string
  role: string
  status: ApplicationStatus
  appliedAt: string // ISO yyyy-MM-dd
  assessmentDate: string | null
  interviewDate: string | null
  location: string | null
  salary: string | null
  isValid: boolean
  error?: string
}

const FIELD_ALIASES: Record<ImportFieldKey, string[]> = {
  companyName: [
    "company",
    "company name",
    "companyname",
    "organization",
    "org",
    "employer",
    "firm",
    "name",
  ],
  role: [
    "role",
    "position",
    "job title",
    "jobtitle",
    "title",
    "designation",
    "profile",
    "job role",
  ],
  status: [
    "status",
    "stage",
    "current status",
    "state",
    "outcome",
    "round",
    "application status",
  ],
  appliedAt: [
    "applied at",
    "appliedat",
    "applied date",
    "applieddate",
    "date applied",
    "applied on",
    "applied",
    "date",
    "submission date",
  ],
  assessmentDate: [
    "assessment date",
    "assessmentdate",
    "oa date",
    "oadate",
    "test date",
    "assessment",
    "oa",
  ],
  interviewDate: [
    "interview date",
    "interviewdate",
    "interview",
    "round date",
  ],
  location: ["location", "city", "work mode", "place", "office", "country"],
  salary: [
    "salary",
    "ctc",
    "stipend",
    "compensation",
    "package",
    "pay",
    "lpa",
  ],
}

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim()
}

export function autoDetectColumnMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {
    companyName: "",
    role: "",
    status: "",
    appliedAt: "",
    assessmentDate: "",
    interviewDate: "",
    location: "",
    salary: "",
  }

  const usedHeaders = new Set<string>()

  // First pass: exact alias matches
  for (const field of Object.keys(FIELD_ALIASES) as ImportFieldKey[]) {
    const aliases = FIELD_ALIASES[field]
    for (const alias of aliases) {
      const match = headers.find(
        (h) => !usedHeaders.has(h) && normalizeHeader(h) === alias
      )
      if (match) {
        mapping[field] = match
        usedHeaders.add(match)
        break
      }
    }
  }

  // Second pass: partial/substring matches for any unmapped fields
  for (const field of Object.keys(FIELD_ALIASES) as ImportFieldKey[]) {
    if (mapping[field]) continue
    const aliases = FIELD_ALIASES[field]
    const match = headers.find((h) => {
      if (usedHeaders.has(h)) return false
      const norm = normalizeHeader(h)
      return aliases.some((alias) => norm.includes(alias) || alias.includes(norm))
    })
    if (match) {
      mapping[field] = match
      usedHeaders.add(match)
    }
  }

  return mapping
}

export function normalizeApplicationStatus(raw: unknown): ApplicationStatus {
  if (raw === null || raw === undefined) return ApplicationStatus.APPLIED
  const str = String(raw).trim().toLowerCase().replace(/[_-]+/g, " ")
  if (!str) return ApplicationStatus.APPLIED

  if (
    str.includes("offer") ||
    str.includes("select") ||
    str.includes("hired") ||
    str.includes("accept")
  ) {
    return ApplicationStatus.OFFERED
  }

  if (str.includes("reject") || str.includes("declin") || str.includes("not select")) {
    return ApplicationStatus.REJECTED
  }

  if (str.includes("withdraw") || str.includes("drop")) {
    return ApplicationStatus.WITHDRAWN
  }

  if (
    str.includes("interview") ||
    str.includes("tech") ||
    str.includes("hr") ||
    str.includes("final") ||
    str.includes("round")
  ) {
    return ApplicationStatus.INTERVIEW
  }

  if (
    str.includes("oa") ||
    str.includes("assess") ||
    str.includes("online test") ||
    str.includes("coding test") ||
    str === "test"
  ) {
    return ApplicationStatus.ONLINE_ASSESSMENT
  }

  return ApplicationStatus.APPLIED
}

export function parseSpreadsheetDate(raw: unknown): Date | null {
  if (raw === null || raw === undefined || raw === "") return null

  if (raw instanceof Date) {
    return isNaN(raw.getTime()) ? null : raw
  }

  // Handle Excel serial date numbers (days since 1899-12-30)
  if (typeof raw === "number" && Number.isFinite(raw) && raw > 1000 && raw < 100000) {
    const utcDays = Math.floor(raw - 25569)
    const date = new Date(utcDays * 86400 * 1000)
    return isNaN(date.getTime()) ? null : date
  }

  const str = String(raw).trim()
  if (!str) return null

  // Numeric string Excel serial
  if (/^\d{5}(\.\d+)?$/.test(str)) {
    const num = parseFloat(str)
    const utcDays = Math.floor(num - 25569)
    const date = new Date(utcDays * 86400 * 1000)
    return isNaN(date.getTime()) ? null : date
  }

  const parsed = new Date(str)
  if (!isNaN(parsed.getTime())) {
    return parsed
  }

  // Handle DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/)
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10)
    const month = parseInt(dmyMatch[2], 10) - 1
    const yearRaw = parseInt(dmyMatch[3], 10)
    const year = yearRaw < 100 ? 2000 + yearRaw : yearRaw
    const d = new Date(year, month, day)
    return isNaN(d.getTime()) ? null : d
  }

  return null
}

function toIsoDateString(date: Date | null): string | null {
  if (!date || isNaN(date.getTime())) return null
  return date.toISOString().split("T")[0]
}

export function mapRowsToApplications(
  rows: Record<string, unknown>[],
  mapping: ColumnMapping
): ParsedImportRow[] {
  const todayIso = new Date().toISOString().split("T")[0]

  return rows.map((row, idx) => {
    const rawCompany = mapping.companyName ? row[mapping.companyName] : ""
    const rawRole = mapping.role ? row[mapping.role] : ""
    const rawStatus = mapping.status ? row[mapping.status] : ""
    const rawApplied = mapping.appliedAt ? row[mapping.appliedAt] : ""
    const rawAssessment = mapping.assessmentDate ? row[mapping.assessmentDate] : ""
    const rawInterview = mapping.interviewDate ? row[mapping.interviewDate] : ""
    const rawLocation = mapping.location ? row[mapping.location] : ""
    const rawSalary = mapping.salary ? row[mapping.salary] : ""

    const companyName = String(rawCompany ?? "").trim()
    const role = String(rawRole ?? "").trim()
    const status = normalizeApplicationStatus(rawStatus)

    const appliedDate = parseSpreadsheetDate(rawApplied)
    const assessmentDate = parseSpreadsheetDate(rawAssessment)
    const interviewDate = parseSpreadsheetDate(rawInterview)

    const location = rawLocation !== undefined && rawLocation !== null && String(rawLocation).trim() !== ""
      ? String(rawLocation).trim().slice(0, 100)
      : null
    const salary = rawSalary !== undefined && rawSalary !== null && String(rawSalary).trim() !== ""
      ? String(rawSalary).trim().slice(0, 100)
      : null

    let error: string | undefined
    if (!companyName && !role) {
      error = "Missing company and role"
    } else if (!companyName) {
      error = "Missing company name"
    } else if (!role) {
      error = "Missing role title"
    }

    return {
      rowIndex: idx + 1,
      companyName: companyName.slice(0, 100),
      role: role.slice(0, 100),
      status,
      appliedAt: toIsoDateString(appliedDate) || todayIso,
      assessmentDate: toIsoDateString(assessmentDate),
      interviewDate: toIsoDateString(interviewDate),
      location,
      salary,
      isValid: !error,
      error,
    }
  })
}

export function extractGoogleSheetInfo(
  rawUrl: string
): { spreadsheetId: string; gid?: string } | null {
  try {
    const trimmed = rawUrl.trim()
    const parsed = new URL(trimmed)
    if (parsed.hostname !== "docs.google.com") return null

    const match = parsed.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)
    if (!match) return null

    const spreadsheetId = match[1]
    let gid = parsed.searchParams.get("gid") || undefined
    if (!gid && parsed.hash) {
      const hashMatch = parsed.hash.match(/gid=(\d+)/)
      if (hashMatch) gid = hashMatch[1]
    }

    return { spreadsheetId, gid }
  } catch {
    return null
  }
}

export const SAMPLE_IMPORT_CSV = `Company,Role,Status,Applied Date,Location,Salary,OA Date,Interview Date
Google,Software Engineer L3,Interview,2026-11-01,Bangalore,28 LPA,2026-11-05,2026-11-12
Stripe,Backend Intern,Online Assessment,2026-11-03,Remote,1.2L/mo,2026-11-10,
Atlassian,SDE-1,Applied,2026-11-08,Hyderabad,32 LPA,,
`
