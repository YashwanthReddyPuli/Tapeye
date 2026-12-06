"use client";

import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { BarChart2, Clock, CheckCircle2 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-[#efe9de]/[0.12] bg-[#12110f] p-3 shadow-lg">
        <p className="mb-2 text-xs font-medium text-[#aaa398]">{label}</p>
        <div className="space-y-1">
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-2 text-[#aaa398]">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: entry.color }}
                />
                {entry.name}
              </span>
              <span className="font-mono font-medium text-[#efe9de] tabular-nums">
                {entry.value}
                {entry.unit || "%"}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const CONFUSION_MATRIX = [
  { trueClass: "Good", predGood: 47, predBorder: 2, predBad: 1, total: 50 },
  { trueClass: "Borderline", predGood: 3, predBorder: 43, predBad: 4, total: 50 },
  { trueClass: "Bad (Defect)", predGood: 0, predBorder: 3, predBad: 47, total: 50 },
];

const PER_CLASS_METRICS = [
  { classLabel: "Good (Firm)", precision: "0.94", recall: "0.94", f1: "0.94", support: 50 },
  { classLabel: "Borderline (Ripening)", precision: "0.90", recall: "0.86", f1: "0.88", support: 50 },
  { classLabel: "Defect (Rot / Void)", precision: "0.90", recall: "0.94", f1: "0.92", support: 50 },
];

export default function PerformancePage() {
  const [activeTab, setActiveTab] = useState<"performance" | "latency">("performance");
  const prefersReducedMotion = useReducedMotion();

  const accuracyF1Data = [
    { metric: "Accuracy", Acoustic: 78.4, Visual: 81.8, Fused: 94.2 },
    { metric: "Macro F1-Score", Acoustic: 76.9, Visual: 80.2, Fused: 93.1 },
    { metric: "Precision (Macro)", Acoustic: 77.2, Visual: 81.0, Fused: 93.8 },
    { metric: "Recall (Macro)", Acoustic: 78.0, Visual: 80.5, Fused: 92.7 },
  ];

  const latencyData = [
    { metric: "Preprocessing (ms)", Acoustic: 8.4, Visual: 4.2, Fused: 12.6 },
    { metric: "Inference forward (ms)", Acoustic: 3.1, Visual: 18.5, Fused: 22.4 },
    { metric: "End-to-end latency (ms)", Acoustic: 12.5, Visual: 24.1, Fused: 36.8 },
  ];

  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <motion.div
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transition}
      className="space-y-6 text-[#efe9de]"
    >
      {/* HEADER */}
      <div className="space-y-1">
        <h1 className="text-[28px] leading-[1.15] font-medium tracking-tight text-[#efe9de]">
          Model performance
        </h1>
        <p className="text-[14px] text-[#aaa398]">
          Benchmark comparison across unimodal baselines and the late-fusion meta-classifier (N = 150)
        </p>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-[#1c1a18] border border-[#efe9de]/[0.08] rounded-2xl flex flex-col justify-between gap-3">
          <span className="text-[13px] text-[#aaa398]">Fused accuracy</span>
          <div className="text-[32px] leading-none font-mono font-medium text-[#b05730] tabular-nums">
            94.2%
          </div>
          <span className="text-xs text-[#4cc38a] tabular-nums">+12.4% vs visual baseline</span>
        </div>

        <div className="p-5 bg-[#1c1a18] border border-[#efe9de]/[0.08] rounded-2xl flex flex-col justify-between gap-3">
          <span className="text-[13px] text-[#aaa398]">Macro F1-score</span>
          <div className="text-[32px] leading-none font-mono font-medium text-[#efe9de] tabular-nums">
            0.931
          </div>
          <span className="text-xs text-[#8a847a] tabular-nums">+0.129 vs visual baseline</span>
        </div>

        <div className="p-5 bg-[#1c1a18] border border-[#efe9de]/[0.08] rounded-2xl flex flex-col justify-between gap-3">
          <span className="text-[13px] text-[#aaa398]">False discovery rate</span>
          <div className="text-[32px] leading-none font-mono font-medium text-[#efe9de] tabular-nums">
            4.1%
          </div>
          <span className="text-xs text-[#8a847a]">Below 5.0% target threshold</span>
        </div>
      </div>

      {/* BENCHMARK COMPARISON CHART */}
      <section className="p-6 bg-[#1c1a18] border border-[#efe9de]/[0.08] rounded-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#efe9de]/[0.08] pb-4">
          <div>
            <h2 className="text-[16px] font-medium text-[#efe9de]">
              Cross-modal benchmark comparison
            </h2>
            <p className="text-[13px] text-[#aaa398] mt-0.5">
              Validation evaluation across Acoustic, Visual, and Fused branches
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Benchmark metric view"
            className="flex items-center gap-1 p-1 bg-[#161513] rounded-lg border border-[#efe9de]/[0.08] self-start sm:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "performance"}
              onClick={() => setActiveTab("performance")}
              className={`h-8 px-3 rounded-md text-xs font-medium transition-colors duration-150 flex items-center gap-1.5 cursor-pointer ${
                activeTab === "performance"
                  ? "bg-[#262421] text-[#efe9de] border border-[#efe9de]/[0.08]"
                  : "text-[#aaa398] hover:text-[#efe9de] border border-transparent"
              }`}
            >
              <BarChart2 size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Accuracy &amp; F1</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "latency"}
              onClick={() => setActiveTab("latency")}
              className={`h-8 px-3 rounded-md text-xs font-medium transition-colors duration-150 flex items-center gap-1.5 cursor-pointer ${
                activeTab === "latency"
                  ? "bg-[#262421] text-[#efe9de] border border-[#efe9de]/[0.08]"
                  : "text-[#aaa398] hover:text-[#efe9de] border border-transparent"
              }`}
            >
              <Clock size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>Inference latency</span>
            </button>
          </div>
        </div>

        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={activeTab === "performance" ? accuracyF1Data : latencyData}
              margin={{ top: 12, right: 16, left: -4, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(239, 233, 222, 0.06)" />
              <XAxis
                dataKey="metric"
                stroke="#8a847a"
                tick={{ fill: "#aaa398", fontSize: 12 }}
              />
              <YAxis
                domain={activeTab === "performance" ? [0, 100] : [0, 45]}
                stroke="rgba(239, 233, 222, 0.08)"
                tickFormatter={(v) => (activeTab === "performance" ? `${v}%` : `${v}ms`)}
                tick={{ fill: "#8a847a", fontSize: 11 }}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: "rgba(239, 233, 222, 0.03)" }}
              />
              <Legend
                wrapperStyle={{ paddingTop: "10px" }}
                formatter={(value) => (
                  <span className="text-xs text-[#aaa398]">{value}</span>
                )}
              />
              <Bar
                dataKey="Acoustic"
                fill="#8a847a"
                radius={[4, 4, 0, 0]}
                name="Acoustic branch"
              />
              <Bar
                dataKey="Visual"
                fill="#aaa398"
                radius={[4, 4, 0, 0]}
                name="Visual branch"
              />
              <Bar
                dataKey="Fused"
                fill="#b05730"
                radius={[4, 4, 0, 0]}
                name="Fused meta-classifier"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* CONFUSION MATRIX & CLASSIFICATION TABLE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 p-6 bg-[#1c1a18] border border-[#efe9de]/[0.08] rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#efe9de]/[0.08] pb-3">
            <div>
              <h2 className="text-[16px] font-medium text-[#efe9de]">Confusion matrix</h2>
              <p className="text-xs text-[#aaa398] mt-0.5">3x3 test set counts (N = 150)</p>
            </div>
            <span className="text-xs font-mono text-[#8a847a]">Late fusion</span>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-4 gap-2 text-center text-xs font-mono text-[#8a847a]">
              <div className="text-left">True \ Pred</div>
              <div>Good</div>
              <div>Border</div>
              <div>Defect</div>
            </div>

            {CONFUSION_MATRIX.map((row, idx) => (
              <div key={idx} className="grid grid-cols-4 gap-2 items-center text-xs">
                <span className="text-xs text-[#aaa398] truncate pr-1">
                  {row.trueClass}
                </span>

                {[row.predGood, row.predBorder, row.predBad].map((val, colIdx) => {
                  const isDiagonal = idx === colIdx;
                  return (
                    <div
                      key={colIdx}
                      className={`p-2.5 rounded-lg text-center font-mono tabular-nums border ${
                        isDiagonal
                          ? "bg-[#b05730]/15 border-[#b05730]/35 text-[#efe9de] font-medium"
                          : "bg-[#161513] border-[#efe9de]/[0.08] text-[#8a847a]"
                      }`}
                    >
                      <span className="block text-xs">{val}</span>
                      <span className="text-[11px] opacity-80">
                        {((val / row.total) * 100).toFixed(0)}%
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 p-6 bg-[#1c1a18] border border-[#efe9de]/[0.08] rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-[#efe9de]/[0.08] pb-3">
            <div>
              <h2 className="text-[16px] font-medium text-[#efe9de]">Classification report</h2>
              <p className="text-xs text-[#aaa398] mt-0.5">
                Per-class precision, recall, F1-score, and sample support
              </p>
            </div>
            <span className="text-xs font-mono text-[#8a847a]">Calibrated</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#efe9de]/[0.08] text-xs font-mono text-[#8a847a]">
                  <th className="pb-2.5 font-normal">Class</th>
                  <th className="pb-2.5 font-normal text-right">Precision</th>
                  <th className="pb-2.5 font-normal text-right">Recall</th>
                  <th className="pb-2.5 font-normal text-right">F1-score</th>
                  <th className="pb-2.5 font-normal text-right">Support</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe9de]/[0.06]">
                {PER_CLASS_METRICS.map((row, i) => (
                  <tr key={i} className="hover:bg-[#262421]/50 transition-colors duration-150">
                    <td className="py-3 text-[#efe9de]">{row.classLabel}</td>
                    <td className="py-3 font-mono text-right text-[#aaa398] tabular-nums">
                      {row.precision}
                    </td>
                    <td className="py-3 font-mono text-right text-[#aaa398] tabular-nums">
                      {row.recall}
                    </td>
                    <td className="py-3 font-mono text-right text-[#efe9de] font-medium tabular-nums">
                      {row.f1}
                    </td>
                    <td className="py-3 font-mono text-right text-[#8a847a] tabular-nums">
                      {row.support}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* ENGINEERING TAKEAWAY */}
      <section className="p-5 bg-[#1c1a18] border border-[#efe9de]/[0.08] rounded-2xl space-y-2">
        <div className="flex items-center gap-2 text-[13px] font-medium text-[#efe9de]">
          <CheckCircle2 size={16} strokeWidth={1.5} className="text-[#b05730]" aria-hidden="true" />
          <span>Key finding</span>
        </div>
        <p className="text-[13px] text-[#aaa398] leading-relaxed">
          Visual-only inspection achieved 68% accuracy on borderline samples due to intact surface pigmentation during early internal turgor loss. Combining acoustic impulse features with surface imaging resolves most of these ambiguities.
        </p>
      </section>
    </motion.div>
  );
}
