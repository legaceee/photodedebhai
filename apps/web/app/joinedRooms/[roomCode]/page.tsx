import React, { Suspense } from "react";
import JoinedRoom from "./JoinedRoom";
import { Skeleton } from "../../components/ui/Skeleton";

interface PageProps {
  params: Promise<{
    roomCode: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { roomCode } = await params;

  return (
    <Suspense fallback={
      <div className="bg-gray-50 min-h-screen flex flex-col font-sans">
        <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-10">
          <Skeleton className="h-72 w-full rounded-[2.5rem] mb-10" />
          <Skeleton className="h-96 w-full rounded-[2.5rem]" />
        </main>
      </div>
    }>
      <JoinedRoom roomCode={roomCode} />
    </Suspense>
  );
}
