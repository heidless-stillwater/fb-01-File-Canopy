export type StoredFile = {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  url: string;
  thumbnailUrl: string | null;
  isRenaming: boolean;
};
