from fastapi import FastAPI, UploadFile, File
from mediapipe.python.solutions import face_detection
import cv2
import numpy as np

app = FastAPI()

@app.post("/detect")
async def detect_faces(file: UploadFile = File(...)):

    contents = await file.read()

    np_arr = np.frombuffer(contents, np.uint8)

    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    if img is None:
        return {
            "success": False,
            "message": "Invalid image"
        }

    rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    faces_data = []

    with face_detection.FaceDetection(
        model_selection=1,
        min_detection_confidence=0.5
    ) as detector:

        results = detector.process(rgb_img)

        if results.detections:

            height, width, _ = img.shape

            for detection in results.detections:

                bbox = detection.location_data.relative_bounding_box

                x = int(bbox.xmin * width)
                y = int(bbox.ymin * height)
                w = int(bbox.width * width)
                h = int(bbox.height * height)

                faces_data.append({
                    "x": x,
                    "y": y,
                    "width": w,
                    "height": h
                })

    return {
        "success": True,
        "facesDetected": len(faces_data),
        "faces": faces_data
    }