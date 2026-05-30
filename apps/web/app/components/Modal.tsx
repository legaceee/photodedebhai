import { useState } from "react";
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

type ModalProps = {
  click: boolean;
  clickHandler: React.Dispatch<React.SetStateAction<boolean>>;
  handleRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  rooms: Room[];
};

//update the title to roomTItle in backend after this
export default function Modal({
  click,
  clickHandler,
  rooms,
  handleRooms,
}: ModalProps) {
  const [create, setCreate] = useState<createState>({
    roomCode: "",
    title: "",
  });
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
      clickHandler((click) => !click);
    } catch (error) {
      console.log(error);
    }
  }
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;
    setCreate((create) => ({ ...create, [id]: value }));
    console.log(create);
  }
  return (
    <div
      className="fixed  inset-0 bg-black/15 backdrop-blur-md "
      onClick={() => {
        clickHandler(!click);
      }}
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 bg-white p-6 border rounded-2xl "
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-full flex flex-col gap-3.5 ">
          <h2 className="text-center font-bold text-2xl">Create new room</h2>
          <div className="flex flex-col gap-1">
            <label htmlFor="id">Room Title</label>
            <input
              id="title"
              type="text"
              placeholder="enter the room title"
              className="rounded-xl border p-2 w-full"
              value={create.title}
              onChange={handleChange}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label>Room Code</label>
            <input
              id="roomCode"
              type="text"
              placeholder="enter your unique room Code"
              className="rounded-xl border p-2"
              value={create.roomCode}
              onChange={handleChange}
            />
          </div>
          <button
            className="p-2 mt-2 rounded-xl bg-amber-300 hover:cursor-pointer"
            onClick={createRoom}
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
}
