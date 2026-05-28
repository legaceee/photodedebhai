import { cookies } from "next/headers";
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
    return <div>room does not exist</div>;
  }
  const room = await res.json();
  console.log(room);

  return (
    <div>
      <h1>{room.room.title}</h1>
    </div>
  );
}
