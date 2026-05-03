"use client";

import * as React from "react";
import {
  UploadCloud,
  FileAudio,
  FileVideo,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { fileLimits } from "@/lib/config/app.config";
import { getSignedUploadUrl, checkUploadQuota } from "@/lib/actions/upload";
import { updateProject } from "@/lib/actions/projects";
import { createClient } from "@/utils/supabase/client";
import { track } from "@/lib/analytics/tracker";

interface UploadZoneProps {
  projectId: string;
  onUploadComplete?: (storagePath: string) => void;
}

type UploadState =
  | "idle"
  | "validating"
  | "uploading"
  | "success"
  | "error";

export function UploadZone({ projectId, onUploadComplete }: UploadZoneProps) {
  const [isDragging, setIsDragging] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [uploadState, setUploadState] = React.useState<UploadState>("idle");
  const [progress, setProgress] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const acceptedTypesString = fileLimits.acceptedExtensions.join(", ");
  const maxMB = fileLimits.freeMaxMB;

  function validateFile(f: File): string | null {
    const ext = "." + f.name.split(".").pop()?.toLowerCase();
    const validExt = fileLimits.acceptedExtensions.includes(ext as typeof fileLimits.acceptedExtensions[number]);
    const validMime = fileLimits.acceptedTypes.some((t) => f.type.startsWith(t.split("/")[0]));

    if (!validExt && !validMime) {
      return `Unsupported file type. Accepted: ${acceptedTypesString}`;
    }

    const sizeMB = f.size / (1024 * 1024);
    if (sizeMB > maxMB) {
      return `File too large. Maximum size is ${maxMB}MB. Your file is ${sizeMB.toFixed(0)}MB.`;
    }

    return null;
  }

  function handleFileSelect(f: File) {
    setError(null);
    const validationError = validateFile(f);
    if (validationError) {
      setError(validationError);
      return;
    }
    setFile(f);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFileSelect(dropped);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (selected) handleFileSelect(selected);
    // Reset input so same file can be re-selected
    e.target.value = "";
  }

  async function handleUpload() {
    if (!file) return;

    setUploadState("validating");
    setError(null);
    setProgress(0);

    try {
      // MED-4 FIX: Check quota BEFORE uploading — block if minutes exhausted
      const { allowed, reason } = await checkUploadQuota(file.size, "free");
      if (!allowed) {
        setError(reason ?? "Upload quota exceeded. Please upgrade your plan.");
        setUploadState("error");
        return;
      }

      // Get signed upload URL
      const { signedUrl, storagePath, error: urlError } = await getSignedUploadUrl(
        projectId,
        file.name,
        file.type
      );

      if (urlError || !signedUrl || !storagePath) {
        throw new Error(urlError ?? "Failed to get upload URL");
      }

      // Update project status to uploading
      await updateProject(projectId, {
        status: "uploading",
        source_file_name: file.name,
        source_file_size: file.size,
      });

      setUploadState("uploading");

      // Upload directly to Supabase Storage using XHR for progress tracking
      await uploadWithProgress(signedUrl, file, (pct) => setProgress(pct));

      // Update project with storage path
      await updateProject(projectId, {
        source_file_url: storagePath,
      });

      track("upload_completed", {
        projectId,
        fileSizeMB: Math.round(file.size / (1024 * 1024)),
        fileType: file.type,
      });

      setUploadState("success");
      setProgress(100);
      onUploadComplete?.(storagePath);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setError(msg);
      setUploadState("error");

      // Reset project status on failure
      await updateProject(projectId, {
        status: "draft",
        error_message: msg,
      }).catch(() => { });
    }
  }

  function reset() {
    setFile(null);
    setUploadState("idle");
    setProgress(0);
    setError(null);
  }

  const isUploading = uploadState === "uploading" || uploadState === "validating";

  return (
    <div className="w-full">
      {/* Drop zone */}
      <div
        className={cn(
          "relative rounded-xl border-2 border-dashed transition-all duration-200",
          isDragging
            ? "border-primary bg-primary/5 scale-[1.01]"
            : uploadState === "success"
              ? "border-green-500/50 bg-green-500/5"
              : uploadState === "error"
                ? "border-destructive/50 bg-destructive/5"
                : "border-border hover:border-primary/50 hover:bg-muted/30",
          isUploading && "pointer-events-none"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="p-6 sm:p-10 flex flex-col items-center text-center">
          {/* Icon */}
          <div
            className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center mb-4",
              uploadState === "success"
                ? "bg-green-500/10"
                : uploadState === "error"
                  ? "bg-destructive/10"
                  : "bg-primary/10"
            )}
          >
            {uploadState === "success" ? (
              <CheckCircle2 className="w-7 h-7 text-green-500" />
            ) : uploadState === "error" ? (
              <AlertCircle className="w-7 h-7 text-destructive" />
            ) : file ? (
              file.type.startsWith("video") ? (
                <FileVideo className="w-7 h-7 text-primary" />
              ) : (
                <FileAudio className="w-7 h-7 text-primary" />
              )
            ) : (
              <UploadCloud className="w-7 h-7 text-primary" />
            )}
          </div>

          {/* Content */}
          {uploadState === "success" ? (
            <>
              <p className="font-semibold text-green-600 dark:text-green-400 mb-1">
                Upload complete!
              </p>
              <p className="text-sm text-muted-foreground">
                Transcription is starting automatically...
              </p>
            </>
          ) : uploadState === "uploading" || uploadState === "validating" ? (
            <>
              <p className="font-semibold mb-1">
                {uploadState === "validating" ? "Preparing upload..." : "Uploading..."}
              </p>
              <p className="text-sm text-muted-foreground mb-4">
                {file?.name} — {(file!.size / (1024 * 1024)).toFixed(1)} MB
              </p>
              {/* Progress bar */}
              <div className="w-full max-w-xs h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">{progress}%</p>
            </>
          ) : file ? (
            <>
              <p className="font-semibold mb-1 truncate max-w-[200px] sm:max-w-xs">
                {file.name}
              </p>
              <p className="text-sm text-muted-foreground mb-5">
                {(file.size / (1024 * 1024)).toFixed(1)} MB
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
                <button
                  onClick={handleUpload}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                  <UploadCloud className="w-4 h-4" />
                  Upload & Transcribe
                </button>
                <button
                  onClick={reset}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-border text-sm hover:bg-muted transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="font-semibold mb-1">Drop your file here</p>
              <p className="text-sm text-muted-foreground mb-1">
                or click to browse
              </p>
              <p className="text-xs text-muted-foreground mb-5">
                {acceptedTypesString} · Max {maxMB}MB
              </p>
              <button
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                <ArrowUpRight className="w-4 h-4" />
                Select File
              </button>
            </>
          )}
        </div>

        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept={fileLimits.acceptedTypes.join(",")}
          onChange={handleInputChange}
          disabled={isUploading}
        />
      </div>

      {/* Error message */}
      {error && (
        <div className="mt-3 flex items-start gap-2 text-sm text-destructive bg-destructive/10 px-3 py-2.5 rounded-lg">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Retry button on error */}
      {uploadState === "error" && (
        <button
          onClick={reset}
          className="mt-3 w-full text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
        >
          Try again with a different file
        </button>
      )}
    </div>
  );
}

// ─── XHR Upload with Progress ─────────────────────────────────────────────────

function uploadWithProgress(
  signedUrl: string,
  file: File,
  onProgress: (pct: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        onProgress(pct);
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Network error during upload"));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("Upload cancelled"));
    });

    xhr.open("PUT", signedUrl);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.send(file);
  });
}
