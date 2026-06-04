"use client";
import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
type roomProps = {
  roomCode: string;
};
type image = {
  id: string;
  originalName: string;
  distance: number;
  imageUrl: string;
};
export default function JoinedRoom({ roomCode }: roomProps) {
  const [roomDetails, setRoomDetails] = useState({
    roomCode: "",
    title: "",
    createdAt: "",
  });
  const [images, setImages] = useState<image[]>([]);
  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    const formData = new FormData();

    formData.append("image", file);

    try {
      const response = await fetch(
        `http://localhost:3002/api/v1/uploads/${roomCode}/selfie`,
        { method: "POST", credentials: "include", body: formData },
      );
      if (!response.ok) {
        throw new Error("failed to upload");
      }
      const data = await response.json();
      setImages(() => [...data.msg]);
      console.log(data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    const room = async () => {
      try {
        const response = await fetch(
          `http://localhost:3002/api/v1/rooms/room/${roomCode}`,
          {
            method: "GET",
            credentials: "include",
          },
        );
        if (!response.ok) {
          throw new Error("room fetching failed");
        }
        const data = await response.json();
        console.log(data);
        const date = new Date(data.room.createdAt);
        const formattedDate = date.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
        });
        setRoomDetails((room) => ({
          ...room,
          roomCode: data.room.roomCode,
          title: data.room.title,
          createdAt: formattedDate,
        }));
      } catch (error) {
        console.log(error);
      }
    };
    room();
  }, [roomCode]);

  return (
    <div className="w-full flex flex-col gap-6">
      <Navbar />

      <div className="px-4 md:px-8">
        {/* Event Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            {/* Left Side */}
            <div className="flex flex-col gap-3">
              <div className="w-fit rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
                Joined
              </div>

              <h1 className="text-3xl md:text-5xl font-bold text-gray-900">
                {roomDetails?.title}
              </h1>

              <p className="text-gray-500">
                {roomDetails.createdAt} • Grand Ballroom • 142 Photos
              </p>
            </div>

            {/* Right Side */}
            <div className="flex flex-col items-center">
              <label
                htmlFor="upload"
                className="relative rounded-2xl bg-blue-700 px-8 py-4 text-white font-medium shadow-md hover:bg-blue-800 transition"
              >
                Upload Your Selfie
                <span className="absolute -top-2 right-2 rounded-full bg-purple-500 px-2 py-1 text-[10px] font-semibold text-white">
                  AI POWERED
                </span>
                <input
                  type="file"
                  className="hidden"
                  id="upload"
                  accept="image/*"
                  onChange={upload}
                />
              </label>

              <p className="mt-3 text-sm text-gray-500 text-center">
                Find yourself in the crowd instantly
              </p>
            </div>
          </div>
        </div>

        {/* Matches Section */}
        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">
            ✨ Matches for You
          </h2>

          {images.length > 0 && (
            <p className="text-sm text-gray-500">
              {images.length} images found
            </p>
          )}
        </div>
        {images.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {images.map((img) => (
              <div className="flex flex-col gap-2" key={img.id}>
                <img
                  key={img.id}
                  src={img.imageUrl}
                  alt={img.originalName}
                  width={300}
                  height={100}
                  className="border"
                />
                <a
                  href={img.imageUrl}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-amber-300 rounded-2xl px-4 py-2 inline-block"
                >
                  Download
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
