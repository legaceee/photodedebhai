from fastapi import FastAPI, UploadFile, File
from insightface.app import FaceAnalysis
import cv2
import numpy as np

app = FastAPI()

# Load model once at startup
face_model = FaceAnalysis(
    name="buffalo_l"
)

face_model.prepare(
    ctx_id=0,
    det_size=(640, 640)
)

@app.post("/analyze")
async def analyze_faces(
    file: UploadFile = File(...)
):

    contents = await file.read()

    np_arr = np.frombuffer(
        contents,
        np.uint8
    )

    img = cv2.imdecode(
        np_arr,
        cv2.IMREAD_COLOR
    )

    if img is None:
        return {
            "success": False,
            "message": "Invalid image"
        }

    faces = face_model.get(img)

    results = []

    for index, face in enumerate(faces):

        bbox = face.bbox.astype(int)

        x1, y1, x2, y2 = bbox

        results.append({
            "faceIndex": index,

            "boundingBox": {
                "x": int(x1),
                "y": int(y1),
                "width": int(x2 - x1),
                "height": int(y2 - y1)
            },

            "embedding": face.embedding.tolist(),

            "detectionScore": float(face.det_score)
        })

    return {
        "success": True,
        "facesDetected": len(results),
        "faces": results
    }