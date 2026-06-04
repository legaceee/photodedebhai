"use client";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Card from "../components/Card";
import Modal from "../components/Modal";
import { API_BASE_URL } from "../lib/api";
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
          `${API_BASE_URL}/api/v1/auth/joinedRooms`,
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
    <div className="min-h-screen bg-(--app-bg) text-(--app-ink)">
      <Navbar />

      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-16 pt-6">
        <section className="grid gap-6 lg:grid-cols-[1.15fr,0.85fr]">
          <button
            className="fade-up relative overflow-hidden rounded-[28px] border border-black/5 bg-(--app-surface) p-6 text-left shadow-[0_20px_60px_-40px_rgba(15,23,42,0.5)] transition hover:-translate-y-1"
            onClick={() => setModalType("CREATE")}
          >
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,106,61,0.3),transparent_70%)]" />
            <div className="relative flex flex-col gap-3">
              <span className="w-fit rounded-full bg-(--app-accent)/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-(--app-accent)">
                Create
              </span>
              <h2 className="text-2xl font-semibold text-(--app-ink)">
                Create a new room
              </h2>
              <p className="text-sm text-(--app-muted)">
                Collect all event photos in one place and kick off the face
                matching.
              </p>
            </div>
          </button>

          <button
            className="fade-up relative overflow-hidden rounded-[28px] border border-black/5 bg-white/80 p-6 text-left shadow-[0_20px_60px_-40px_rgba(15,23,42,0.5)] transition hover:-translate-y-1"
            onClick={() => setModalType("JOIN")}
          >
            <div className="absolute -left-10 -bottom-10 h-32 w-32 rounded-full bg-[radial-gradient(circle_at_center,rgba(31,122,118,0.25),transparent_70%)]" />
            <div className="relative flex flex-col gap-3">
              <span className="w-fit rounded-full bg-(--app-accent-2)/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-(--app-accent-2)">
                Join
              </span>
              <h2 className="text-2xl font-semibold text-(--app-ink)">
                Join a room
              </h2>
              <p className="text-sm text-(--app-muted)">
                Enter a room code and upload a selfie to find your photos.
              </p>
            </div>
          </button>
        </section>

        {modalType !== null && (
          <Modal
            clickHandler={setModalType}
            handleRooms={setRooms}
            modalType={modalType}
          />
        )}

        <section className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-(--app-muted)">
              Active rooms
            </h3>
            <p className="mt-1 text-sm text-(--app-muted)">
              Jump back into your recent events.
            </p>
          </div>
          <button
            className="rounded-full border border-black/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-(--app-ink)"
            onClick={() => setShowAll((showAll) => !showAll)}
          >
            {showAll ? "See less" : "See all"}
          </button>
        </section>

        <div className="grid gap-3">
          {displayedCards?.map?.length > 0 ? (
            displayedCards.map((room) => (
              <Card roomTitle={room.title} key={room.id} code={room.roomCode} />
            ))
          ) : (
            <div className="rounded-3xl border border-black/5 bg-white/70 p-6 text-sm text-(--app-muted)">
              No rooms yet. Create a room or join one with a code.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
