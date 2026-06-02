import React from "react";

export default function Footer() {
  return (
    <div className="w-full fixed bottom-0 bg-white p-2 border-t-1 border-gray-200">
      <div className="w-full flex justify-evenly">
        <div>Room</div>
        <div>create</div>
        <div>join</div>
        <div>settings</div>
      </div>
    </div>
  );
}
