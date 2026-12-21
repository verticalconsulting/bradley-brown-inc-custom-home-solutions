import React, { useEffect, useMemo, useState } from "react";
import { base44 } from "@/api/base44Client";
import SourceTable from "@/components/attribution/SourceTable";
import { BarChart3, Trophy, Target, Clock } from "lucide-react";

const RANGES = [
  { days: 30, label: "Last 30 days" },
  { days: 90, label: "Last 90 days" },
  { days: 0, label: "All time" },
];

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};

const sourceLabel = (r) => {
  if (r.utm_source) return [r.utm_source, r.utm_medium, r.utm_campaign].filter(Boolean).join(" · ");
  if (r.gclid) return "Google Ads (auto-tagged)";
  const host = hostOf(r.referrer);
  if (host) {
    if (/google\./i.test(host)) return "Google organic search";
    if (/(facebook|instagram|tiktok|linkedin|nextdoor|bing|duckduckgo)/i.test(host)) return host;
    return host;
  }
  if (!r.source_page && !r.landing_page) return "Untracked (before source tracking)";
  return "Direct / unknown";
};

const pageLabel = (r) => r.landing_page || r.source_page || null;

const fmtDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—";

function groupRows(records, labelFn) {
  const map = new Map();
  records.forEach((r) => {
    const label = labelFn(r);
    if (!label) return;
    const row = map.get(label) || { label, total: 0, won: 0, lastDate: null };
    row.total += 1;
    if (r.status === "won") row.won += 1;
    if (!row.lastDate || new Date(r.created_date) > new Date(row.lastDate)) row.lastDate = r.created_date;
    map.set(label, row);
  });
  return [...map.values()]
    .sort((a, b) => b.total - a.total || b.won - a.won)
    .map((row) => ({ label: row.label, total: row.total, won: row.won, last: fmtDate(row.lastDate) }));
}

export default function AttributionDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(90);

  useEffect(() => {
    base44.entities.QuoteRequest
      .list({ sort: "-created_date", limit: 500 })
      .then((page) => setRequests(page?.items || []))
      .finally(() => setLoading(false));
  }, []);

  const inRange = useMemo(() => {
    if (!range) return requests;
    const cutoff = Date.now() - range * 24 * 60 * 60 * 1000;
    return requests.filter((r) => new Date(r.created_date).getTime() >= cutoff);
  }, [requests, range]);

  const stats = useMemo(() => {
    const won = inRange.filter((r) => r.status === "won").length;
    const open = inRange.filter((r) => !["won", "lost"].includes(r.status)).length;
    return {
      total: inRange.length,
      won,
      open,
      winRate: inRange.length ? Math.round((won / inRange.length) * 100) : 0,
    };
  }, [inRange]);

  const sourceRows = useMemo(() => groupRows(inRange, sourceLabel), [inRange]);
  const pageRows = useMemo(() => groupRows(inRange, pageLabel), [inRange]);

  return (
    <div className="min-h-screen bg-[#FAFAF8] pt-20 pb-16">
      <div className="bg-[#1E2D3D] py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white">What's Working</h1>
          <p className="text-slate-400 mt-1 text-sm">
            Which ads, sites and pages are bringing in quote requests — and which ones turn into won work.
          </p>
          <div className="flex gap-2 mt-5">
            {RANGES.map((r) => (
              <button
                key={r.days}
                onClick={() => setRange(r.days)}
                className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors ${
                  range === r.days
                    ? "bg-sky-500 text-white"
                    : "bg-white/10 text-slate-300 hover:bg-white/20"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Quote requests", value: stats.total, icon: BarChart3, tone: "text-sky-500 bg-sky-50" },
            { label: "Won", value: stats.won, icon: Trophy, tone: "text-green-600 bg-green-50" },
            { label: "Win rate", value: `${stats.winRate}%`, icon: Target, tone: "text-[#C4922A] bg-amber-50" },
            { label: "Still open", value: stats.open, icon: Clock, tone: "text-slate-500 bg-slate-100" },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${kpi.tone}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <p className="text-2xl font-bold text-[#1E2D3D]">{loading ? "—" : kpi.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{kpi.label}</p>
              </div>
            );
          })}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-[#1E2D3D] rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <SourceTable
              title="Where quote requests come from"
              subtitle="Google Ads campaigns, referring sites and direct visits — ranked by requests"
              labelHeader="Source"
              rows={sourceRows}
            />
            <SourceTable
              title="Pages that start the conversation"
              subtitle="The first page each visitor landed on before requesting a quote"
              labelHeader="Landing page"
              rows={pageRows}
            />
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-xs text-amber-800 leading-relaxed">
                Source tracking starts with new requests. Requests submitted before it was added show as
                "Untracked". To see ad results in this dashboard, tag your Google Ads final URLs with
                utm_source, utm_medium and utm_campaign.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}