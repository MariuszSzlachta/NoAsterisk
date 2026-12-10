export type DropzoneStatus = 'idle' | 'dragover' | 'error';

export interface DropzoneProps {
  readonly accept?: string;
  readonly maxSizeMb?: number;
  readonly onFileSelect: (file: File) => void;
  readonly error?: string;
  readonly className?: string;
}
