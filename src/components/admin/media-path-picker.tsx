"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "@/app/admin/admin.module.css";

type SelectableMediaAsset = {
  filename: string;
  originalName: string;
  contentType: string;
};

function parseMediaPage(result: unknown) {
  if (
    typeof result !== "object" ||
    result === null ||
    !("assets" in result) ||
    !Array.isArray(result.assets) ||
    !("pageCount" in result) ||
    typeof result.pageCount !== "number"
  ) {
    throw new Error("The media library returned an invalid response.");
  }

  const assets = result.assets.filter(
    (asset): asset is SelectableMediaAsset =>
      typeof asset === "object" &&
      asset !== null &&
      "filename" in asset &&
      typeof asset.filename === "string" &&
      "originalName" in asset &&
      typeof asset.originalName === "string" &&
      "contentType" in asset &&
      typeof asset.contentType === "string",
  );
  return { assets, pageCount: result.pageCount };
}

function responseError(result: unknown, fallback: string) {
  return typeof result === "object" &&
    result !== null &&
    "error" in result &&
    typeof result.error === "string"
    ? result.error
    : fallback;
}

function parseUploadedMedia(result: unknown) {
  if (
    typeof result !== "object" ||
    result === null ||
    !("url" in result) ||
    typeof result.url !== "string" ||
    !result.url.startsWith("/media/") ||
    !("filename" in result) ||
    typeof result.filename !== "string" ||
    !("originalName" in result) ||
    typeof result.originalName !== "string" ||
    !("contentType" in result) ||
    typeof result.contentType !== "string"
  ) {
    throw new Error("The upload returned an invalid response.");
  }

  return {
    url: result.url,
    asset: {
      filename: result.filename,
      originalName: result.originalName,
      contentType: result.contentType,
    },
  };
}

export default function MediaPathPicker({
  value,
  label,
  onChange,
  onSelectionPendingChange,
  searchFromLibrary = true,
}: {
  value: string;
  label: string;
  onChange: (value: string) => void;
  onSelectionPendingChange?: (pending: boolean) => void;
  searchFromLibrary?: boolean;
}) {
  const [availableAssets, setAvailableAssets] = useState<SelectableMediaAsset[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [fileSelection, setFileSelection] = useState<{
    file: File;
    preview: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const hasImage = /\.(avif|gif|jpe?g|png|webp)$/i.test(value);

  useEffect(
    () => () => {
      if (fileSelection) {
        URL.revokeObjectURL(fileSelection.preview);
      }
    },
    [fileSelection],
  );

  useEffect(() => {
    if (!libraryOpen || !searchFromLibrary) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setLoadError("");
      try {
        const params = new URLSearchParams({ page: "1", search });
        const response = await fetch(`/api/admin/media?${params}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const result: unknown = await response.json();
        if (!response.ok) {
          throw new Error(responseError(result, "Media search could not be loaded."));
        }
        const parsed = parseMediaPage(result);
        setAvailableAssets(parsed.assets);
        setPage(1);
        setPageCount(parsed.pageCount);
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Media search could not be loaded.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [libraryOpen, search, searchFromLibrary]);

  function chooseFile(file: File | undefined) {
    setUploadError("");
    setUploadSuccess("");
    if (!file) {
      setFileSelection(null);
      onSelectionPendingChange?.(false);
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setFileSelection(null);
      onSelectionPendingChange?.(false);
      setUploadError("Choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size < 1 || file.size > 8 * 1024 * 1024) {
      setFileSelection(null);
      onSelectionPendingChange?.(false);
      setUploadError("Choose an image between 1 byte and 8 MB.");
      return;
    }
    setFileSelection({ file, preview: URL.createObjectURL(file) });
    onSelectionPendingChange?.(true);
  }

  async function uploadSelectedFile() {
    if (!fileSelection) {
      return;
    }

    setUploading(true);
    setUploadError("");
    setUploadSuccess("");
    try {
      const body = new FormData();
      body.append("file", fileSelection.file);
      const response = await fetch("/api/admin/media", {
        method: "POST",
        body,
        signal: AbortSignal.timeout(60_000),
      });
      let result: unknown;
      try {
        result = await response.json();
      } catch {
        throw new Error("The upload server returned an unreadable response.");
      }
      if (!response.ok) {
        throw new Error(responseError(result, "The image could not be uploaded."));
      }
      const uploaded = parseUploadedMedia(result);

      onChange(uploaded.url);
      setAvailableAssets((current) => [
        uploaded.asset,
        ...current.filter((asset) => asset.filename !== uploaded.asset.filename),
      ]);
      setFileSelection(null);
      onSelectionPendingChange?.(false);
      if (fileInput.current) {
        fileInput.current.value = "";
      }
      setUploadSuccess("Image uploaded and selected.");
    } catch (error) {
      setUploadError(
        error instanceof DOMException && error.name === "TimeoutError"
          ? "Upload timed out. Check the media library before retrying."
          : error instanceof Error
            ? error.message
            : "The image could not be uploaded.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function loadMore() {
    const nextPage = page + 1;
    setLoading(true);
    setLoadError("");
    try {
      const params = new URLSearchParams({
        page: String(nextPage),
        search,
      });
      const response = await fetch(`/api/admin/media?${params}`, {
        cache: "no-store",
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        throw new Error(responseError(result, "More media could not be loaded."));
      }
      const parsed = parseMediaPage(result);
      setAvailableAssets((current) => [...current, ...parsed.assets]);
      setPage(nextPage);
      setPageCount(parsed.pageCount);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "More media could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }

  const selectedFile = fileSelection?.file ?? null;
  const previewSrc = fileSelection?.preview ?? (hasImage ? value : null);

  return (
    <div className={styles.mediaPathPicker}>
      <div className={styles.mediaPathPreviewRow}>
        {previewSrc ? (
          <Image
            alt=""
            className={styles.mediaPathPreview}
            height={76}
            src={previewSrc}
            unoptimized
            width={112}
          />
        ) : (
          <div className={styles.mediaPathPlaceholder} aria-hidden="true">
            No preview
          </div>
        )}
        <div className={styles.mediaPathDetails}>
          <small>
            {value
              ? `Selected: ${value}`
              : selectedFile
                ? "New image not uploaded yet"
                : "No image selected"}
          </small>
          {selectedFile && (
            <small className={styles.helperText}>
              {selectedFile.name} is a local preview. Upload it to save it to the
              media library and select it for this story.
            </small>
          )}
        </div>
      </div>
      <div className={styles.mediaUploadField}>
        <span>Choose an image to upload</span>
        <input
          accept="image/jpeg,image/png,image/webp"
          aria-label={`Upload ${label}`}
          onChange={(event) => chooseFile(event.target.files?.[0])}
          disabled={uploading}
          ref={fileInput}
          type="file"
        />
      </div>
      {selectedFile && (
        <button
          className={styles.secondaryButton}
          disabled={uploading}
          onClick={() => void uploadSelectedFile()}
          type="button"
        >
          {uploading ? "Uploading…" : "Upload selected image"}
        </button>
      )}
      {value && (
        <button
          className={styles.textButton}
          disabled={uploading}
          onClick={() => {
            onChange("");
            setFileSelection(null);
            if (fileInput.current) {
              fileInput.current.value = "";
            }
            onSelectionPendingChange?.(false);
            setUploadError("");
            setUploadSuccess("");
          }}
          type="button"
        >
          Remove selected image
        </button>
      )}
      {uploading && <small role="status">Uploading image…</small>}
      {uploadError && (
        <small className={styles.error} role="alert">
          {uploadError}
        </small>
      )}
      {uploadSuccess && (
        <small className={styles.success} role="status">
          {uploadSuccess}
        </small>
      )}
      {searchFromLibrary && (
        <div className={styles.mediaLibraryPicker}>
          <button
            aria-expanded={libraryOpen}
            className={styles.textButton}
            disabled={uploading}
            onClick={() => setLibraryOpen((open) => !open)}
            type="button"
          >
            {libraryOpen ? "Close media library" : "Choose from media library"}
          </button>
          {libraryOpen && (
            <>
              <input
                aria-label={`Search ${label.toLowerCase()} in media library`}
                disabled={uploading}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search media library"
                type="search"
                value={search}
              />
              {availableAssets.length > 0 && (
                <select
                  aria-label={`Choose ${label.toLowerCase()} from media library`}
                  disabled={uploading}
                  onChange={(event) => {
                    if (event.target.value) {
                      onChange(`/media/${event.target.value}`);
                      setFileSelection(null);
                      if (fileInput.current) {
                        fileInput.current.value = "";
                      }
                      onSelectionPendingChange?.(false);
                      setUploadError("");
                      setUploadSuccess("");
                    }
                  }}
                  value=""
                >
                  <option value="">Choose an image…</option>
                  {availableAssets
                    .filter((asset) => asset.contentType.startsWith("image/"))
                    .map((asset) => (
                      <option key={asset.filename} value={asset.filename}>
                        {asset.originalName}
                      </option>
                    ))}
                </select>
              )}
              {loading && <small role="status">Searching media…</small>}
              {loadError && (
                <small className={styles.error} role="alert">
                  {loadError}
                </small>
              )}
              {page < pageCount && (
                <button
                  className={styles.secondaryButton}
                  disabled={loading}
                  onClick={() => void loadMore()}
                  type="button"
                >
                  {loading ? "Loading…" : "Load more media"}
                </button>
              )}
              {!loading && !loadError && availableAssets.length === 0 && (
                <small>No matching images in the media library.</small>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
