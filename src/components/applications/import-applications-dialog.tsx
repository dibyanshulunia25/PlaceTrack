"use client"

import * as React from "react"
import * as XLSX from "xlsx"
import { useRouter } from "next/navigation"
import {
  FileSpreadsheet,
  Upload,
  Link2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Download,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatusPill } from "@/components/ui/status-pill"
import {
  autoDetectColumnMapping,
  ColumnMapping,
  ImportFieldKey,
  mapRowsToApplications,
  ParsedImportRow,
  SAMPLE_IMPORT_CSV,
  SheetData,
} from "@/lib/application-import"
import {
  bulkCreateApplications,
  fetchGoogleSheetApplications,
} from "@/actions/applications"
import { cn } from "@/lib/utils"

const MAPPING_FIELDS: { key: ImportFieldKey; label: string; required?: boolean }[] = [
  { key: "companyName", label: "Company", required: true },
  { key: "role", label: "Role / Title", required: true },
  { key: "status", label: "Status" },
  { key: "appliedAt", label: "Applied Date" },
  { key: "location", label: "Location" },
  { key: "salary", label: "Salary / CTC" },
  { key: "assessmentDate", label: "OA Date" },
  { key: "interviewDate", label: "Interview Date" },
]

export function ImportApplicationsDialog() {
  const router = useRouter()
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [open, setOpen] = React.useState(false)
  const [sourceTab, setSourceTab] = React.useState<"file" | "google">("file")
  const [sheetUrl, setSheetUrl] = React.useState("")
  const [sourceLabel, setSourceLabel] = React.useState("")

  const [headers, setHeaders] = React.useState<string[]>([])
  const [rawRows, setRawRows] = React.useState<Record<string, unknown>[]>([])
  const [sheets, setSheets] = React.useState<SheetData[]>([])
  const [selectedSheet, setSelectedSheet] = React.useState<string>("")
  const sheetNames = React.useMemo(() => sheets.map((s) => s.name), [sheets])
  const [mapping, setMapping] = React.useState<ColumnMapping>({
    companyName: "",
    role: "",
    status: "",
    appliedAt: "",
    assessmentDate: "",
    interviewDate: "",
    location: "",
    salary: "",
  })
  const [excludedRows, setExcludedRows] = React.useState<Set<number>>(new Set())
  const [showMappingEditor, setShowMappingEditor] = React.useState(false)

  const [isDragging, setIsDragging] = React.useState(false)
  const [isLoadingSource, setIsLoadingSource] = React.useState(false)
  const [isImporting, setIsImporting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [successCount, setSuccessCount] = React.useState<number | null>(null)

  const parsedRows: ParsedImportRow[] = React.useMemo(() => {
    if (rawRows.length === 0) return []
    return mapRowsToApplications(rawRows, mapping)
  }, [rawRows, mapping])

  const selectedValidRows = React.useMemo(() => {
    return parsedRows.filter((r) => r.isValid && !excludedRows.has(r.rowIndex))
  }, [parsedRows, excludedRows])

  const invalidCount = React.useMemo(() => {
    return parsedRows.filter((r) => !r.isValid).length
  }, [parsedRows])

  const resetLoadedData = () => {
    setSheets([])
    setSelectedSheet("")
    setHeaders([])
    setRawRows([])
    setSourceLabel("")
    setExcludedRows(new Set())
    setShowMappingEditor(false)
    setError(null)
    setSuccessCount(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen)
    if (!nextOpen) {
      resetLoadedData()
      setSheetUrl("")
    }
  }

  const applyLoadedDataset = (
    loadedHeaders: string[],
    loadedRows: Record<string, unknown>[],
    label: string
  ) => {
    const detected = autoDetectColumnMapping(loadedHeaders)
    setHeaders(loadedHeaders)
    setRawRows(loadedRows.slice(0, 500))
    setMapping(detected)
    setSourceLabel(label)
    setExcludedRows(new Set())
    setSuccessCount(null)
    setError(
      !detected.companyName || !detected.role
        ? "We couldn't auto-detect both Company and Role columns. Please verify the column mapping below."
        : null
    )
    if (!detected.companyName || !detected.role) {
      setShowMappingEditor(true)
    }
  }

  const selectSheetFromList = (
    loadedSheets: SheetData[],
    sheetName: string,
    label: string
  ) => {
    setSelectedSheet(sheetName)
    const found = loadedSheets.find((s) => s.name === sheetName)

    if (!found || found.rows.length === 0) {
      setHeaders([])
      setRawRows([])
      setSourceLabel(label)
      setExcludedRows(new Set())
      setSuccessCount(null)
      setError(`Sheet "${sheetName}" has no data rows. Please select another sheet.`)
      return
    }

    if (found.headers.length === 0) {
      setHeaders([])
      setRawRows([])
      setSourceLabel(label)
      setExcludedRows(new Set())
      setSuccessCount(null)
      setError(`Could not find column headers in sheet "${sheetName}".`)
      return
    }

    applyLoadedDataset(found.headers, found.rows, label)
  }

  const handleSelectSheet = (sheetName: string) => {
    if (sheets.length === 0) return
    selectSheetFromList(sheets, sheetName, sourceLabel)
  }

  const processFile = async (file: File) => {
    setError(null)
    setIsLoadingSource(true)
    try {
      const buffer = await file.arrayBuffer()
      const workbook = XLSX.read(buffer, { type: "array", cellDates: true })
      if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
        throw new Error("The uploaded workbook has no sheets.")
      }

      const loadedSheets: SheetData[] = workbook.SheetNames.map((name) => {
        const sheet = workbook.Sheets[name]
        const rows = sheet
          ? XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" })
          : []
        const detectedHeaders =
          rows.length > 0
            ? Object.keys(rows[0]).filter((h) => h.trim() !== "")
            : []
        return {
          name,
          headers: detectedHeaders,
          rows: rows.slice(0, 500),
        }
      })

      setSheets(loadedSheets)

      const firstPopulatedSheet =
        loadedSheets.find((s) => s.rows.length > 0 && s.headers.length > 0)?.name ||
        loadedSheets[0].name

      selectSheetFromList(loadedSheets, firstPopulatedSheet, file.name)
    } catch (err: any) {
      setSheets([])
      setSelectedSheet("")
      setError(err?.message || "Failed to parse spreadsheet file.")
    } finally {
      setIsLoadingSource(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      processFile(file)
    }
  }

  const handleFetchGoogleSheet = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sheetUrl.trim()) {
      setError("Please paste a Google Sheets URL.")
      return
    }
    setError(null)
    setIsLoadingSource(true)
    try {
      const { sheets: loadedSheets, defaultSheet } =
        await fetchGoogleSheetApplications(sheetUrl)
      setSheets(loadedSheets)
      selectSheetFromList(loadedSheets, defaultSheet, "Google Sheet")
    } catch (err: any) {
      setSheets([])
      setSelectedSheet("")
      setError(err?.message || "Failed to load Google Sheet.")
    } finally {
      setIsLoadingSource(false)
    }
  }

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_IMPORT_CSV], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "placetrack_applications_template.csv"
    link.click()
    URL.revokeObjectURL(url)
  }

  const toggleRowIncluded = (rowIndex: number) => {
    setExcludedRows((prev) => {
      const next = new Set(prev)
      if (next.has(rowIndex)) {
        next.delete(rowIndex)
      } else {
        next.add(rowIndex)
      }
      return next
    })
  }

  const handleImport = async () => {
    if (selectedValidRows.length === 0) return
    setError(null)
    setIsImporting(true)
    try {
      const payload = selectedValidRows.map((r) => ({
        companyName: r.companyName,
        role: r.role,
        status: r.status,
        appliedAt: r.appliedAt,
        assessmentDate: r.assessmentDate,
        interviewDate: r.interviewDate,
        location: r.location,
        salary: r.salary,
      }))
      const res = await bulkCreateApplications(payload)
      setSuccessCount(res.createdCount)
      router.refresh()
      setTimeout(() => {
        handleOpenChange(false)
      }, 900)
    } catch (err: any) {
      setError(err?.message || "Failed to import applications.")
    } finally {
      setIsImporting(false)
    }
  }

  const hasLoadedData = rawRows.length > 0 || sheetNames.length > 0

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors h-10 px-3.5 py-2 border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-foreground shadow-2xs">
        <FileSpreadsheet className="size-4 mr-2 text-primary" />
        <span>Import Sheet</span>
      </DialogTrigger>

      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col overflow-hidden bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-foreground">
            <FileSpreadsheet className="size-5 text-primary" />
            <span>Import Applications from Spreadsheet</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Upload an Excel/CSV file or paste a public Google Sheets link to bulk-add your applications.
          </DialogDescription>
        </DialogHeader>

        {/* Error / Success Alerts */}
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-600 dark:text-red-400">
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successCount !== null && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-4 shrink-0" />
            <span>
              Successfully imported {successCount}{" "}
              {successCount === 1 ? "application" : "applications"}!
            </span>
          </div>
        )}

        {!hasLoadedData ? (
          <div className="space-y-4 py-1">
            {/* Source Tabs */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60">
              <button
                type="button"
                onClick={() => {
                  setSourceTab("file")
                  setError(null)
                }}
                className={cn(
                  "flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all",
                  sourceTab === "file"
                    ? "bg-[var(--bg-surface)] text-foreground border border-[var(--border-subtle)] shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Upload className="size-3.5" />
                <span>Excel / CSV File</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSourceTab("google")
                  setError(null)
                }}
                className={cn(
                  "flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all",
                  sourceTab === "google"
                    ? "bg-[var(--bg-surface)] text-foreground border border-[var(--border-subtle)] shadow-2xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Link2 className="size-3.5" />
                <span>Google Sheets Link</span>
              </button>
            </div>

            {sourceTab === "file" ? (
              <div className="space-y-3">
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all",
                    isDragging
                      ? "border-primary bg-primary/5"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30 hover:border-primary/40 hover:bg-[var(--bg-elevated)]/60"
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {isLoadingSource ? (
                    <div className="flex flex-col items-center gap-2 py-2">
                      <Loader2 className="size-7 animate-spin text-primary" />
                      <p className="text-xs font-medium text-muted-foreground">
                        Reading spreadsheet...
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <div className="size-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                        <Upload className="size-5" />
                      </div>
                      <p className="text-sm font-semibold text-foreground">
                        Drop your Excel or CSV file here, or click to browse
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Supports <span className="font-mono">.xlsx</span>,{" "}
                        <span className="font-mono">.xls</span>, and{" "}
                        <span className="font-mono">.csv</span> (up to 500 rows)
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                  <span>
                    Expected columns: <strong className="text-foreground">Company</strong>,{" "}
                    <strong className="text-foreground">Role</strong>, Status, Applied Date, Location, Salary
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline shrink-0"
                  >
                    <Download className="size-3.5" />
                    <span>Sample CSV</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFetchGoogleSheet} className="space-y-3">
                <div className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/30 space-y-3">
                  <label className="text-xs font-semibold text-foreground block">
                    Google Sheets URL
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      type="url"
                      placeholder="https://docs.google.com/spreadsheets/d/..."
                      value={sheetUrl}
                      onChange={(e) => setSheetUrl(e.target.value)}
                      className="flex-1 h-9 text-xs bg-[var(--bg-surface)]"
                      disabled={isLoadingSource}
                    />
                    <Button
                      type="submit"
                      disabled={isLoadingSource}
                      className="h-9 px-4 text-xs font-semibold bg-primary hover:bg-[var(--accent-primary-hover)] text-primary-foreground shrink-0"
                    >
                      {isLoadingSource ? (
                        <>
                          <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                          Loading...
                        </>
                      ) : (
                        "Fetch Sheet"
                      )}
                    </Button>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Make sure your Google Sheet sharing is set to{" "}
                    <strong className="text-foreground">Anyone with the link can view</strong>.
                    If your sheet has multiple tabs, open the specific tab you want before copying
                    the URL so its <span className="font-mono">gid</span> is included. If private,
                    export via <span className="font-mono">File → Download → .xlsx / .csv</span>{" "}
                    and use the File tab.
                  </p>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3 min-h-0 flex-1 overflow-hidden">
            {/* Loaded Dataset Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-foreground truncate max-w-[180px]">
                  {sourceLabel}
                </span>

                {sheetNames.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-muted-foreground">Sheet:</span>
                    <select
                      value={selectedSheet}
                      onChange={(e) => handleSelectSheet(e.target.value)}
                      aria-label="Select worksheet"
                      className="h-7 px-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs font-semibold text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      {sheetNames.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold border border-primary/20">
                  {selectedValidRows.length} ready
                </span>
                {invalidCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-semibold border border-amber-500/20">
                    {invalidCount} skipped
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {rawRows.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowMappingEditor((v) => !v)}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors",
                      showMappingEditor
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <SlidersHorizontal className="size-3" />
                    <span>Column Mapping</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetLoadedData}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border border-[var(--border-subtle)] text-muted-foreground hover:text-foreground hover:bg-[var(--bg-elevated)] transition-colors"
                >
                  <RefreshCw className="size-3" />
                  <span>Change Source</span>
                </button>
              </div>
            </div>

            {/* Optional Column Mapping Editor */}
            {showMappingEditor && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40">
                {MAPPING_FIELDS.map((field) => (
                  <div key={field.key} className="space-y-1">
                    <label className="text-[11px] font-semibold text-muted-foreground block">
                      {field.label}
                      {field.required && <span className="text-red-500 ml-0.5">*</span>}
                    </label>
                    <select
                      value={mapping[field.key]}
                      onChange={(e) =>
                        setMapping((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      className="w-full h-8 px-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    >
                      <option value="">-- Ignore --</option>
                      {headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {/* Preview Table */}
            <div className="flex-1 min-h-[180px] max-h-[320px] overflow-auto rounded-xl border border-[var(--border-subtle)]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-muted-foreground z-10">
                  <tr>
                    <th className="p-2.5 w-8 text-center">Use</th>
                    <th className="p-2.5">Company</th>
                    <th className="p-2.5">Role</th>
                    <th className="p-2.5">Status</th>
                    <th className="p-2.5">Applied</th>
                    <th className="p-2.5 hidden sm:table-cell">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {parsedRows.map((row) => {
                    const isChecked = row.isValid && !excludedRows.has(row.rowIndex)
                    return (
                      <tr
                        key={row.rowIndex}
                        className={cn(
                          "transition-colors",
                          !row.isValid
                            ? "bg-red-500/5 text-muted-foreground"
                            : isChecked
                            ? "hover:bg-[var(--bg-elevated)]/40"
                            : "opacity-50"
                        )}
                      >
                        <td className="p-2.5 text-center">
                          <input
                            type="checkbox"
                            disabled={!row.isValid}
                            checked={isChecked}
                            onChange={() => toggleRowIncluded(row.rowIndex)}
                            className="rounded border-[var(--border-subtle)] accent-primary cursor-pointer"
                          />
                        </td>
                        <td className="p-2.5 font-semibold text-foreground max-w-[140px] truncate">
                          {row.companyName || (
                            <span className="text-red-500 italic">Missing</span>
                          )}
                        </td>
                        <td className="p-2.5 max-w-[160px] truncate">
                          {row.role || (
                            <span className="text-red-500 italic">Missing</span>
                          )}
                        </td>
                        <td className="p-2.5">
                          <StatusPill status={row.status} size="sm" />
                        </td>
                        <td className="p-2.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                          {row.appliedAt}
                        </td>
                        <td className="p-2.5 hidden sm:table-cell text-[11px] text-muted-foreground max-w-[150px] truncate">
                          {row.error ? (
                            <span className="text-red-500 font-medium">{row.error}</span>
                          ) : (
                            [row.salary, row.location].filter(Boolean).join(" · ") || "—"
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={isImporting}
                className="h-9 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleImport}
                disabled={isImporting || selectedValidRows.length === 0 || successCount !== null}
                className="h-9 px-4 text-xs font-semibold bg-primary hover:bg-[var(--accent-primary-hover)] text-primary-foreground"
              >
                {isImporting ? (
                  <>
                    <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                    Importing...
                  </>
                ) : (
                  `Import ${selectedValidRows.length} ${
                    selectedValidRows.length === 1 ? "Application" : "Applications"
                  }`
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
