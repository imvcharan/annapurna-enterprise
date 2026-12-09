import "server-only";
import { isAbsolute, resolve } from "node:path";

export function getMediaStorageDirectory() {
  const configuredDirectory = process.env.MEDIA_STORAGE_DIR?.trim();
  if (!configuredDirectory) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "MEDIA_STORAGE_DIR must point to a persistent absolute directory in production.",
      );
    }
    return resolve(process.cwd(), "public", "uploads");
  }
  if (!isAbsolute(configuredDirectory)) {
    throw new Error("MEDIA_STORAGE_DIR must be an absolute path.");
  }
  return resolve(configuredDirectory);
}
