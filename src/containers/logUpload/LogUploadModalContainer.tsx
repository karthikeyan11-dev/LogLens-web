import {
  type ChangeEvent,
  type ReactElement,
  type SyntheticEvent,
  useCallback,
  useState,
} from 'react';

import { LogUploadModalView } from '@/components/logUpload/LogUploadModalView';
import { useUploadLogFileMutation } from '@/hooks/useLogMutations';
import { validateLogFileSelection } from '@/utils/logUploadValidation';

export type LogUploadModalContainerProps = {
  readonly onClose: () => void;
};

export function LogUploadModalContainer({ onClose }: LogUploadModalContainerProps): ReactElement {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const uploadMutation = useUploadLogFileMutation();

  const handleFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    setValidationError(file ? validateLogFileSelection(file) : null);
  }, []);

  const handleSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault();
      const error = validateLogFileSelection(selectedFile);
      if (error || !selectedFile) {
        setValidationError(error);
        return;
      }

      uploadMutation.mutate(selectedFile, {
        onSuccess: () => {
          onClose();
        },
      });
    },
    [onClose, selectedFile, uploadMutation],
  );

  return (
    <LogUploadModalView
      selectedFile={selectedFile}
      validationError={validationError}
      isSubmitting={uploadMutation.isPending}
      onFileChange={handleFileChange}
      onSubmit={handleSubmit}
      onClose={onClose}
    />
  );
}
