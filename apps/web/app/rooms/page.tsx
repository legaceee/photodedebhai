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
export default function Page() {
  const [rooms, setRooms] = useState<room[]>([]);
  const [modal, setModal] = useState(false);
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
    <div className="min-h-screen bg-[#f5f5f7]">
      <Navbar />

      <main className="px-4 pt-3">
        <div className="flex flex-col gap-3">
          {/* CREATE ROOM CARD */}
          <div
            className="relative overflow-hidden rounded-2xl h-[118px] px-4 py-4 flex flex-col justify-center text-white"
            style={{
              background: `url("/bgCamera.webp")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <h2
              className="text-[22px] font-semibold leading-none"
              onClick={() => setModal(true)}
            >
              Create New Room
            </h2>

            <p className="text-[13px] mt-2 text-white/90">
              Start fresh AI-powered photo hunt
            </p>
          </div>
          {modal && (
            <Modal
              click={modal}
              clickHandler={setModal}
              rooms={rooms}
              handleRooms={setRooms}
            />
          )}

          {/* JOIN ROOM CARD */}
          <div className="rounded-2xl h-[118px] px-4 py-4 flex flex-col justify-center bg-[#bcc4d8] text-[#2b2b2b]">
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

            <button className="text-[11px] font-medium text-[#6b46ff]">
              See All
            </button>
          </div>

          {/* ROOM ITEM */}
          {rooms.map.length > 0 &&
            rooms.map((room) => (
              <Card roomTitle={room.title} key={room.id} code={room.roomCode} />
            ))}
          {/* <div className="bg-white rounded-xl px-3 py-3 flex items-center justify-between border border-[#ececec]">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=200"
                className="w-12 h-12 rounded-lg object-cover"
              />

              <div>
                <h4 className="text-[14px] font-medium text-[#222]">
                  Summer Vibes 2024
                </h4>

                <p className="text-[11px] text-[#7b7b7b] mt-[2px]">
                  👥 24 members • 2 left
                </p>
              </div>
            </div>

            <span className="text-[#8f8f8f] text-lg">›</span>
          </div>

          {/* ROOM ITEM */}
          {/* <div className="bg-white rounded-xl px-3 py-3 flex items-center justify-between border border-[#ececec]">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?q=80&w=200"
                className="w-12 h-12 rounded-lg object-cover"
              />

              <div>
                <h4 className="text-[14px] font-medium text-[#222]">
                  Neon Night Hunt
                </h4>

                <p className="text-[11px] text-[#7b7b7b] mt-[2px]">
                  👥 8 members • 4 left
                </p>
              </div>
            </div>

            <span className="text-[#8f8f8f] text-lg">›</span>
          </div> */}

          {/* ROOM ITEM */}
          {/* <div className="bg-white rounded-xl px-3 py-3 flex items-center justify-between border border-[#ececec]">
            <div className="flex items-center gap-3">
              <img
                src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=200"
                className="w-12 h-12 rounded-lg object-cover"
              />

              <div>
                <h4 className="text-[14px] font-medium text-[#222]">
                  Nature Seekers
                </h4>

                <p className="text-[11px] text-[#7b7b7b] mt-[2px]">
                  👥 14 members • 1 left
                </p>
              </div>
            </div>

            <span className="text-[#8f8f8f] text-lg">›</span>
          </div> */}

          {/* SUGGESTION BOX */}
          {/* <div className="bg-white border border-[#ececec] rounded-xl px-4 py-4 mt-1">
            <p className="text-[10px] font-semibold text-[#7c3aed] uppercase">
              ✨ SnapMatch Suggestion
            </p>

            <p className="text-[12px] text-[#555] mt-2">
              You match frequently with{" "}
              <span className="font-semibold text-[#222]">PhotoGeek_99</span>.
              Want to start a private duel?
            </p>

            <button className="mt-3 bg-[#5b4bff] text-white text-[11px] px-3 py-2 rounded-lg font-medium">
              Get Started
            </button>
          </div> */}
        </div>
      </main>
    </div>
  );
}
