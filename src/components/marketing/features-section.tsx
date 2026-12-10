"use client"

import { Card } from "@/components/ui/card"
import { SlideUp } from "@/components/ui/animation"
import { Zap } from "lucide-react"
import {
  PipelineTrackIcon,
  PeerIntelIcon,
  ReadinessGaugeIcon,
  CompanyArchiveIcon,
} from "@/components/ui/brand-icons"

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 md:py-28 bg-transparent relative overflow-hidden border-t border-[var(--border-subtle)]">
      <div className="container mx-auto px-4 md:px-8">
        
        {/* Section Header */}
        <div className="mb-14 md:mb-16 text-center max-w-3xl mx-auto">
          <SlideUp>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 border border-primary/20 text-primary mb-4">
              <Zap className="size-3.5" />
              <span>Architected for High-Volume Placement Season</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-foreground mb-4">
              Everything you need to convert applications into offers
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              PlaceTrack replaces scattered bookmarks, lost spreadsheets, and blind test attempts with a structured placement workspace.
            </p>
          </SlideUp>
        </div>

        {/* Bento Feature Grid: Strict CSS Grid with Equal Card Heights */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 max-w-6xl mx-auto items-stretch">
          
          {/* Bento 1: Segmented Application Pipeline (Col Span 7) */}
          <div className="md:col-span-7 flex flex-col">
            <SlideUp delay={0.1} className="h-full flex flex-col flex-1">
              <Card className="p-6 h-full flex flex-col justify-between rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-elevation-card)] overflow-hidden">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4 shadow-2xs shrink-0">
                    <PipelineTrackIcon className="size-5" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2 leading-tight">
                    Segmented Application Pipeline
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                    Organize dozens of on-campus and off-campus roles into clear status columns with automated stage advancement, interview reminders, and compensation benchmarks.
                  </p>
                </div>

                {/* Micro-UI Preview: Application Cards (Pinned to bottom via mt-auto) */}
                <div className="mt-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-[var(--border-subtle)]">
                    <span className="font-semibold text-foreground">Active Campus Pipeline</span>
                    <span className="text-muted-foreground font-mono text-[11px]">4 Roles in Flight</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-8 rounded-md bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold text-xs shrink-0">
                        G
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-foreground truncate">Google</p>
                        <p className="text-[11px] text-muted-foreground truncate">Software Engineer L3</p>
                      </div>
                    </div>
                    <span className="pill-status-interview text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0">
                      Interview
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-8 rounded-md bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold text-xs shrink-0">
                        S
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-foreground truncate">Stripe</p>
                        <p className="text-[11px] text-muted-foreground truncate">Platform Engineer</p>
                      </div>
                    </div>
                    <span className="pill-status-assessment text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0">
                      Assessment
                    </span>
                  </div>
                </div>
              </Card>
            </SlideUp>
          </div>

          {/* Bento 2: Peer OA Intelligence (Col Span 5) */}
          <div className="md:col-span-5 flex flex-col">
            <SlideUp delay={0.2} className="h-full flex flex-col flex-1">
              <Card className="p-6 h-full flex flex-col justify-between rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-elevation-card)] overflow-hidden">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[var(--accent-copper)]/10 border border-[var(--accent-copper)]/20 flex items-center justify-center text-[var(--accent-copper)] mb-4 shadow-2xs shrink-0">
                    <PeerIntelIcon className="size-5" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2 leading-tight">
                    Peer OA Intelligence
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                    Know the exact questions asked in recent online assessments before you sit for yours.
                  </p>
                </div>

                {/* Micro-UI Preview: Experience Snippet (Pinned to bottom via mt-auto) */}
                <div className="mt-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-[var(--border-subtle)]">
                    <span className="font-semibold text-foreground">Recent Campus Report</span>
                    <span className="text-[10px] text-muted-foreground font-mono">2 hrs ago</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">Amazon SDE-1 OA</span>
                      <div className="text-[var(--accent-copper)] text-xs font-bold">★★★★☆</div>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">
                      "2 coding questions: 1 BFS grid pathfinding + 1 priority queue problem. All 15 test cases passed."
                    </p>
                    <div className="flex gap-1.5 pt-1">
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-muted-foreground border border-[var(--border-subtle)]">
                        Graphs
                      </span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-muted-foreground border border-[var(--border-subtle)]">
                        Heap
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </SlideUp>
          </div>

          {/* Bento 3: Prep Readiness Gauge (Col Span 5) */}
          <div className="md:col-span-5 flex flex-col">
            <SlideUp delay={0.3} className="h-full flex flex-col flex-1">
              <Card className="p-6 h-full flex flex-col justify-between rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-elevation-card)] overflow-hidden">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4 shadow-2xs shrink-0">
                    <ReadinessGaugeIcon className="size-5" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2 leading-tight">
                    Prep Readiness Gauge
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                    Track your question completion velocity across core technical modules with target milestones.
                  </p>
                </div>

                {/* Micro-UI Preview: Readiness Metrics (Pinned to bottom via mt-auto) */}
                <div className="mt-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs pb-1 border-b border-[var(--border-subtle)]">
                    <span className="font-semibold text-foreground">Weekly Practice Streak</span>
                    <span className="text-xs font-bold text-primary">5 Days Active</span>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                        <span>Dynamic Programming</span>
                        <span className="font-semibold text-foreground font-mono">88%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                        <div className="h-full bg-primary rounded-full w-[88%]" />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                        <span>System Design Basics</span>
                        <span className="font-semibold text-foreground font-mono">75%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                        <div className="h-full bg-[var(--accent-copper)] rounded-full w-[75%]" />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </SlideUp>
          </div>

          {/* Bento 4: Company Archives & Curated Resources (Col Span 7) */}
          <div className="md:col-span-7 flex flex-col">
            <SlideUp delay={0.4} className="h-full flex flex-col flex-1">
              <Card className="p-6 h-full flex flex-col justify-between rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-elevation-card)] overflow-hidden">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-4 shadow-2xs shrink-0">
                    <CompanyArchiveIcon className="size-5" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold text-foreground mb-2 leading-tight">
                    Company Archives & Curated Resources
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                    Browse company directories with verified interview rounds, package breakdowns, and video walkthroughs vetted by senior candidates.
                  </p>
                </div>

                {/* Micro-UI Preview: Company Directory Grid (Pinned to bottom via mt-auto) */}
                <div className="mt-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs pb-1 border-b border-[var(--border-subtle)]">
                    <span className="font-semibold text-foreground">Curated Directory</span>
                    <span className="text-[11px] text-muted-foreground font-mono">120+ Companies</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 pt-1">
                    {[
                      { name: "Google", count: "48 Guides", badge: "Tier 1" },
                      { name: "Microsoft", count: "34 Guides", badge: "Tier 1" },
                      { name: "Atlassian", count: "19 Guides", badge: "Tier 1" },
                    ].map((comp, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center shadow-2xs"
                      >
                        <p className="font-bold text-xs text-foreground truncate">{comp.name}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{comp.count}</p>
                        <span className="inline-block text-[9px] font-semibold text-primary bg-primary/10 px-1.5 py-0.5 rounded mt-1.5">
                          {comp.badge}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </SlideUp>
          </div>

        </div>

      </div>
    </section>
  )
}
