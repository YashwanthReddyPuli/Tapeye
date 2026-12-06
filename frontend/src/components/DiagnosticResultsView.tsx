"use client";

import React from "react";
import { CheckCircle2, AlertCircle, XCircle, RotateCcw } from "lucide-react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
  Tooltip,
} from "recharts";

interface BranchProbs {
  Good?: number;
  Borderline?: number;
  Bad?: number;
  good?: number;
  borderline?: number;
  bad?: number;
}

interface DiagnosticResultsViewProps {
  results: any;
  onReset: () => void;
}

const CustomRadarTooltip = ({ active, payload, label }: any) => {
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
                {entry.value}%
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

export default function DiagnosticResultsView({
  results,
  onReset,
}: DiagnosticResultsViewProps) {
  const getProb = (probs: BranchProbs, key: string) => {
    if (!probs) return 0;
    const lk = key.toLowerCase();
    const uk = key.charAt(0).toUpperCase() + key.slice(1);
    return probs[lk as keyof BranchProbs] ?? probs[uk as keyof BranchProbs] ?? 0;
  };

  const getTop = (probs: BranchProbs) => {
    let top = "Good";
    let max = -1;
    ["Good", "Borderline", "Bad"].forEach((cat) => {
      const v = getProb(probs, cat);
      if (v > max) {
        max = v;
        top = cat;
      }
    });
    return { label: top, confidence: max > 0 ? max : 0 };
  };

  const acousticTop = results.acoustic_branch?.label
    ? { label: results.acoustic_branch.label, confidence: results.acoustic_branch.confidence ?? 0.88 }
    : getTop(results.acoustic_probs || results.acoustic_branch?.probabilities);

  const visualTop = results.visual_branch?.label
    ? { label: results.visual_branch.label, confidence: results.visual_branch.confidence ?? 0.85 }
    : getTop(results.visual_probs || results.visual_branch?.probabilities);

  const verdict = results.final_verdict || results.verdict || "Good";
  const confidence = results.fusion_confidence || 0.85;

  const getVerdictStyle = (v: string) => {
    switch (v.toLowerCase()) {
      case "good":
        return {
          card: "bg-[#161513] border-[#4cc38a]/30",
          text: "text-[#4cc38a]",
          icon: <CheckCircle2 size={24} strokeWidth={1.5} className="text-[#4cc38a]" aria-hidden="true" />,
        };
      case "borderline":
        return {
          card: "bg-[#161513] border-[#e5a93c]/30",
          text: "text-[#e5a93c]",
          icon: <AlertCircle size={24} strokeWidth={1.5} className="text-[#e5a93c]" aria-hidden="true" />,
        };
      case "bad":
      case "reject":
      default:
        return {
          card: "bg-[#161513] border-[#e5484d]/30",
          text: "text-[#e5484d]",
          icon: <XCircle size={24} strokeWidth={1.5} className="text-[#e5484d]" aria-hidden="true" />,
        };
    }
  };

  const vStyle = getVerdictStyle(verdict);

  const categories = ["Good", "Borderline", "Bad"];
  const chartData = results.chart_data
    ? results.chart_data.map((item: any) => ({
        classLabel: item.subject || item.classLabel || item.name,
        Acoustic: item.Acoustic ?? item.acoustic ?? 0,
        Visual: item.Visual ?? item.visual ?? 0,
        Fused: item.Fused ?? item.fused ?? 0,
      }))
    : categories.map((cat) => {
        const fProb =
          verdict.toLowerCase() === cat.toLowerCase()
            ? confidence
            : (1 - confidence) / 2;
        return {
          classLabel: cat,
          Acoustic: Number((getProb(results.acoustic_probs, cat) * 100).toFixed(1)),
          Visual: Number((getProb(results.visual_probs, cat) * 100).toFixed(1)),
          Fused: Number((fProb * 100).toFixed(1)),
        };
      });

  return (
    <div className="space-y-4 flex flex-col h-full justify-between text-[#efe9de]">
      {/* FUSED VERDICT SUMMARY */}
      <div
        className={`p-5 rounded-xl border ${vStyle.card} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
      >
        <div className="flex items-center gap-3.5">
          {vStyle.icon}
          <div>
            <span className="text-xs text-[#aaa398] block">Fused quality verdict</span>
            <h3 className={`text-2xl font-medium tracking-tight capitalize mt-0.5 ${vStyle.text}`}>
              {verdict} quality
            </h3>
          </div>
        </div>

        <div className="sm:text-right sm:border-l sm:border-[#efe9de]/[0.08] sm:pl-6">
          <span className="text-xs text-[#aaa398] block">Fusion confidence</span>
          <span className="text-[28px] leading-none font-mono font-medium text-[#efe9de] tabular-nums mt-1 block">
            {(confidence * 100).toFixed(1)}%
          </span>
        </div>
      </div>

      {/* UNIMODAL BRANCHES */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#161513] border border-[#efe9de]/[0.08] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#efe9de]">Acoustic branch</span>
            <span className="font-mono text-[#8a847a]">SVM · MFCC</span>
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[18px] font-medium text-[#efe9de] capitalize">{acousticTop.label}</p>
              <p className="text-xs text-[#8a847a]">Internal resonance</p>
            </div>
            <span className="text-sm font-mono font-medium text-[#efe9de] tabular-nums">
              {(acousticTop.confidence * 100).toFixed(1)}%
            </span>
          </div>

          <div className="w-full bg-[#262421] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#aaa398] h-full rounded-full transition-[width] duration-300"
              style={{ width: `${acousticTop.confidence * 100}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#161513] border border-[#efe9de]/[0.08] space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#efe9de]">Visual branch</span>
            <span className="font-mono text-[#8a847a]">MobileNetV2</span>
          </div>

          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-[18px] font-medium text-[#efe9de] capitalize">{visualTop.label}</p>
              <p className="text-xs text-[#8a847a]">Surface integrity</p>
            </div>
            <span className="text-sm font-mono font-medium text-[#efe9de] tabular-nums">
              {(visualTop.confidence * 100).toFixed(1)}%
            </span>
          </div>

          <div className="w-full bg-[#262421] h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-[#8a847a] h-full rounded-full transition-[width] duration-300"
              style={{ width: `${visualTop.confidence * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* PROBABILITY RADAR CHART */}
      <div className="p-4 rounded-xl bg-[#161513] border border-[#efe9de]/[0.08] space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[#efe9de]">Class probability distribution</span>
          <span className="font-mono text-[#8a847a]">Good · Borderline · Bad</span>
        </div>

        <div className="w-full h-56">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="74%" data={chartData}>
              <PolarGrid stroke="rgba(239, 233, 222, 0.1)" />
              <PolarAngleAxis
                dataKey="classLabel"
                stroke="#aaa398"
                tick={{ fill: "#efe9de", fontSize: 12, fontWeight: 400 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                stroke="rgba(239, 233, 222, 0.08)"
                tick={false}
              />

              <Radar
                name="Acoustic"
                dataKey="Acoustic"
                stroke="#8a847a"
                strokeWidth={1.5}
                fill="#8a847a"
                fillOpacity={0.14}
              />
              <Radar
                name="Visual"
                dataKey="Visual"
                stroke="#efe9de"
                strokeWidth={1.5}
                fill="#efe9de"
                fillOpacity={0.12}
              />
              <Radar
                name="Fused"
                dataKey="Fused"
                stroke="#b05730"
                strokeWidth={2}
                fill="#b05730"
                fillOpacity={0.32}
              />

              <Tooltip content={<CustomRadarTooltip />} />
              <Legend
                wrapperStyle={{ paddingTop: "8px" }}
                formatter={(value) => (
                  <span className="text-xs text-[#aaa398]">{value}</span>
                )}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* RESET ACTION */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          onClick={onReset}
          className="h-9 px-4 rounded-lg bg-[#262421] border border-[#efe9de]/[0.08] hover:bg-[#2f2c28] text-[#efe9de] text-[13px] font-medium flex items-center gap-2 transition-colors duration-150 cursor-pointer"
        >
          <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
          <span>Scan another item</span>
        </button>
      </div>
    </div>
  );
}
