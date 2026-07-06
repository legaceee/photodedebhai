import axios from "axios";
import { backendUrl } from "./backend";

console.log(backendUrl);
export const api = axios.create({
  baseURL: backendUrl,
  withCredentials: true,
});
