"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FileList } from "@/components/file-list";
import { FileCanopyLogo } from "@/components/file-canopy-logo";
import { PageSkeleton } from "@/components/page-skeleton";
import type { StoredFile } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { generateAiFileDescription } from "@/ai/flows/ai-file-description";
import { fileToDataUri } from "@/lib/utils";

export default function Home() {
  const [isClient, setIsClient] = useState(false);
  const [files, setFiles] = useState<StoredFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    // Cleanup object URLs on unmount
    return () => {
      files.forEach((file) => URL.revokeObjectURL(file.url));
    };
  }, [files]);

  const handleFileUpload = useCallback(async (selectedFiles: FileList) => {
    const newFileEntries: StoredFile[] = [];

    for (const file of Array.from(selectedFiles)) {
      const id = crypto.randomUUID();
      const url = URL.createObjectURL(file);
      const isImage = file.type.startsWith("image/");
      
      const newFile: StoredFile = {
        id,
        name: file.name,
        file,
        size: file.size,
        type: file.type,
        url,
        thumbnailUrl: isImage ? url : null,
        isRenaming: true,
      };
      newFileEntries.push(newFile);
    }
    
    setFiles(prev => [...prev, ...newFileEntries]);

    for (const fileEntry of newFileEntries) {
      try {
        const dataUri = await fileToDataUri(fileEntry.file);
        const { suggestedFileName } = await generateAiFileDescription({
          fileDataUri: dataUri,
          originalFileName: fileEntry.file.name,
        });

        setFiles(prev =>
          prev.map(f =>
            f.id === fileEntry.id
              ? { ...f, name: suggestedFileName, isRenaming: false }
              : f
          )
        );
      } catch (error) {
        console.error("AI file renaming failed:", error);
        setFiles(prev =>
          prev.map(f =>
            f.id === fileEntry.id ? { ...f, isRenaming: false } : f
          )
        );
        toast({
          variant: "destructive",
          title: "AI Rename Failed",
          description: `Could not suggest a name for ${fileEntry.file.name}.`,
        });
      }
    }
  }, [toast]);

  const handleDeleteFile = useCallback((id: string) => {
    setFiles((prevFiles) => {
      const fileToDelete = prevFiles.find((f) => f.id === id);
      if (fileToDelete) {
        URL.revokeObjectURL(fileToDelete.url);
      }
      return prevFiles.filter((f) => f.id !== id);
    });
    toast({
        title: "File Deleted",
        description: "The file has been successfully deleted.",
    })
  }, [toast]);

  const handleDownloadFile = useCallback((file: StoredFile) => {
    const link = document.createElement("a");
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  if (!isClient) {
    return <PageSkeleton />;
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <FileCanopyLogo />
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
          className="hidden"
          multiple
        />
        <Button onClick={handleUploadClick}>
          <Upload className="mr-2 h-4 w-4" />
          Upload Files
        </Button>
      </header>
      <main className="flex-1 p-4 md:p-6">
        <div className="mb-6">
            <h1 className="text-2xl font-semibold">My Files</h1>
        </div>
        <FileList
          files={files}
          onDelete={handleDeleteFile}
          onDownload={handleDownloadFile}
        />
      </main>
    </div>
  );
}
