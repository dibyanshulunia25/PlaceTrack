"use server"

import { prisma } from "@/lib/prisma"
import { currentUser } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { ApplicationStatus } from "@prisma/client"
import * as XLSX from "xlsx"

import { ApplicationSchema, BulkApplicationsSchema } from "@/lib/validations"
import { extractGoogleSheetInfo } from "@/lib/application-import"

export async function createApplication(rawData: {
  companyName: string
  role: string
  status: ApplicationStatus
  appliedAt: Date
  assessmentDate?: Date | null
  interviewDate?: Date | null
  location?: string | null
  salary?: string | null
}) {
  const user = await currentUser()
  if (!user) throw new Error("Unauthorized")

  // Zod Validation & Sanitization
  const validated = ApplicationSchema.safeParse({
    company: rawData.companyName,
    ...rawData
  })

  if (!validated.success) {
    throw new Error(validated.error.issues[0].message)
  }

  const data = validated.data

  // Find or create company
  let company = await prisma.company.findFirst({
    where: { name: { equals: data.company, mode: 'insensitive' } },
  })

  if (!company) {
    company = await prisma.company.create({
      data: { name: data.company },
    })
  }

  const application = await prisma.application.create({
    data: {
      userId: user.id,
      companyId: company.id,
      role: data.role,
      status: data.status,
      appliedAt: data.appliedAt,
      assessmentDate: data.assessmentDate,
      interviewDate: data.interviewDate,
      location: data.location,
      salary: data.salary,
    },
  })

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/applications")
  return application
}

export async function updateApplication(
  id: string,
  rawData: {
    companyName: string
    role: string
    status: ApplicationStatus
    appliedAt: Date
    assessmentDate?: Date | null
    interviewDate?: Date | null
    location?: string | null
    salary?: string | null
  }
) {
  const user = await currentUser()
  if (!user) throw new Error("Unauthorized")

  // Zod Validation & Sanitization
  const validated = ApplicationSchema.safeParse({
    company: rawData.companyName,
    ...rawData
  })

  if (!validated.success) {
    throw new Error(validated.error.issues[0].message)
  }

  const data = validated.data

  // Find or create company
  let company = await prisma.company.findFirst({
    where: { name: { equals: data.company, mode: 'insensitive' } },
  })

  if (!company) {
    company = await prisma.company.create({
      data: { name: data.company },
    })
  }

  const application = await prisma.application.update({
    where: { id, userId: user.id }, // Ensure user owns the application
    data: {
      companyId: company.id,
      role: data.role,
      status: data.status,
      appliedAt: data.appliedAt,
      assessmentDate: data.assessmentDate,
      interviewDate: data.interviewDate,
      location: data.location,
      salary: data.salary,
    },
  })

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/applications")
  return application
}

export async function deleteApplication(id: string) {
  const user = await currentUser()
  if (!user) throw new Error("Unauthorized")

  await prisma.application.delete({
    where: { id, userId: user.id },
  })

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/applications")
}

export async function fetchGoogleSheetApplications(sheetUrl: string): Promise<{
  headers: string[]
  rows: Record<string, unknown>[]
}> {
  const user = await currentUser()
  if (!user) throw new Error("Unauthorized")

  const info = extractGoogleSheetInfo(sheetUrl)
  if (!info) {
    throw new Error(
      "Invalid Google Sheets URL. Please paste a link like https://docs.google.com/spreadsheets/d/..."
    )
  }

  const exportUrl = `https://docs.google.com/spreadsheets/d/${info.spreadsheetId}/export?format=csv${
    info.gid ? `&gid=${info.gid}` : ""
  }`

  let response: Response
  try {
    response = await fetch(exportUrl, {
      method: "GET",
      headers: {
        Accept: "text/csv,text/plain,*/*",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    })
  } catch {
    throw new Error(
      "Timed out or failed to reach Google Sheets. Please check your connection or export as .xlsx / .csv."
    )
  }

  if (!response.ok) {
    throw new Error(
      "Could not access this Google Sheet. Make sure sharing is set to 'Anyone with the link can view', or download it as .xlsx / .csv and upload the file."
    )
  }

  const contentType = response.headers.get("content-type") || ""
  const csvText = await response.text()

  if (
    contentType.includes("text/html") ||
    csvText.trimStart().toLowerCase().startsWith("<!doctype html") ||
    csvText.trimStart().toLowerCase().startsWith("<html")
  ) {
    throw new Error(
      "This Google Sheet is private. Please set link sharing to 'Anyone with the link can view', or export it as .xlsx / .csv and upload the file."
    )
  }

  const workbook = XLSX.read(csvText, { type: "string" })
  const firstSheetName = workbook.SheetNames[0]
  if (!firstSheetName) {
    throw new Error("The Google Sheet appears to be empty.")
  }

  const sheet = workbook.Sheets[firstSheetName]
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
  })

  if (!rows || rows.length === 0) {
    throw new Error("No rows found in this Google Sheet.")
  }

  const headers = Object.keys(rows[0]).filter((h) => h.trim() !== "")
  return { headers, rows }
}

export async function bulkCreateApplications(
  rawItems: {
    companyName: string
    role: string
    status: ApplicationStatus
    appliedAt: string | Date
    assessmentDate?: string | Date | null
    interviewDate?: string | Date | null
    location?: string | null
    salary?: string | null
  }[]
) {
  const user = await currentUser()
  if (!user) throw new Error("Unauthorized")

  const validated = BulkApplicationsSchema.safeParse(rawItems)
  if (!validated.success) {
    throw new Error(validated.error.issues[0]?.message || "Invalid application data")
  }

  const items = validated.data

  // Resolve all unique company names in bulk (case-insensitive)
  const uniqueNamesMap = new Map<string, string>()
  for (const item of items) {
    const key = item.companyName.toLowerCase()
    if (!uniqueNamesMap.has(key)) {
      uniqueNamesMap.set(key, item.companyName)
    }
  }

  const existingCompanies = await prisma.company.findMany({
    where: {
      OR: Array.from(uniqueNamesMap.values()).map((name) => ({
        name: { equals: name, mode: "insensitive" as const },
      })),
    },
    select: { id: true, name: true },
  })

  const companyIdByLowerName = new Map<string, string>()
  for (const comp of existingCompanies) {
    companyIdByLowerName.set(comp.name.toLowerCase(), comp.id)
  }

  const missingNames = Array.from(uniqueNamesMap.entries())
    .filter(([lower]) => !companyIdByLowerName.has(lower))
    .map(([, original]) => original)

  if (missingNames.length > 0) {
    await prisma.company.createMany({
      data: missingNames.map((name) => ({ name })),
      skipDuplicates: true,
    })

    const newlyCreated = await prisma.company.findMany({
      where: {
        OR: missingNames.map((name) => ({
          name: { equals: name, mode: "insensitive" as const },
        })),
      },
      select: { id: true, name: true },
    })

    for (const comp of newlyCreated) {
      companyIdByLowerName.set(comp.name.toLowerCase(), comp.id)
    }
  }

  const createPayload = items
    .map((item) => {
      const companyId = companyIdByLowerName.get(item.companyName.toLowerCase())
      if (!companyId) return null
      return {
        userId: user.id,
        companyId,
        role: item.role,
        status: item.status,
        appliedAt: item.appliedAt,
        assessmentDate: item.assessmentDate ?? null,
        interviewDate: item.interviewDate ?? null,
        location: item.location || null,
        salary: item.salary || null,
      }
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)

  const result = await prisma.application.createMany({
    data: createPayload,
  })

  revalidatePath("/dashboard")
  revalidatePath("/dashboard/applications")

  return { createdCount: result.count }
}
