import os
from insightface.app import FaceAnalysis

# face_model = FaceAnalysis(
#     name="buffalo_l"
# )
face_model = FaceAnalysis(
    name=os.getenv("FACE_MODEL", "buffalo_sc")
)

# face_model.prepare(
#     ctx_id=0,
#     det_size=(640, 640)
# )
face_model.prepare(
    ctx_id=0,
    det_size=(320, 320)
)

def detect_faces(image):

    faces = face_model.get(image)

    results = []

    for index, face in enumerate(faces):

        bbox = face.bbox.astype(int)

        x1, y1, x2, y2 = bbox
        width=x2-x1
        height=y2-y1
        if width < 35 or height < 35:
           continue
        if face.det_score < 0.45:
            continue
        results.append({
            "faceIndex": index,

            "embedding": face.embedding.tolist(),

            "detectionScore": float(face.det_score),

            "boundingBox": {
                "x": int(x1),
                "y": int(y1),
                "width": int(width),
                "height": int(height)
            }
        })

    return results
