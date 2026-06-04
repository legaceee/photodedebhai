"use client";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Card from "../components/Card";
import Modal from "../components/Modal";
type room = {
  id: string;
  roomCode: string;
  title: string;
  ownerId: string;
  createdAt: string;
};
type ModalType = "CREATE" | "JOIN" | null;
export default function Page() {
  const [rooms, setRooms] = useState<room[]>([]);
  // const [modal, setModal] = useState<boolean>(false);
  const [showAll, setShowAll] = useState<boolean>(false);
  const [modalType, setModalType] = useState<ModalType>(null);
  const displayedCards = showAll ? rooms : rooms.slice(0, 3);
  useEffect(() => {
    async function getRooms() {
      try {
        const response = await fetch(
          "http://localhost:3002/api/v1/auth/joinedRooms",
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
        const data = await response.json();
        console.log(response.ok);
        console.log(data);
        setRooms(data.message);
      } catch {
        console.log("something went wrong");
      }
    }
    getRooms();
  }, []);
  return (
    <div className="min-h-screen bg-[#f5f5f7] ">
      <Navbar />

      <main className="px-4 pt-3">
        <div className="flex flex-col gap-3">
          {/* CREATE ROOM CARD */}
          <div
            className="relative overflow-hidden rounded-2xl h-[118px] px-4 py-4 flex flex-col justify-center text-white hover:cursor-pointer hover:shadow-2xl hover:-translate-y-0.5 transition-transform duration-150 ease-in"
            onClick={() => {
              setModalType("CREATE");
            }}
            style={{
              background: `url("/bgCamera.webp")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <h2 className="text-[22px] font-semibold leading-none">
              Create New Room
            </h2>

            <p className="text-[13px] mt-2 text-white/90">
              Start fresh AI-powered photo hunt
            </p>
          </div>
          {modalType !== null && (
            <Modal
              clickHandler={setModalType}
              handleRooms={setRooms}
              modalType={modalType}
            />
          )}

          {/* JOIN ROOM CARD */}
          <div
            className="rounded-2xl h-[118px] px-4 py-4 flex flex-col justify-center bg-[#bcc4d8] text-[#2b2b2b]"
            onClick={() => {
              setModalType("JOIN");
            }}
          >
            <h2 className="text-[22px] font-semibold leading-none">
              Join Existing Room
            </h2>

            <p className="text-[13px] mt-2 text-[#4d5566]">
              Enter a code to match with friends
            </p>
          </div>

          {/* ACTIVE ROOMS */}
          <div className="flex items-center justify-between mt-1 px-[2px]">
            <h3 className="text-[11px] font-medium text-[#5a5a5a] uppercase tracking-wide">
              Active Rooms
            </h3>

            <button
              className="text-[11px] font-medium text-[#6b46ff]"
              onClick={() => setShowAll((showAll) => !showAll)}
            >
              {showAll ? `See less` : "See all"}
            </button>
          </div>

          {/* ROOM ITEM */}
          <div className="flex flex-col gap-2 ">
            {displayedCards?.map?.length > 0 &&
              displayedCards.map((room) => (
                <Card
                  roomTitle={room.title}
                  key={room.id}
                  code={room.roomCode}
                />
              ))}
          </div>
        </div>
      </main>
    </div>
  );
}
