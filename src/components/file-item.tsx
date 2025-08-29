"use client";

import { useState, useEffect, type ComponentType } from "react";
import {
  File, FileArchive, FileAudio, FileCode, FileImage, FileText, FileVideo, Download, Trash2, MoreVertical, Loader2
} from "lucide-react";
import type { StoredFile } from "@/lib/types";
import { formatBytes } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FileItemProps {
  file: StoredFile;
  onDelete: (file: StoredFile) => void;
  onDownload: (file: StoredFile) => void;
}

const getFileIcon = (mimeType: string): ComponentType<{ className?: string }> => {
  if (mimeType.startsWith("image/")) return FileImage;
  if (mimeType.startsWith("video/")) return FileVideo;
  if (mimeType.startsWith("audio/")) return FileAudio;
  if (mimeType.startsWith("text/")) return FileText;
  if (
    mimeType.includes("javascript") ||
    mimeType.includes("html") ||
    mimeType.includes("css") ||
    mimeType.includes("json")
  )
    return FileCode;
  if (
    mimeType.startsWith("application/zip") ||
    mimeType.startsWith("application/x-rar-compressed") ||
    mimeType.startsWith("application/x-7z-compressed") ||
    mimeType.startsWith("application/x-tar")
  )
    return FileArchive;
  return File;
};

export function FileItem({ file, onDelete, onDownload }: FileItemProps) {
  const Icon = getFileIcon(file.type);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const isProcessing = file.uploading || file.isRenaming || file.deleting;

  useEffect(() => {
    if (file.type.startsWith("image/") && file.file) {
      const url = URL.createObjectURL(file.file);
      setThumbnailUrl(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    } else if (file.type.startsWith("image/") && file.downloadUrl) {
      setThumbnailUrl(file.downloadUrl);
    }
  }, [file]);


  return (
    <Card className="group relative flex flex-col overflow-hidden transition-shadow duration-300 ease-in-out hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative flex h-32 w-full items-center justify-center bg-muted/40">
          {isProcessing && !thumbnailUrl ? (
            <Skeleton className="h-full w-full" />
          ) : thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt={file.name}
              className="h-full w-full object-cover"
              data-ai-hint="file thumbnail"
            />
          ) : (
            <Icon className="h-12 w-12 text-muted-foreground" />
          )}
           {isProcessing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/60 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="mt-2 text-sm font-semibold">
                {file.uploading ? 'Uploading...' : file.isRenaming ? 'Renaming...' : 'Deleting...'}
              </span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        {isProcessing && !file.deleting ? (
          <div className="space-y-2">
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-2/5" />
          </div>
        ) : (
          <>
            <p className="truncate font-medium" title={file.name}>
              {file.name}
            </p>
            <p className="text-sm text-muted-foreground">
              {formatBytes(file.size)}
            </p>
          </>
        )}
      </CardContent>
      <CardFooter className="flex justify-end p-2 pt-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8" disabled={isProcessing}>
              <MoreVertical className="h-4 w-4" />
              <span className="sr-only">More options</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onDownload(file)}>
              <Download className="mr-2 h-4 w-4" />
              <span>Download</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              onClick={() => onDelete(file)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              <span>Delete</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  );
}
