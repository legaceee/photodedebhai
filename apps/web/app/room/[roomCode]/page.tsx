interface PageProps {
  params: {
    roomCode: string;
  };
}

export default async function RoomPage({ params }: PageProps) {
  const { roomCode } = await params;

  // fetch room details
  const res = await fetch(
    `http://localhost:3002/api/v1/rooms/room/${roomCode}`,
    {
      cache: "no-store",
      credentials: "include",
    },
  );

  const room = await res.json();
  console.log(room);

  return (
    <div>
      <h1>{room.name}</h1>
    </div>
  );
}
