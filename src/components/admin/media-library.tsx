"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "@/app/admin/admin.module.css";

export type MediaAssetItem = {
  id: string;
  filename: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function MediaLibrary({
  initialAssets,
}: {
  initialAssets: MediaAssetItem[];
}) {
  const [assets, setAssets] = useState(initialAssets);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function uploadMedia(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a JPG, PNG, or WebP image to upload.");
      return;
    }

    setPending(true);
    setError("");
    setSuccess("");

    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body,
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "The image could not be uploaded.";
        setError(message);
        return;
      }

      if (
        typeof result !== "object" ||
        result === null ||
        !("id" in result) ||
        !("filename" in result) ||
        !("originalName" in result) ||
        !("contentType" in result) ||
        !("sizeBytes" in result) ||
        !("createdAt" in result)
      ) {
        setError("The server returned an invalid upload response.");
        return;
      }

      const uploaded: MediaAssetItem = {
        id: String(result.id),
        filename: String(result.filename),
        originalName: String(result.originalName),
        contentType: String(result.contentType),
        sizeBytes: Number(result.sizeBytes),
        createdAt: String(result.createdAt),
      };
      setAssets((current) => [uploaded, ...current]);
      setSuccess(`${uploaded.originalName} was added to the media library.`);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "The upload request failed. Check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  async function copyMediaPath(filename: string) {
    const path = `/media/${filename}`;
    try {
      await navigator.clipboard.writeText(path);
      setError("");
      setSuccess(`Copied ${path}`);
    } catch {
      setError("Clipboard access is unavailable. Copy the path shown manually.");
      setSuccess(path);
    }
  }

  return (
    <div className={styles.mediaLibrary}>
      <form className={styles.mediaUpload} onSubmit={uploadMedia}>
        <div>
          <strong>Upload a public image</strong>
          <p>JPG, PNG or WebP · up to 8 MB · images are stored on Hostinger.</p>
        </div>
        <div className={styles.uploadControls}>
          <input
            accept="image/jpeg,image/png,image/webp"
            aria-label="Choose an image"
            ref={inputRef}
            required
            type="file"
          />
          <button disabled={pending} type="submit">
            {pending ? "Uploading..." : "Upload image"}
          </button>
        </div>
      </form>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className={styles.success} role="status">
          {success}
        </p>
      )}
      {assets.length === 0 ? (
        <div className={styles.mediaEmptyState}>
          <span aria-hidden="true">▧</span>
          <div>
            <strong>Your media library is empty</strong>
            <p>
              Upload a JPG, PNG, or WebP above. Once uploaded, copy its public
              path into a page image field.
            </p>
          </div>
        </div>
      ) : (
        <ul className={styles.mediaGrid}>
          {assets.map((asset) => (
            <li className={styles.mediaCard} key={asset.id}>
              <Image
                alt=""
                className={styles.mediaPreview}
                height={100}
                src={`/media/${asset.filename}`}
                unoptimized
                width={140}
              />
              <div className={styles.mediaDetails}>
                <strong title={asset.originalName}>{asset.originalName}</strong>
                <span>
                  {asset.contentType} · {formatBytes(asset.sizeBytes)}
                </span>
                <button
                  className={styles.textButton}
                  onClick={() => void copyMediaPath(asset.filename)}
                  type="button"
                >
                  Copy image path
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
