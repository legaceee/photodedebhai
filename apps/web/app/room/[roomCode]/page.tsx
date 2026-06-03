import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
import { RoomUpload } from "../../components/RoomUpload";
import Footer from "../../components/Footer";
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
  console.log(res);
  if (!res.ok) {
    notFound();
  }
  const room = await res.json();
  console.log(room);

  return (
    <div className="bg-white">
      <Navbar room={true} />
      <div className="px-8 pt-3">
        <h1>Active Room</h1>
        <h1 className="md:text-2xl font-bold">{room.room.title}</h1>
        <div className="flex gap-2 flex-col md:flex-row justify-between ">
          <div className="flex bg-blue-100 rounded-xl  items-center px-2 py-1 mt-2  ">
            <span>CODE:</span>
            <h3 className="text-blue-700 md:text-2xl">{room.room.roomCode}</h3>
          </div>
          <div className="flex gap-2">
            <button className="bg-white rounded-xl px-3 py-1 border border-black">
              Invite Guests
            </button>
            <button className="bg-blue-500 text-black px-3 py-1 border border-blue-500 rounded-xl">
              Room settings
            </button>
          </div>
        </div>
        <RoomUpload roomCode={roomCode} />
      </div>
      <Footer />
    </div>
  );
}
