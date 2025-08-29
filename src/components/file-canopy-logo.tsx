import { Tent } from 'lucide-react';

export function FileCanopyLogo() {
  return (
    <div className="flex items-center gap-2" aria-label="File Canopy Logo">
      <div className="rounded-lg bg-primary/20 p-2">
        <Tent className="h-6 w-6 text-primary" />
      </div>
      <span className="text-xl font-bold tracking-tight">File Canopy</span>
    </div>
  );
}
