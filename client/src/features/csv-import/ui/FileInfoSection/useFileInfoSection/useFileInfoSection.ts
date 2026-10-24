import { detectBankFromHeaders } from '#features/csv-import/model/column-mapping/bank-profiles/detect-bank-from-headers';
import { useImportWizardStore } from '#features/csv-import/store/useImportWizardStore';

import { formatFileSize } from '#features/csv-import/ui/FileInfoSection/format-file-size';
import { formatSeparator } from '#features/csv-import/ui/FileInfoSection/format-separator';

interface FileInfoSectionResult {
  readonly fileName: string;
  readonly fileSize: string;
  readonly rowCount: number;
  readonly encoding: string;
  readonly separator: string;
  readonly detectedBank: string | undefined;
  readonly handleReset: () => void;
}

export const useFileInfoSection = (): FileInfoSectionResult => {
  const file = useImportWizardStore((s) => s.file);
  const parsedData = useImportWizardStore((s) => s.parsedData);
  const reset = useImportWizardStore((s) => s.reset);

  const detectedBank = parsedData
    ? detectBankFromHeaders(parsedData.headers)
    : undefined;

  const handleReset = (): void => {
    reset();
  };

  return {
    fileName: file?.name ?? '',
    fileSize: file ? formatFileSize(file.size) : '',
    rowCount: parsedData?.rowCount ?? 0,
    encoding: parsedData?.encoding ?? '',
    separator: parsedData?.separator
      ? formatSeparator(parsedData.separator)
      : '',
    detectedBank,
    handleReset,
  };
};
