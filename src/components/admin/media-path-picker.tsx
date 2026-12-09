"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "@/app/admin/admin.module.css";

export type SelectableMediaAsset = {
  filename: string;
  originalName: string;
  contentType: string;
};

export default function MediaPathPicker({
  value,
  assets,
  label,
  onChange,
  searchFromLibrary = true,
}: {
  value: string;
  assets: SelectableMediaAsset[];
  label: string;
  onChange: (value: string) => void;
  searchFromLibrary?: boolean;
}) {
  const [availableAssets, setAvailableAssets] = useState(assets);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const isImage = value && /\.(avif|gif|jpe?g|png|webp)$/i.test(value);

  useEffect(() => {
    if (!searchFromLibrary) {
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
          const message =
            typeof result === "object" &&
            result !== null &&
            "error" in result &&
            typeof result.error === "string"
              ? result.error
              : "Media search could not be loaded.";
          throw new Error(message);
        }
        if (
          typeof result !== "object" ||
          result === null ||
          !("assets" in result) ||
          !Array.isArray(result.assets) ||
          !("pageCount" in result) ||
          typeof result.pageCount !== "number"
        ) {
          throw new Error("The media search returned an invalid response.");
        }
        const found = result.assets.filter(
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
        setAvailableAssets(found);
        setPage(1);
        setPageCount(result.pageCount);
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
  }, [search, searchFromLibrary]);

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
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "More media could not be loaded.";
        throw new Error(message);
      }
      if (
        typeof result !== "object" ||
        result === null ||
        !("assets" in result) ||
        !Array.isArray(result.assets) ||
        !("pageCount" in result) ||
        typeof result.pageCount !== "number"
      ) {
        throw new Error("The media page returned an invalid response.");
      }
      const found = result.assets.filter(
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
      setAvailableAssets((current) => [...current, ...found]);
      setPage(nextPage);
      setPageCount(result.pageCount);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "More media could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.mediaPathPicker}>
      <input
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        placeholder="/images/example.webp"
        value={value}
      />
      {searchFromLibrary && (
        <input
          aria-label={`Search ${label.toLowerCase()} in media library`}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search media library"
          type="search"
          value={search}
        />
      )}
      {availableAssets.length > 0 && (
        <select
          aria-label={`Choose ${label.toLowerCase()} from media library`}
          onChange={(event) => {
            if (event.target.value) {
              onChange(`/media/${event.target.value}`);
            }
          }}
          value=""
        >
          <option value="">Choose from media library…</option>
          {availableAssets
            .filter((asset) => asset.contentType.startsWith("image/"))
            .map((asset) => (
              <option key={asset.filename} value={asset.filename}>
                {asset.originalName}
              </option>
            ))}
        </select>
      )}
      {searchFromLibrary && loading && <small role="status">Searching media…</small>}
      {loadError && <small className={styles.error} role="alert">{loadError}</small>}
      {searchFromLibrary && page < pageCount && (
        <button
          className={styles.secondaryButton}
          disabled={loading}
          onClick={() => void loadMore()}
          type="button"
        >
          {loading ? "Loading…" : "Load more media"}
        </button>
      )}
      {isImage && (
        <Image
          alt=""
          className={styles.mediaPathPreview}
          height={76}
          src={value}
          unoptimized
          width={112}
        />
      )}
    </div>
  );
}
