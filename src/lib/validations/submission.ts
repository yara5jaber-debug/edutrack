import type { Assignment } from "@/types/assignment";

export function validateSubmissionFiles(
  files: File[],
  assignment: Assignment,
): string | null {
  if (files.length === 0) {
    return "Please select at least one file.";
  }

  if (files.length > assignment.maxFiles) {
    return `You can select up to ${assignment.maxFiles} files.`;
  }

  const allowedExtensions = assignment.acceptedFileTypes.map(
    (extension) => extension.toLowerCase().replace(/^\./, ""),
  );

  const maxBytes = assignment.maxFileSizeMb * 1024 * 1024;

  for (const file of files) {
    const extension = file.name.split(".").pop()?.toLowerCase();

    if (!extension || !allowedExtensions.includes(extension)) {
      return `${file.name}: this file extension is not accepted.`;
    }

    if (file.size === 0) {
      return `${file.name}: empty files are not accepted.`;
    }

    if (file.size > maxBytes) {
      return `${file.name}: maximum size is ${assignment.maxFileSizeMb} MB.`;
    }
  }

  return null;
}