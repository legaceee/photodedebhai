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
  console.log();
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
      onClick={() => {
        clickHandler(null);
      }}
    >
      <div
        className="
w-full
relative
max-w-md
bg-white
rounded-3xl
shadow-2xl
border border-gray-100
p-8
animate-in
fade-in
zoom-in-95
duration-200
"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => clickHandler(null)}
          className="
  absolute
  top-4
  right-4
  h-8
  w-8
  rounded-full
  hover:bg-gray-100
  flex
  items-center
  justify-center
"
        >
          ✕
        </button>
        {modalType === "CREATE" ? (
          <div className="w-full flex flex-col gap-3.5 ">
            <div className="text-center mb-2">
              <h2 className="text-2xl font-bold text-gray-900">Create Room</h2>

              <p className="text-sm text-gray-500 mt-1">
                Create a private gallery for your guests
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="id" className="text-sm font-medium text-gray-700">
                Room Title
              </label>
              <input
                id="title"
                type="text"
                placeholder="enter the room title"
                className="
w-full
rounded-2xl
border
border-gray-200
px-4
py-3
outline-none
transition
focus:border-amber-400
focus:ring-4
focus:ring-amber-100
"
                value={create.title}
                onChange={handleChange}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Room Code
              </label>
              <input
                id="roomCode"
                type="text"
                placeholder="enter your unique room Code"
                className="
w-full
rounded-2xl
border
border-gray-200
px-4
py-3
outline-none
transition
focus:border-amber-400
focus:ring-4
focus:ring-amber-100
"
                value={create.roomCode}
                onChange={handleChange}
              />
            </div>
            <button
              className="
w-full
rounded-2xl
bg-amber-400
py-3
font-semibold
text-gray-900
transition-all
hover:bg-amber-500
hover:shadow-lg
active:scale-[0.98]
"
              onClick={createRoom}
            >
              Create
            </button>
          </div>
        ) : (
          <div className="flex flex-col w-full gap-3.5">
            <label className="text-sm font-medium text-gray-700">
              Join room
            </label>
            <input
              type="text"
              placeholder="Enter your room code"
              className="
w-full
rounded-2xl
border
border-gray-200
px-4
py-3
outline-none
transition
focus:border-amber-400
focus:ring-4
focus:ring-amber-100
"
              value={join.roomCode}
              onChange={joinChange}
            />
            <button
              className="
w-full
rounded-2xl
bg-amber-400
py-3
font-semibold
text-gray-900
transition-all
hover:bg-amber-500
hover:shadow-lg
active:scale-[0.98]
"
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
