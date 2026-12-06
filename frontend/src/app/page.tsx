"use client";

import React, { useState } from "react";
import SensorIntakePanel from "@/components/SensorIntakePanel";
import DiagnosticResultsView from "@/components/DiagnosticResultsView";
import { AlertCircle, Terminal } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const TRACE_LOGS = [
  "[INFO] Ingesting multipart/form-data payload",
  "[INFO] Audio stream parsed at 22.05 kHz (.wav)",
  "[DEBUG] Extracted 13 MFCC coefficients via Librosa",
  "[INFO] Surface image resampled to 224x224 RGB",
  "[DEBUG] MobileNetV2 spatial feature pooling complete",
  "[INFO] Probability vectors concatenated: shape (1, 6)",
  "[SUCCESS] Late-fusion inference complete",
];

export default function Home() {
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState<string | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [visibleLogs, setVisibleLogs] = useState<string[]>([]);
  const [results, setResults] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const prefersReducedMotion = useReducedMotion();

  const handleAudioChange = (file: File | null) => {
    setAudioFile(file);
    setAudioPreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleImageChange = (file: File | null) => {
    setImageFile(file);
    setImagePreviewUrl(file ? URL.createObjectURL(file) : null);
  };

  const runScan = async () => {
    if (!audioFile || !imageFile) return;

    setErrorMsg(null);
    setIsScanning(true);
    setVisibleLogs([]);
    setResults(null);

    let index = 0;
    const logInterval = setInterval(() => {
      if (index < TRACE_LOGS.length) {
        const nextLog = TRACE_LOGS[index];
        setVisibleLogs((prev) => [...prev, nextLog]);
        index++;
      }
    }, 320);

    try {
      const formData = new FormData();
      formData.append("audio", audioFile);
      formData.append("image", imageFile);

      const response = await fetch("http://127.0.0.1:8000/api/scan", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errDetail = await response.text();
        throw new Error(`Inference Error (${response.status}): ${errDetail || response.statusText}`);
      }

      const data = await response.json();
      clearInterval(logInterval);
      setVisibleLogs(TRACE_LOGS);
      setResults(data);
    } catch (err: any) {
      clearInterval(logInterval);
      setErrorMsg(err.message || "Failed to communicate with FastAPI backend.");
    } finally {
      setIsScanning(false);
    }
  };

  const resetScan = () => {
    setAudioFile(null);
    setImageFile(null);
    setAudioPreviewUrl(null);
    setImagePreviewUrl(null);
    setResults(null);
    setVisibleLogs([]);
    setErrorMsg(null);
  };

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
      {/* PAGE HEADER */}
      <div className="space-y-1">
        <h1 className="text-[28px] leading-[1.15] font-medium tracking-tight text-[#efe9de]">
          Produce quality scanner
        </h1>
        <p className="text-[14px] text-[#aaa398]">
          Combine acoustic tap resonance and surface imaging for late-fusion grading
        </p>
      </div>

      {/* ERROR BANNER */}
      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-[#1c1a18] border border-[#e5484d]/35 text-[#e5484d] text-xs font-mono flex items-center gap-2.5"
        >
          <AlertCircle size={16} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 2-COLUMN SPLIT WORKBENCH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: INTAKE PANEL */}
        <section className="lg:col-span-5 bg-[#1c1a18] border border-[#efe9de]/[0.08] rounded-2xl p-6">
          <SensorIntakePanel
            audioFile={audioFile}
            imageFile={imageFile}
            onAudioChange={handleAudioChange}
            onImageChange={handleImageChange}
            audioPreviewUrl={audioPreviewUrl}
            imagePreviewUrl={imagePreviewUrl}
            onExecute={runScan}
            isScanning={isScanning}
          />
        </section>

        {/* RIGHT: DIAGNOSTIC TRACE / RESULTS */}
        <section className="lg:col-span-7 bg-[#1c1a18] border border-[#efe9de]/[0.08] rounded-2xl p-6 min-h-[520px] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {isScanning && (
              <motion.div
                key="scanning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={transition}
                className="space-y-4 my-auto"
              >
                <div className="flex items-center justify-between border-b border-[#efe9de]/[0.08] pb-3">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#aaa398]">
                    <Terminal size={16} strokeWidth={1.5} className="text-[#b05730]" aria-hidden="true" />
                    <span>Execution trace</span>
                  </div>
                  <span className="text-xs font-mono text-[#b05730]">Running</span>
                </div>

                <pre className="bg-[#12110f] border border-[#efe9de]/[0.08] rounded-xl p-4 font-mono text-xs leading-relaxed text-[#aaa398] overflow-x-auto space-y-1 min-h-[200px]">
                  {visibleLogs.map((log, i) => (
                    <div
                      key={i}
                      className={
                        log.includes("[SUCCESS]")
                          ? "text-[#4cc38a]"
                          : log.includes("[DEBUG]")
                          ? "text-[#efe9de]"
                          : "text-[#aaa398]"
                      }
                    >
                      {log}
                    </div>
                  ))}
                </pre>
              </motion.div>
            )}

            {!isScanning && results && (
              <motion.div
                key="results"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={transition}
                className="w-full h-full"
              >
                <DiagnosticResultsView results={results} onReset={resetScan} />
              </motion.div>
            )}

            {!isScanning && !results && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={transition}
                className="my-auto space-y-5"
              >
                <div className="border-b border-[#efe9de]/[0.08] pb-3">
                  <span className="text-xs font-mono text-[#8a847a] block mb-1">
                    Execution telemetry
                  </span>
                  <h2 className="text-[18px] font-medium text-[#efe9de]">
                    Awaiting input files
                  </h2>
                  <p className="text-[13px] text-[#aaa398] mt-1">
                    Provide an acoustic tap .wav and a surface image to start inference
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-[#8a847a]">
                    <Terminal size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span>Pipeline standby</span>
                  </div>
                  <pre className="bg-[#12110f] border border-[#efe9de]/[0.08] rounded-xl p-4 font-mono text-xs leading-relaxed text-[#aaa398] overflow-x-auto space-y-1">
                    <div>[SYSTEM] TapEye inference engine v2.0.0</div>
                    <div>[SYSTEM] Acoustic branch: Librosa MFCC + FFT + SVM</div>
                    <div>[SYSTEM] Visual branch: MobileNetV2 (224x224 RGB)</div>
                    <div>[SYSTEM] Ready for multipart upload</div>
                  </pre>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </motion.div>
  );
}
