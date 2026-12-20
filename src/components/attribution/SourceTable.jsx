import React from "react";

export default function SourceTable({ title, subtitle, labelHeader, rows }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-gray-100">
        <h2 className="font-bold text-[#1E2D3D]">{title}</h2>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {rows.length === 0 ? (
        <p className="p-5 text-sm text-slate-400">No quote requests in this period yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-400 border-b border-gray-100">
                <th className="px-5 py-3 font-semibold">{labelHeader}</th>
                <th className="px-5 py-3 font-semibold text-right">Requests</th>
                <th className="px-5 py-3 font-semibold text-right">Won</th>
                <th className="px-5 py-3 font-semibold text-right">Win rate</th>
                <th className="px-5 py-3 font-semibold text-right">Last request</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-[#1E2D3D]">{row.label}</td>
                  <td className="px-5 py-3 text-right font-semibold text-[#1E2D3D]">{row.total}</td>
                  <td className="px-5 py-3 text-right font-semibold text-green-600">{row.won}</td>
                  <td className="px-5 py-3 text-right text-slate-500">
                    {row.total ? `${Math.round((row.won / row.total) * 100)}%` : "—"}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-400 whitespace-nowrap">{row.last}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}