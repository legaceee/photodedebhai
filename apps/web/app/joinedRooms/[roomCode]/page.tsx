import React from "react";

import JoinedRoom from "./JoinedRoom";
interface PageProps {
  params: {
    roomCode: string;
  };
}
export default async function Page({ params }: PageProps) {
  const { roomCode } = await params;

  return (
    <div>
      <JoinedRoom roomCode={roomCode} />
    </div>
  );
}
