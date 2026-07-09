// import { cookies } from "next/headers";
// import { notFound } from "next/navigation";
// import { RoomContent } from "../../components/RoomContent";
// import { apiUrl } from "../../lib/backend";
// interface PageProps {
//   params: {
//     roomCode: string;
//   };
// }
// 
// export default async function RoomPage({ params }: PageProps) {
//   const { roomCode } = await params;
//   const cookieStore = await cookies();
//   const cookieHeader = cookieStore
//     .getAll()
//     .map((c) => `${c.name}=${c.value}`)
//     .join("; ");
// 
//   // fetch room details
//   const res = await fetch(apiUrl(`/rooms/room/${roomCode}`), {
//     cache: "no-store",
//     headers: { Cookie: cookieHeader },
//   });
//   console.log(res);
//   if (!res.ok) {
//     // notFound();
//     if (!res.ok) {
//       throw new Error(`Backend returned ${res.status}`);
//     }
//   }
//   const room = await res.json();
//   console.log(room);
// 
//   return (
//     <div className="bg-gray-50 min-h-screen flex flex-col font-sans">
//       <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
//         {/* Premium Header Section */}
//         <div className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-black rounded-[2.5rem] p-8 sm:p-10 shadow-2xl border border-white/10 mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 group">
//           <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 group-hover:bg-purple-500/30 transition-colors duration-700" />
//           <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3 group-hover:bg-blue-500/30 transition-colors duration-700" />
// 
//           <div className="relative z-10 space-y-4">
//             <div className="inline-flex items-center rounded-full border border-purple-400/30 bg-purple-400/10 backdrop-blur-md px-4 py-1.5 text-xs font-bold text-purple-200 tracking-widest uppercase shadow-sm">
//               <span className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse" />
//               Live Room
//             </div>
//             <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
//               {room.room.title}
//             </h1>
//           </div>
// 
//           <div className="relative z-10 flex flex-col sm:flex-row gap-4 items-center w-full md:w-auto">
//             <div className="flex bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl items-center px-5 py-3 w-full sm:w-auto shadow-inner">
//               <span className="text-purple-200 font-bold text-xs tracking-widest uppercase mr-3">
//                 Code
//               </span>
//               <h3 className="text-white font-mono font-black text-xl tracking-widest">
//                 {room.room.roomCode}
//               </h3>
//             </div>
//             <div className="flex gap-3 w-full sm:w-auto">
//               <button className="flex-1 sm:flex-none bg-white text-gray-900 rounded-2xl px-6 py-3 font-bold hover:bg-gray-100 transition-all active:scale-95 shadow-xl">
//                 Invite Squad
//               </button>
//               <button className="flex-1 sm:flex-none bg-black/40 text-white backdrop-blur-md border border-white/20 px-6 py-3 rounded-2xl font-bold hover:bg-black/60 transition-all shadow-xl active:scale-95">
//                 Settings
//               </button>
//             </div>
//           </div>
//         </div>
// 
//         {/* Upload Interface */}
//         <RoomContent room={room.room} />
//       </main>
//     </div>
//   );
// }

"use client";

import { use, useEffect, useState, Suspense } from "react";
import { notFound, useSearchParams, useRouter, usePathname } from "next/navigation";
import { RoomContent } from "../../components/RoomContent";
import { apiUrl } from "../../lib/backend";
import { Skeleton } from "../../components/ui/Skeleton";
import ShareModal from "../../components/ShareModal";

interface PageProps {
  params: Promise<{
    roomCode: string;
  }>;
}

function RoomPageContent({ params }: PageProps) {
  const { roomCode } = use(params);
  const [room, setRoom] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const showShare = searchParams.get("share") === "true";

  const openShareModal = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("share", "true");
    router.push(`${pathname}?${params.toString()}`);
  };

  const closeShareModal = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("share");
    router.push(`${pathname}?${params.toString()}`);
  };

  useEffect(() => {
    async function fetchRoom() {
      try {
        const res = await fetch(apiUrl(`/rooms/room/${roomCode}`), {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (!res.ok) {
          if (res.status === 404) {
            setError("404");
          } else {
            setError(`Backend returned ${res.status}`);
          }
          return;
        }
        const data = await res.json();
        setRoom(data);
      } catch (err: any) {
        setError(err.message || "An error occurred");
      } finally {
        setIsLoading(false);
      }
    }
    fetchRoom();
  }, [roomCode]);

  if (isLoading) {
    return (
      <div className="bg-noir-dark min-h-screen flex flex-col font-detective-body dossier-grid">
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Skeleton className="h-[200px] w-full rounded-[2.5rem] mb-10 bg-noir-card/50" />
          <Skeleton className="h-[400px] w-full rounded-[2rem] bg-noir-card/50" />
        </main>
      </div>
    );
  }

  if (error === "404") {
    notFound();
  }

  if (error) {
    throw new Error(error);
  }

  if (!room || !room.room) {
    notFound();
  }

  return (
    <div className="bg-noir-dark min-h-screen flex flex-col font-detective-body dossier-grid">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header Section */}
        <div className="relative overflow-hidden bg-gradient-to-br from-noir-card via-[#0f1117] to-noir-dark rounded-[2.5rem] p-8 sm:p-10 shadow-2xl border border-noir-border/50 mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 group">
          {/* Animated corner glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-noir-accent/5 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 group-hover:bg-noir-accent/10 transition-colors duration-700" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-noir-accent/3 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3 group-hover:bg-noir-accent/6 transition-colors duration-700" />
          {/* Grid overlay */}
          <div className="absolute inset-0 opacity-30 dossier-grid rounded-[2.5rem]" />

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center rounded-full border border-noir-accent/30 bg-noir-accent/10 backdrop-blur-md px-4 py-1.5 text-xs font-bold text-noir-accent tracking-widest uppercase shadow-sm font-detective-title">
              <span className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse" />
              Live Case File
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight drop-shadow-md font-detective-title uppercase">
              {room.room.title}
            </h1>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row gap-4 items-center w-full md:w-auto">
            <div className="flex bg-noir-dark/60 backdrop-blur-md border border-noir-border rounded-2xl items-center px-5 py-3 w-full sm:w-auto shadow-inner">
              <span className="text-noir-accent font-bold text-[10px] tracking-widest uppercase mr-3 font-detective-title">
                Code
              </span>
              <h3 className="text-white font-mono font-black text-lg tracking-[0.25em]">
                {room.room.roomCode}
              </h3>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button
                onClick={openShareModal}
                className="flex-1 sm:flex-none bg-noir-accent text-noir-dark rounded-2xl px-6 py-3 font-bold hover:bg-noir-accent-hover transition-all active:scale-95 shadow-xl cursor-pointer font-detective-title uppercase tracking-wider text-xs"
              >
                Share Dossier
              </button>
              <button 
                onClick={() => router.push("/settings")}
                className="flex-1 sm:flex-none bg-noir-dark/60 text-slate-300 backdrop-blur-md border border-noir-border px-6 py-3 rounded-2xl font-bold hover:border-noir-accent/30 hover:text-white transition-all shadow-xl active:scale-95 font-detective-title uppercase tracking-wider text-xs cursor-pointer"
              >
                Settings
              </button>
            </div>
          </div>
        </div>

        {/* Upload Interface */}
        <RoomContent room={room.room} />
      </main>

      {showShare && (
        <ShareModal
          roomCode={room.room.roomCode}
          roomTitle={room.room.title}
          onClose={closeShareModal}
        />
      )}
    </div>
  );
}


export default function RoomPage({ params }: PageProps) {
  return (
    <Suspense fallback={
      <div className="bg-noir-dark min-h-screen flex flex-col font-detective-body dossier-grid">
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Skeleton className="h-[200px] w-full rounded-[2.5rem] mb-10 bg-noir-card/50" />
          <Skeleton className="h-[400px] w-full rounded-[2rem] bg-noir-card/50" />
        </main>
      </div>
    }>
      <RoomPageContent params={params} />
    </Suspense>
  );
}

