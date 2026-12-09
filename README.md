# photoDedeBhai

photoDedeBhai is a room-based event photo sharing app. Hosts create a room, upload event photos, and share the room code or invite link. Guests join the room and submit a selfie to find likely matches among that room's photos.

## Architecture

| Path                                 | Role                                                                        |
| ------------------------------------ | --------------------------------------------------------------------------- |
| [`apps/web`](apps/web)               | Next.js frontend for accounts, rooms, uploads, and photo galleries          |
| [`apps/http`](apps/http)             | Express API and BullMQ image worker                                         |
| [`apps/ai-service`](apps/ai-service) | FastAPI service that detects faces and produces embeddings with InsightFace |
| [`packages/db`](packages/db)         | Prisma schema, migrations, and PostgreSQL client                            |

The API stores original photo files in Cloudflare R2 and queues processing jobs in Redis through BullMQ. A worker reads each original from R2, sends it to the AI service, and stores the detected faces and 512-dimensional vectors in PostgreSQL with pgvector. A guest's selfie is analyzed by the same service. The API compares its vector with the vectors in the selected room.

```mermaid
flowchart LR
    Web["Next.js"] --> API["Express"]
    API -->|Store originals| R2["Cloudflare R2"]
    API -->|Create records and search room vectors| DB["PostgreSQL + pgvector"]
    API -->|Enqueue photo jobs| Queue["BullMQ + Redis"]
    Queue --> Worker["Image worker"]
    Worker -->|Read originals| R2
    Worker -->|Analyze photos| AI["FastAPI + InsightFace"]
    Worker -->|Commit faces, vectors, and ready status| DB
    API -->|Analyze guest selfies| AI
```

## Local development

The project has been run with Node.js 22, pnpm 9, and Python 3.10. Set up a development PostgreSQL database with pgvector, a Redis instance, and a Cloudflare R2 bucket with credentials scoped to the bucket.

1. Install the JavaScript workspace dependencies from the repository root.

   ```powershell
   pnpm install
   ```

2. Create or update `apps/http/.env` with values for your development services.

   ```dotenv
   DATABASE_URL=<development PostgreSQL connection string>
   REDIS_URL=<development Redis connection string>
   JWT_SECRET=<generated signing secret>
   R2_ENDPOINT=<Cloudflare R2 S3 API endpoint>
   R2_BUCKET_NAME=<development bucket name>
   R2_ACCESS_KEY_ID=<bucket-scoped access key ID>
   R2_SECRET_ACCESS_KEY=<bucket-scoped secret access key>
   R2_PUBLIC_URL=<object URL base used in photo references>
   AI_SERVICE_URL=http://127.0.0.1:8000
   CORS_ORIGIN=http://localhost:3000
   ```

   Set the same development `DATABASE_URL` in `packages/db/.env` for Prisma's CLI. The web app defaults to `http://localhost:3002/api/v1` in development. For a different API URL, set `NEXT_PUBLIC_BACKEND_URL` in `apps/web/.env.local`.

3. Apply the migrations to the development database and build the Prisma package from the repository root.

   ```powershell
   pnpm --filter @repo/db db:deploy
   pnpm --filter @repo/db build
   ```

4. Set up the Python service in a separate terminal. Use a Python 3.10 interpreter for the virtual environment. Run these commands from the repository root on Windows. If you already have a Python 3.10 virtual environment at `apps/ai-service/venv`, skip creating it.

   ```powershell
   Set-Location apps/ai-service
   python -m venv venv
   .\venv\Scripts\python.exe -m pip install -r requirements.txt
   .\venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```

5. Start the API and frontend in two more terminals from the repository root.

   ```powershell
   pnpm --filter http dev
   ```

   ```powershell
   pnpm --filter web dev
   ```

   Open `http://localhost:3000`. The API process starts the image worker on startup.

## Upload performance

Browser uploads use batches of up to five photos, two requests in flight, and a cap of 12 MiB of file data per request. The API limits concurrent writes to R2, inserts successful photo records together, and enqueues their jobs in bulk. The worker writes faces and embeddings in bulk and commits them with the photo's ready status.

| Median across three local 75-photo runs |  Before |  After |
| --------------------------------------- | ------: | -----: |
| All photos uploaded and queued          |  8.39 s | 1.61 s |
| All photos ready for matching           | 12.71 s | 7.77 s |
| Upload requests per run                 |      75 |     15 |

The benchmark used an 8.1 MiB fixture, the real local face model, and simulated R2, Redis, and PostgreSQL delays. Real upload time varies with photo size, network speed, service latency, and inference capacity.

Upload responses expose `Server-Timing` for validation, storage, database, and queue stages. The worker emits `photo_processing_complete` events for measuring queue wait, R2 reads, inference, and database writes.

## Checks

```powershell
pnpm --filter web check-types
pnpm --filter http exec tsc --noEmit --incremental false
```
