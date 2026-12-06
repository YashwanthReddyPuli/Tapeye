"use client";

import React, { useRef, useState } from "react";
import { UploadCloud, FileAudio, Image as ImageIcon, X } from "lucide-react";

interface SensorIntakePanelProps {
  audioFile: File | null;
  imageFile: File | null;
  onAudioChange: (file: File | null) => void;
  onImageChange: (file: File | null) => void;
  audioPreviewUrl: string | null;
  imagePreviewUrl: string | null;
  onExecute: () => void;
  isScanning: boolean;
}

export default function SensorIntakePanel({
  audioFile,
  imageFile,
  onAudioChange,
  onImageChange,
  audioPreviewUrl,
  imagePreviewUrl,
  onExecute,
  isScanning,
}: SensorIntakePanelProps) {
  const audioInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [isDraggingAudio, setIsDraggingAudio] = useState(false);
  const [isDraggingImage, setIsDraggingImage] = useState(false);

  const handleAudioDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingAudio(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.includes("audio") || file.name.toLowerCase().endsWith(".wav"))) {
      onAudioChange(file);
    }
  };

  const handleImageDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingImage(false);
    const file = e.dataTransfer.files?.[0];
    if (
      file &&
      (file.type.includes("image") ||
        file.name.toLowerCase().endsWith(".jpg") ||
        file.name.toLowerCase().endsWith(".jpeg") ||
        file.name.toLowerCase().endsWith(".png"))
    ) {
      onImageChange(file);
    }
  };

  const canExecute = Boolean(audioFile && imageFile && !isScanning);

  return (
    <div className="flex flex-col gap-6 h-full text-[#efe9de]">
      <div>
        <h2 className="text-[18px] font-medium tracking-tight text-[#efe9de]">
          Source files
        </h2>
        <p className="text-[13px] text-[#aaa398] mt-1">
          Pair a tap-impact audio recording with a surface photograph
        </p>
      </div>

      {/* AUDIO INTAKE */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-medium text-[#efe9de] flex items-center gap-2">
            <FileAudio size={16} strokeWidth={1.5} className="text-[#8a847a]" aria-hidden="true" />
            <span>Impact audio</span>
          </span>
          <span className="text-xs font-mono text-[#8a847a] tabular-nums">
            {audioFile ? "Selected · .wav" : "Acoustic · 22.05 kHz"}
          </span>
        </div>

        <input
          type="file"
          ref={audioInputRef}
          accept="audio/wav,audio/*"
          className="hidden"
          aria-label="Upload acoustic tap audio file"
          onChange={(e) => e.target.files?.[0] && onAudioChange(e.target.files[0])}
        />

        {audioFile ? (
          <div className="bg-[#161513] rounded-xl border border-[#efe9de]/[0.08] p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[14px] font-medium text-[#efe9de] truncate">{audioFile.name}</p>
                <p className="text-xs font-mono text-[#8a847a] tabular-nums mt-0.5">
                  {(audioFile.size / 1024).toFixed(1)} KB · WAV
                </p>
              </div>
              <button
                type="button"
                onClick={() => onAudioChange(null)}
                aria-label="Remove audio file"
                className="h-8 w-8 flex items-center justify-center rounded-lg text-[#8a847a] hover:bg-[#262421] hover:text-[#efe9de] transition-colors duration-150 shrink-0"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {audioPreviewUrl && (
              <audio controls className="w-full h-8 text-xs accent-[#b05730]">
                <source src={audioPreviewUrl} type={audioFile.type || "audio/wav"} />
              </audio>
            )}
          </div>
        ) : (
          <button
            type="button"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingAudio(true);
            }}
            onDragLeave={() => setIsDraggingAudio(false)}
            onDrop={handleAudioDrop}
            onClick={() => audioInputRef.current?.click()}
            className={`w-full rounded-xl border border-dashed p-8 transition-colors duration-150 flex flex-col items-center justify-center text-center cursor-pointer ${
              isDraggingAudio
                ? "border-[#b05730] bg-[#262421]"
                : "border-[#efe9de]/[0.14] bg-[#161513] hover:bg-[#262421]/60 hover:border-[#efe9de]/[0.24]"
            }`}
          >
            <UploadCloud size={20} strokeWidth={1.5} className="text-[#8a847a] mb-2" aria-hidden="true" />
            <span className="text-[14px] font-medium text-[#efe9de]">Choose audio tap file</span>
            <span className="text-xs text-[#8a847a] mt-1">Drag and drop or browse (.wav)</span>
          </button>
        )}
      </div>

      {/* VISUAL INTAKE */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[13px]">
          <span className="font-medium text-[#efe9de] flex items-center gap-2">
            <ImageIcon size={16} strokeWidth={1.5} className="text-[#8a847a]" aria-hidden="true" />
            <span>Surface photo</span>
          </span>
          <span className="text-xs font-mono text-[#8a847a] tabular-nums">
            {imageFile ? "Selected · RGB" : "Visual · 224 px"}
          </span>
        </div>

        <input
          type="file"
          ref={imageInputRef}
          accept="image/jpeg,image/png,image/*"
          className="hidden"
          aria-label="Upload produce surface image"
          onChange={(e) => e.target.files?.[0] && onImageChange(e.target.files[0])}
        />

        {imageFile ? (
          <div className="bg-[#161513] rounded-xl border border-[#efe9de]/[0.08] p-3">
            <div className="relative rounded-lg overflow-hidden border border-[#efe9de]/[0.08] h-40 bg-[#12110f] flex items-center justify-center">
              {imagePreviewUrl ? (
                <img
                  src={imagePreviewUrl}
                  alt={`Uploaded produce preview: ${imageFile.name}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon size={24} strokeWidth={1.5} className="text-[#8a847a]" aria-hidden="true" />
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent flex items-end justify-between gap-2 p-3">
                <span className="text-xs font-mono text-[#efe9de] truncate">{imageFile.name}</span>
                <span className="text-xs font-mono text-[#aaa398] tabular-nums shrink-0">
                  {(imageFile.size / 1024).toFixed(1)} KB
                </span>
              </div>
              <button
                type="button"
                onClick={() => onImageChange(null)}
                aria-label="Remove image file"
                className="absolute top-2 right-2 h-7 w-7 flex items-center justify-center rounded-md bg-[#12110f]/85 text-[#efe9de] hover:bg-[#12110f] border border-[#efe9de]/[0.12] transition-colors duration-150"
              >
                <X size={14} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingImage(true);
            }}
            onDragLeave={() => setIsDraggingImage(false)}
            onDrop={handleImageDrop}
            onClick={() => imageInputRef.current?.click()}
            className={`w-full rounded-xl border border-dashed p-8 transition-colors duration-150 flex flex-col items-center justify-center text-center cursor-pointer ${
              isDraggingImage
                ? "border-[#b05730] bg-[#262421]"
                : "border-[#efe9de]/[0.14] bg-[#161513] hover:bg-[#262421]/60 hover:border-[#efe9de]/[0.24]"
            }`}
          >
            <UploadCloud size={20} strokeWidth={1.5} className="text-[#8a847a] mb-2" aria-hidden="true" />
            <span className="text-[14px] font-medium text-[#efe9de]">Choose surface photo</span>
            <span className="text-xs text-[#8a847a] mt-1">Drag and drop or browse (.jpg, .png)</span>
          </button>
        )}
      </div>

      {/* PRIMARY ACTION */}
      <div className="mt-auto pt-2">
        <button
          type="button"
          onClick={onExecute}
          disabled={!canExecute}
          className={`w-full h-11 rounded-[10px] text-[14px] font-medium transition-colors duration-150 flex items-center justify-center ${
            canExecute
              ? "bg-[#b05730] hover:bg-[#c16238] active:scale-[0.98] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] cursor-pointer"
              : "bg-[#262421] text-[#8a847a] border border-[#efe9de]/[0.08] cursor-not-allowed"
          }`}
        >
          {isScanning ? "Running scan…" : "Run scan"}
        </button>
      </div>
    </div>
  );
}
