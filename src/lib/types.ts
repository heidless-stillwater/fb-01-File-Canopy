export type StoredFile = {
  id: string;
  file?: File;
  name: string;
  size: number;
  type: string;
  isRenaming: boolean;
  storagePath: string;
  downloadUrl: string;
  uploading?: boolean;
  deleting?: boolean;
};
