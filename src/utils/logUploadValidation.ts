import {
  LOG_UPLOAD_ALLOWED_EXTENSIONS,
  LOG_UPLOAD_COPY,
  LOG_UPLOAD_MAX_SIZE_MB,
} from '@/constants/logs';

const BYTES_PER_MB = 1024 * 1024;

export const validateLogFileSelection = (file: File | null): string | null => {
  if (!file) {
    return LOG_UPLOAD_COPY.errors.missingFile;
  }

  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = LOG_UPLOAD_ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!hasAllowedExtension) {
    return LOG_UPLOAD_COPY.errors.unsupportedExtension;
  }

  if (file.size === 0) {
    return LOG_UPLOAD_COPY.errors.emptyFile;
  }

  if (file.size > LOG_UPLOAD_MAX_SIZE_MB * BYTES_PER_MB) {
    return LOG_UPLOAD_COPY.errors.fileTooLarge;
  }

  return null;
};
