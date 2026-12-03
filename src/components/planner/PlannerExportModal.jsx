import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FileDown, RefreshCw, CheckCircle, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

const inputClass =
  "w-full border border-[#E2D9CC] rounded-lg px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#C4922A]/30 focus:border-[#C4922A] bg-white";

/**
 * Collects contact details before the planner PDF is generated so the download
 * doubles as a lead. Once the file is saved it shows the path to a real estimate.
 */
export default function PlannerExportModal({ open, onOpenChange, onDownload, downloaded }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      await onDownload(form);
    } catch (err) {
      console.error("Planner export failed:", err);
      setError(
        "Something went wrong preparing your PDF. Please try again, or call us at (844) 351-4154."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {downloaded ? (
          <div className="text-center py-3">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-green-50 rounded-full mb-4">
              <CheckCircle className="w-7 h-7 text-green-600" />
            </div>
            <DialogTitle className="text-lg font-bold text-[#1E2D3D]">
              {form.name ? `Thanks, ${form.name.split(" ")[0]}!` : "Your PDF is downloading"}
            </DialogTitle>
            <p className="text-slate-500 text-sm mt-1 mb-5">
              Your renovation plan is on its way to your downloads folder. Want a real cost range for
              this project?
            </p>
            <Link
              to="/estimate"
              className="inline-flex items-center justify-center gap-2 w-full bg-[#C4922A] hover:bg-[#A37820] text-white px-5 py-3 min-h-[48px] rounded-lg font-semibold text-sm transition-colors"
            >
              Get my free estimate <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Get your plan as a PDF</DialogTitle>
              <DialogDescription>
                Tell us where to reach you and we'll download your personalized renovation plan.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 mt-2">
              <div>
                <label className="block text-sm font-semibold text-[#1E2D3D] mb-1">
                  Full Name <span className="text-[#C4922A]">*</span>
                </label>
                <input
                  required
                  type="text"
                  autoComplete="name"
                  placeholder="John Smith"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1E2D3D] mb-1">
                  Email Address <span className="text-[#C4922A]">*</span>
                </label>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  placeholder="john@example.com"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#1E2D3D] mb-1">
                  Phone <span className="text-slate-400 font-normal">(optional)</span>
                </label>
                <input
                  type="tel"
                  autoComplete="tel"
                  placeholder="(601) 000-0000"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  className={inputClass}
                />
              </div>

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center justify-center gap-2 w-full bg-[#1E2D3D] hover:bg-[#2C3E50] disabled:opacity-50 text-white px-5 py-3 min-h-[48px] rounded-lg font-semibold text-sm transition-colors"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Generating PDF…
                  </>
                ) : (
                  <>
                    <FileDown className="w-4 h-4" /> Download My Plan
                  </>
                )}
              </button>

              <p className="text-center text-slate-400 text-xs">
                We'll only use your details to follow up about your project.
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}