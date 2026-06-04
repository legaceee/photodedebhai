import RoomClient from "./RoomClient";
interface PageProps {
  params: {
    roomCode: string;
  };
}

export default function RoomPage({ params }: PageProps) {
  const { roomCode } = params;

  return <RoomClient roomCode={roomCode} />;
}
