import axios from "axios";
import { backendUrl } from "./backend";

export const api = axios.create({
  baseURL: backendUrl,
  withCredentials: true,
});
