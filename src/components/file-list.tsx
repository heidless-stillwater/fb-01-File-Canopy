"use client";

import type { StoredFile } from "@/lib/types";
import { FileItem } from "./file-item";
import { Upload } from "lucide-react";

interface FileListProps {
  files: StoredFile[];
  onDelete: (file: StoredFile) => void;
  onDownload: (file: StoredFile) => void;
}

export function FileList({ files, onDelete, onDownload }: FileListProps) {
  if (files.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20 py-12 text-center">
        <div>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Upload className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold text-foreground">No files yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload your first file to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
      {files.map((file) => (
        <FileItem
          key={file.id}
          file={file}
          onDelete={onDelete}
          onDownload={onDownload}
        />
      ))}
    </div>
  );
}
