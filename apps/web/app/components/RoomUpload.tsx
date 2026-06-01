"use client";

import { useEffect, useState } from "react";

type roomProp = {
  roomCode: string;
};
export const RoomUpload = ({ roomCode }: roomProp) => {
  const [selectedFile, setSelectedFile] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const fileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    console.log("files", files);
    if (!files) {
      return;
    }
    setSelectedFile((prev) => {
      const updated = [...prev, ...Array.from(files)];

      console.log("new state", updated);

      return updated;
    });
    console.log(selectedFile);

    // await fetch(`http://localhost:3002/api/v1/uploads/uploads/${roomCode}`, {
    //   method: "POST",
    //   body: formData,
    //   credentials: "include",
    // });
  };
  const upload = async () => {
    try {
      setUploading(true);
      const formData = new FormData();
      Array.from(selectedFile).forEach((file) => {
        formData.append("image", file);
      });

      const response = await fetch(
        `http://localhost:3002/api/v1/uploads/uploads/${roomCode}`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        },
      );
      if (!response.ok) {
        throw new Error("uploading failed");
      }
      const data = await response.json();
      console.log(data);
      setSelectedFile([]);
    } catch (error) {
      console.log(error);
      setUploading(false);
    } finally {
      setUploading(false);
    }
  };
  const removeFile = (index: number) => {
    setSelectedFile((file) => file.filter((_, i) => i !== index));
  };
  useEffect(() => {
    console.log("selected Files", selectedFile);
    const urls = selectedFile.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFile]);
  return (
    <>
      <div className="w-full  border border-black/5 shadow-xl mt-4 p-4  flex flex-col gap-4">
        <div>Upload in Progress </div>
        <p>scanning all photos for faces we will notify you when its done</p>
      </div>
      <div className="flex justify-center items-center p-4 border border-dashed mt-4">
        <div className="flex flex-col justify-center items-center gap-4 max-w-[600px] mx-auto">
          <h3 className="text-center">upload group photos</h3>
          <p className="text-center">
            drag and drop high resolution photos from the events photodedebhai
            will automatically detect faces and categorize them and notify
            everyone
          </p>
          <div className="flex justify-between gap-2">
            <label
              htmlFor="photo-upload"
              className="px-4 py-2 bg-blue-500 text-white rounded-xl cursor-pointer"
            >
              Upload Photos
            </label>

            <input
              id="photo-upload"
              type="file"
              className="hidden"
              multiple
              accept="image/*"
              onChange={fileChange}
            />

            <button className="px-3 py-1 border rounded-xl">
              Import from drive
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4 mt-4">
            {previews.map((url, index) => (
              <div key={index} className="relative">
                <img
                  key={index}
                  src={url}
                  alt=""
                  className="h-32 w-full object-cover rounded"
                />
                <button
                  onClick={() => removeFile(index)}
                  className="absolute top-1 right-1 bg-red-500 text-white px-1 rounded"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          {selectedFile.length > 0 && (
            <button
              disabled={uploading}
              onClick={upload}
              className="bg-amber-400 py-2 px-4 border rounded-2xl"
            >
              {uploading ? "Uploading..." : "Upload Photos"}
            </button>
          )}
        </div>
      </div>
    </>
  );
};
