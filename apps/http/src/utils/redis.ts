import dotenv from "dotenv";
dotenv.config({ path: "../../.env" });
import Redis from "ioredis";

console.log(process.env.REDIS_URL!);
export const redis = new Redis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null,
});
// const result = async () => {
//   await redis.set("foo", 3);
//   const val = await redis.get("foo");
//   console.log(val);
// };
// result();
