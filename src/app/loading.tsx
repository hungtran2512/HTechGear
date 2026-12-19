import React from "react";

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top Dark Nav Placeholder */}
      <div className="h-[108px] bg-[#090D16] border-b border-slate-800/90" />

      {/* Content Skeleton */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-pulse">
        <div className="h-44 rounded-3xl bg-slate-200/80" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
            >
              <div className="aspect-[4/3] rounded-xl bg-slate-200/80" />
              <div className="h-3 w-1/3 bg-slate-200/80 rounded" />
              <div className="h-4 w-4/5 bg-slate-200/80 rounded" />
              <div className="h-6 w-1/2 bg-slate-200/80 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
