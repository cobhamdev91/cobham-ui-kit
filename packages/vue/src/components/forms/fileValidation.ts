/**
 * Reason why a dropped or picked file was rejected.
 */
export interface FileRejection {
  file: File;
  reason: 'type' | 'size';
}

/**
 * Validate candidate files against an `accept` filter string and optional `maxSizeBytes`.
 *
 * @param incoming Incoming file list or array.
 * @param options Validation constraints.
 * @returns Partitioned accepted and rejected files.
 */
export function partitionFilesByRules(
  incoming: FileList | File[],
  options: { accept?: string; maxSizeBytes?: number } = {},
): { accepted: File[]; rejected: FileRejection[] } {
  const list = Array.from(incoming);
  const acceptTokens = options.accept
    ? options.accept
        .split(',')
        .map((token) => token.trim().toLowerCase())
        .filter(Boolean)
    : [];

  const accepted: File[] = [];
  const rejected: FileRejection[] = [];

  for (const file of list) {
    if (options.maxSizeBytes !== undefined && file.size > options.maxSizeBytes) {
      rejected.push({ file, reason: 'size' });
      continue;
    }

    if (acceptTokens.length > 0) {
      const lowerName = file.name.toLowerCase();
      const lowerMime = file.type.toLowerCase();
      const matches = acceptTokens.some((token) => {
        if (token.startsWith('.')) return lowerName.endsWith(token);
        if (token.endsWith('/*')) return lowerMime.startsWith(token.slice(0, -1));
        return lowerMime === token;
      });
      if (!matches) {
        rejected.push({ file, reason: 'type' });
        continue;
      }
    }

    accepted.push(file);
  }

  return { accepted, rejected };
}

/**
 * Format raw byte size into compact human-readable units.
 *
 * @param bytes File size in bytes.
 * @returns Formatted size string (`0 B`, `12 KB`, `2.4 MB`).
 */
export function formatByteSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 10 ? 0 : 1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

