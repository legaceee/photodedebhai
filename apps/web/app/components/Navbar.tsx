"use client";
import React, { useEffect, useState } from "react";
export default function Navbar() {
  const [user, setUser] = useState({
    username: "",
    email: "",
    profilePhotourl: "",
  });

  useEffect(() => {
    async function getUser() {
      try {
        const response = await fetch(
          "http://localhost:3002/api/v1/auth/whoAmI",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
          },
        );

        const data = await response.json();
        console.log(data);

        setUser(data.data);
      } catch (error) {
        console.log(error);
      }
    }

    getUser();
  }, []);
  return (
    <header className="w-full border-b border-black/10 ">
      <nav className="flex justify-between mx-7 p-2">
        <div className="font-bold text-2xl text-purple-400">photoDedeBhai</div>
        <div className="rounded-full h-10 w-10  bg-amber-300 flex justify-center items-center ">
          {user.profilePhotourl
            ? user.profilePhotourl
            : `${user.username.at(0)}${user.username.at(-1)}`}
        </div>
      </nav>
    </header>
  );
}
