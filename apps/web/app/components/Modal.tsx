import { useState } from "react";
import { useRouter } from "next/navigation";
type createState = {
  roomCode: string;
  title: string;
};
type Room = {
  id: string;
  roomCode: string;
  title: string;
  ownerId: string;
  createdAt: string;
};
type ModalType = "CREATE" | "JOIN" | null;

type ModalProps = {
  clickHandler: React.Dispatch<React.SetStateAction<ModalType>>;
  handleRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  modalType: ModalType;
};

//update the title to roomTItle in backend after this
export default function Modal({
  clickHandler,
  handleRooms,
  modalType,
}: ModalProps) {
  const [create, setCreate] = useState<createState>({
    roomCode: "",
    title: "",
  });
  const [join, setJoin] = useState({ roomCode: "" });
  const router = useRouter();
  async function createRoom() {
    try {
      const response = await fetch(
        "http://localhost:3002/api/v1/rooms/createRoom",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify(create),
        },
      );
      if (!response.ok) {
        throw new Error("invalid");
      }
      const data = await response.json();
      if (!data) {
        throw new Error("data fetch failed");
      }
      console.log(data.data.result);
      handleRooms((prev) => [...prev, data.data.result]);
      clickHandler(null);
    } catch (error) {
      console.log(error);
    }
  }
  async function joinRoom() {
    try {
      const response = await fetch(
        "http://localhost:3002/api/v1/rooms/joinRoom",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-type": "application/json",
          },
          body: JSON.stringify(join),
        },
      );
      if (!response.ok) {
        throw new Error("something went wrong");
      }
      const data = await response.json();

      router.push(`/joinedRooms/${join.roomCode}`);
      console.log(data);
    } catch (error) {
      console.log(error);
    }
  }
  function joinChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;

    setJoin((j) => ({ ...j, roomCode: val }));
    console.log(join);
  }
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;
    setCreate((create) => ({ ...create, [id]: value }));
    console.log(create);
  }
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 px-4 backdrop-blur-sm"
      onClick={() => {
        clickHandler(null);
      }}
    >
      <div
        className="w-full max-w-md rounded-[28px] border border-black/10 bg-(--app-surface) p-6 shadow-[0_24px_70px_-45px_rgba(15,23,42,0.7)]"
        onClick={(e) => e.stopPropagation()}
      >
        {modalType === "CREATE" ? (
          <div className="flex w-full flex-col gap-4">
            <h2 className="text-2xl font-semibold text-(--app-ink)">
              Create new room
            </h2>
            <p className="text-sm text-(--app-muted)">
              Give your event a name and share the code with guests.
            </p>
            <div className="flex flex-col gap-1">
              <label htmlFor="title" className="text-sm font-medium">
                Room title
              </label>
              <input
                id="title"
                type="text"
                placeholder="enter the room title"
                className="rounded-2xl border border-black/10 bg-white/90 p-3"
                value={create.title}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="roomCode" className="text-sm font-medium">
                Room code
              </label>
              <input
                id="roomCode"
                type="text"
                placeholder="enter your unique room Code"
                className="rounded-2xl border border-black/10 bg-white/90 p-3"
                value={create.roomCode}
                onChange={handleChange}
              />
            </div>
            <button
              className="mt-2 rounded-full bg-(--app-accent) px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5"
              onClick={createRoom}
            >
              Create
            </button>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-4">
            <h2 className="text-2xl font-semibold text-(--app-ink)">
              Join room
            </h2>
            <p className="text-sm text-(--app-muted)">
              Enter the code shared by the host to find your photos.
            </p>
            <label className="text-sm font-medium">Room code</label>
            <input
              type="text"
              placeholder="Enter your room code"
              className="rounded-2xl border border-black/10 bg-white/90 p-3"
              value={join.roomCode}
              onChange={joinChange}
            />
            <button
              className="rounded-full bg-(--app-accent-2) px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5"
              onClick={joinRoom}
            >
              Join room
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
