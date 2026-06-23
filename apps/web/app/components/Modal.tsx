import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Hash } from "lucide-react";
import { toast } from "sonner";
import { apiUrl } from "../lib/backend";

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
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function createRoom() {
    setIsLoading(true);
    try {
      const response = await fetch(
        apiUrl("/rooms/createRoom"),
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
      handleRooms((prev) => [...prev, data.data.result]);
      clickHandler(null);
      toast.success("Room created successfully!");
    } catch (error) {
      toast.error("Failed to create room");
    } finally {
      setIsLoading(false);
    }
  }

  async function joinRoom() {
    setIsLoading(true);
    try {
      const response = await fetch(
        apiUrl("/rooms/joinRoom"),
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
      toast.success("Successfully joined room!");
      router.push(`/joinedRooms/${join.roomCode}`);
    } catch (error) {
      toast.error("Failed to join room");
      setIsLoading(false);
    }
  }

  function joinChange(e: React.ChangeEvent<HTMLInputElement>) {
    setJoin({ roomCode: e.target.value });
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { id, value } = e.target;
    setCreate((create) => ({ ...create, [id]: value }));
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed top-0 left-0 w-screen h-[100dvh] z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-md p-4 sm:p-6"
        onClick={() => clickHandler(null)}
      >
        <motion.div
          initial={{ scale: 0.98, y: 10, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.98, y: 10, opacity: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="relative w-full max-w-[400px] bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden border border-gray-100"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors z-10"
            onClick={() => clickHandler(null)}
          >
            <X className="w-5 h-5" />
          </button>

          <div className="p-6 sm:p-8">
            {modalType === "CREATE" ? (
              <div className="w-full flex flex-col gap-5">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Create a Room</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Set up a new space for your photos.
                  </p>
                </div>

                <div className="space-y-4 mt-2">
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Room Title</label>
                    <input
                      id="title"
                      type="text"
                      placeholder="e.g. Birthday Party"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-sm"
                      value={create.title}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium text-gray-700">Room Code</label>
                    <input
                      id="roomCode"
                      type="text"
                      placeholder="e.g. PARTY24"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-sm uppercase placeholder:normal-case"
                      value={create.roomCode}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <button
                  className="w-full py-2.5 mt-2 bg-black text-white rounded-lg font-medium text-sm hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center h-10"
                  onClick={createRoom}
                  disabled={isLoading || !create.title || !create.roomCode}
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Create Room"
                  )}
                </button>
              </div>
            ) : (
              <div className="flex flex-col w-full gap-5">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Join a Room</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Enter the code provided by the host.
                  </p>
                </div>

                <div className="space-y-1.5 mt-2">
                  <label className="text-sm font-medium text-gray-700">Room Code</label>
                  <input
                    type="text"
                    placeholder="Enter room code"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 outline-none focus:border-black focus:ring-1 focus:ring-black transition-all text-sm uppercase placeholder:normal-case"
                    value={join.roomCode}
                    onChange={joinChange}
                  />
                </div>

                <button
                  className="w-full py-2.5 mt-2 bg-black text-white rounded-lg font-medium text-sm hover:bg-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center h-10"
                  onClick={joinRoom}
                  disabled={isLoading || !join.roomCode}
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Join Room"
                  )}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
