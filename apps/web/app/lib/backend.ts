export const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://photodedebhai-1.onrender.com/api/v1"
    : "http://localhost:3002/api/v1");

export const apiUrl = (path: string) => `${backendUrl}${path}`;
