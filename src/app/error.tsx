"use client";

import { TriangleAlert } from "lucide-react";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-32 px-6">
      <TriangleAlert className="w-16 h-16 text-yellow-500 mb-4" />
      <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
      <p className="text-white/60 mb-6">An unexpected error occurred while loading this page.</p>
      <button onClick={reset} className="px-5 h-10 rounded-full bg-white text-black font-medium hover:bg-white/90">
        Try again
      </button>
    </div>
  );
}
