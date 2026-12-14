import { fireEvent, render, screen } from '@testing-library/react';

import { LOG_UPLOAD_COPY } from '@/constants/logs';
import { LogUploadModalContainer } from '@/containers/logUpload/LogUploadModalContainer';

const mockUseUploadLogFileMutation = jest.fn();

jest.mock('@/hooks/useLogMutations', () => ({
  get useUploadLogFileMutation() {
    return mockUseUploadLogFileMutation;
  },
}));

describe('LogUploadModalContainer', () => {
  const mutate = jest.fn();
  const onClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseUploadLogFileMutation.mockReturnValue({
      mutate,
      isPending: false,
    });
  });

  it('validates file extension, handles empty selection, and closes on success', () => {
    const { container } = render(<LogUploadModalContainer onClose={onClose} />);

    fireEvent.click(screen.getByText(LOG_UPLOAD_COPY.submitLabel));
    expect(screen.getByRole('alert').textContent).toBe(LOG_UPLOAD_COPY.errors.missingFile);
    expect(mutate).not.toHaveBeenCalled();

    const input = container.querySelector('input[type="file"]');
    expect(input).toBeTruthy();
    if (!input) {
      throw new Error('File input missing');
    }

    fireEvent.change(input, { target: { files: [] } });
    expect(screen.queryByRole('alert')).toBeNull();

    const badFile = new File(['abc'], 'bad.exe', { type: 'application/octet-stream' });
    fireEvent.change(input, { target: { files: [badFile] } });
    expect(screen.getByRole('alert').textContent).toBe(LOG_UPLOAD_COPY.errors.unsupportedExtension);

    const goodFile = new File(['2026-12-13T10:00:00Z INFO ok'], 'app.log', { type: 'text/plain' });
    fireEvent.change(input, { target: { files: [goodFile] } });
    expect(screen.queryByRole('alert')).toBeNull();

    mutate.mockImplementation((_file: File, options?: { onSuccess?: () => void }) => {
      options?.onSuccess?.();
    });
    fireEvent.click(screen.getByText(LOG_UPLOAD_COPY.submitLabel));
    expect(mutate).toHaveBeenCalledWith(goodFile, expect.any(Object));
    expect(onClose).toHaveBeenCalled();
  });
});
