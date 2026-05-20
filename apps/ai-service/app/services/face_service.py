from insightface.app import FaceAnalysis

face_model = FaceAnalysis(
    name="buffalo_l"
)

face_model.prepare(
    ctx_id=0,
    det_size=(640, 640)
)

def detect_faces(image):

    faces = face_model.get(image)

    results = []

    for index, face in enumerate(faces):

        bbox = face.bbox.astype(int)

        x1, y1, x2, y2 = bbox

        results.append({
            "faceIndex": index,

            "embedding": face.embedding.tolist(),

            "detectionScore": float(face.det_score),

            "boundingBox": {
                "x": int(x1),
                "y": int(y1),
                "width": int(x2 - x1),
                "height": int(y2 - y1)
            }
        })

    return results