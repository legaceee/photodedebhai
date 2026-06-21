import { Worker } from "bullmq";

import { redis } from "../utils/redis";

const worker = new Worker(
  "process-image",
  async (job) => {
    console.log("Recieved:", job.id);
  },
  { connection: redis },
);

// const form = new FormData();

// form.append("file", file.buffer, {
//   filename: file.originalname,
//   contentType: detectedType.mime,
// });
// let faces = [];
// try {
//   const aiResponse = await axios.post("http://127.0.0.1:8000/analyze", form, {
//     headers: form.getHeaders(),
//   });

//   faces = Array.isArray(aiResponse.data.faces) ? aiResponse.data.faces : [];

//   if (faces.length === 0) {
//     return {
//       skipped: true,
//       filename: file.originalname,
//       reason: "No faces detected",
//     };
//   }
// } catch (error) {
//   return {
//     skipped: true,
//     filename: file.originalname,
//     reason: "Ai processing failed",
//   };
// }
// //face vector
//    for (const face of faces) {
//             const detectedFace = await tx.detectedFace.create({
//               data: {
//                 imageId: image.id,
//                 boundingBox: face.boundingBox,
//                 faceIndex: face.faceIndex,
//                 detectionScore: face.detectionScore,
//               },
//             });
//             if (!Array.isArray(face.embedding)) {
//               continue;
//             }
//             const vector = `[${face.embedding.join(",")}]`;

//             await tx.$executeRaw`
//             INSERT INTO "FaceEmbedding"
//             ("id", "faceId", "embedding", "modelVersion", "createdAt")
//             VALUES (
//               gen_random_uuid(),
//               ${detectedFace.id},
//               ${vector}::vector,
//               'insightface_v1',
//               NOW()
//             )
//           `;
//           }
//         }
