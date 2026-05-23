from fastapi import FastAPI, UploadFile, File
from app.utils.image import read_image
from app.services.face_service import detect_faces

app = FastAPI()

@app.get("/")
def health_check():

    return {
        "status": "running"
    }

@app.post("/analyze")
async def analyze_image(
    file: UploadFile = File(...)
):

    contents = await file.read()

    image = read_image(contents)

    if image is None:
        return {
            "success": False,
            "message": "Invalid image"
        }

    faces = detect_faces(image)
   
    return {
        "success": True,
        "facesDetected": len(faces),
        "faces": faces
    }