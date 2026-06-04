import React from "react";

import JoinedRoom from "./JoinedRoom";
interface PageProps {
  params: {
    roomCode: string;
  };
}
export default function Page({ params }: PageProps) {
  const { roomCode } = params;

  return <JoinedRoom roomCode={roomCode} />;
}
