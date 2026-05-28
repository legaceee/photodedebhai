import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
interface PageProps {
  params: {
    roomCode: string;
  };
}

export default async function RoomPage({ params }: PageProps) {
  const { roomCode } = await params;
  const cookieStore = await cookies();
  const cookieHeader = cookieStore.toString();

  // fetch room details
  const res = await fetch(
    `http://localhost:3002/api/v1/rooms/room/${roomCode}`,
    {
      cache: "no-store",
      headers: { Cookie: cookieHeader },
    },
  );
  if (!res.ok) {
    notFound();
  }
  const room = await res.json();
  console.log(room);

  return (
    <div>
      <Navbar room={true} />
      <div className="px-8 pt-3">
        <h1>Active Room</h1>
        <h1 className="text-2xl font-bold">{room.room.title}</h1>
        <div className="flex justify-between">
          <div className="flex bg-blue-100 rounded-xl justify-between items-center px-2 py-1">
            <span>CODE:</span>
            <h3 className="text-blue-700 text-2xl">{room.room.roomCode}</h3>
          </div>
        </div>
      </div>
    </div>
  );
}
