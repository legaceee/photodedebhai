import { Queue } from "bullmq";
import { redis } from "../utils/redis";
// export const connection = {
//   host: "localhost",
//   port: 6380,
// };
export const imageQueue = new Queue("process-image", {
  connection: redis,
});
