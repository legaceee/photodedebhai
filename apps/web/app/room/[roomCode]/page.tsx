import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { RoomContent } from "../../components/RoomContent";
import { apiUrl } from "../../lib/backend";
interface PageProps {
  params: {
    roomCode: string;
  };
}

export default async function RoomPage({ params }: PageProps) {
  const { roomCode } = await params;
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");

  // fetch room details
  const res = await fetch(apiUrl(`/rooms/room/${roomCode}`), {
    cache: "no-store",
    headers: { Cookie: cookieHeader },
  });
  console.log(res);
  if (!res.ok) {
    // notFound();
    if (!res.ok) {
      throw new Error(`Backend returned ${res.status}`);
    }
  }
  const room = await res.json();
  console.log(room);

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col font-sans">
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Premium Header Section */}
        <div className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-black rounded-[2.5rem] p-8 sm:p-10 shadow-2xl border border-white/10 mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/3 group-hover:bg-purple-500/30 transition-colors duration-700" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/20 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/3 group-hover:bg-blue-500/30 transition-colors duration-700" />

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center rounded-full border border-purple-400/30 bg-purple-400/10 backdrop-blur-md px-4 py-1.5 text-xs font-bold text-purple-200 tracking-widest uppercase shadow-sm">
              <span className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse" />
              Live Room
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
              {room.room.title}
            </h1>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row gap-4 items-center w-full md:w-auto">
            <div className="flex bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl items-center px-5 py-3 w-full sm:w-auto shadow-inner">
              <span className="text-purple-200 font-bold text-xs tracking-widest uppercase mr-3">
                Code
              </span>
              <h3 className="text-white font-mono font-black text-xl tracking-widest">
                {room.room.roomCode}
              </h3>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <button className="flex-1 sm:flex-none bg-white text-gray-900 rounded-2xl px-6 py-3 font-bold hover:bg-gray-100 transition-all active:scale-95 shadow-xl">
                Invite Squad
              </button>
              <button className="flex-1 sm:flex-none bg-black/40 text-white backdrop-blur-md border border-white/20 px-6 py-3 rounded-2xl font-bold hover:bg-black/60 transition-all shadow-xl active:scale-95">
                Settings
              </button>
            </div>
          </div>
        </div>

        {/* Upload Interface */}
        <RoomContent room={room.room} />
      </main>
    </div>
  );
}
