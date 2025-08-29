"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Upload, Loader2 } from "lucide-react";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  listAll,
  getMetadata,
  copyObject,
} from "firebase/storage";

import { Button } from "@/components/ui/button";
import { FileList } from "@/components/file-list";
import { FileCanopyLogo } from "@/components/file-canopy-logo";
import { PageSkeleton } from "@/components/page-skeleton";
import type { StoredFile } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { generateAiFileDescription } from "@/ai/flows/ai-file-description";
import { fileToDataUri, formatBytes } from "@/lib/utils";
import { storage } from "@/lib/firebase";

export default function Home() {
  const [isClient, setIsClient] = useState(false);
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const fetchFiles = useCallback(async () => {
    setIsLoading(true);
    try {
      const storageRef = ref(storage, "files/");
      const result = await listAll(storageRef);
      const filesList = await Promise.all(
        result.items.map(async (itemRef) => {
          const metadata = await getMetadata(itemRef);
          const downloadUrl = await getDownloadURL(itemRef);
          return {
            id: itemRef.fullPath,
            name: metadata.name,
            size: metadata.size,
            type: metadata.contentType || "application/octet-stream",
            storagePath: itemRef.fullPath,
            downloadUrl,
            isRenaming: false,
          };
        })
      );
      setFiles(filesList);
    } catch (error) {
      console.error("Error fetching files:", error);
      toast({
        variant: "destructive",
        title: "Failed to load files",
        description: "Could not fetch the list of files from storage.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    setIsClient(true);
    fetchFiles();
  }, [fetchFiles]);

  const handleFileUpload = useCallback(
    async (selectedFiles: FileList) => {
      const newFileEntries: StoredFile[] = [];

      for (const file of Array.from(selectedFiles)) {
        const id = crypto.randomUUID();
        const tempStoragePath = `files/temp_${id}_${file.name}`;
        
        const newFile: StoredFile = {
          id,
          name: file.name,
          file,
          size: file.size,
          type: file.type,
          storagePath: tempStoragePath,
          downloadUrl: "",
          isRenaming: true,
          uploading: true,
        };
        newFileEntries.push(newFile);
      }
      
      setFiles(prev => [...newFileEntries, ...prev]);

      for (const fileEntry of newFileEntries) {
        try {
          const storageRef = ref(storage, fileEntry.storagePath);
          await uploadBytes(storageRef, fileEntry.file!);

          setFiles(prev =>
            prev.map(f =>
              f.id === fileEntry.id ? { ...f, uploading: false } : f
            )
          );
          
          const dataUri = await fileToDataUri(fileEntry.file!);
          const { suggestedFileName } = await generateAiFileDescription({
            fileDataUri: dataUri,
            originalFileName: fileEntry.file!.name,
          });

          const newStoragePath = `files/${suggestedFileName}`;
          const newStorageRef = ref(storage, newStoragePath);
          
          // To "rename", we copy the file to a new path and delete the old one.
          await copyObject(newStorageRef, storageRef);
          await deleteObject(storageRef);
          
          const downloadUrl = await getDownloadURL(newStorageRef);

          setFiles(prev =>
            prev.map(f =>
              f.id === fileEntry.id
                ? {
                    ...f,
                    name: suggestedFileName,
                    isRenaming: false,
                    storagePath: newStoragePath,
                    downloadUrl,
                    id: newStoragePath,
                  }
                : f
            )
          );
        } catch (error) {
          console.error("File processing failed:", error);
          setFiles(prev => prev.filter(f => f.id !== fileEntry.id));
          toast({
            variant: "destructive",
            title: "Upload Failed",
            description: `Could not process and upload ${fileEntry.file!.name}.`,
          });
        }
      }
    },
    [toast]
  );

  const handleDeleteFile = useCallback(async (fileToDelete: StoredFile) => {
    setFiles(prev => prev.map(f => f.id === fileToDelete.id ? {...f, deleting: true} : f));
    try {
      const storageRef = ref(storage, fileToDelete.storagePath);
      await deleteObject(storageRef);
      setFiles((prevFiles) => prevFiles.filter((f) => f.id !== fileToDelete.id));
      toast({
        title: "File Deleted",
        description: `${fileToDelete.name} has been successfully deleted.`,
      });
    } catch (error) {
      console.error("Error deleting file:", error);
      setFiles(prev => prev.map(f => f.id === fileToDelete.id ? {...f, deleting: false} : f));
      toast({
        variant: "destructive",
        title: "Delete Failed",
        description: `Could not delete ${fileToDelete.name}.`,
      });
    }
  }, [toast]);

  const handleDownloadFile = useCallback((file: StoredFile) => {
    window.open(file.downloadUrl, "_blank");
  }, []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  if (!isClient || isLoading) {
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
        <div className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-semibold">My Files</h1>
            {isLoading && <Loader2 className="h-6 w-6 animate-spin text-primary" />}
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
