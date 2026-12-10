
import sys
import uuid
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import FileResponse

PROJECT_ROOT = Path(__file__).resolve().parents[3]

if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from detection.vehicle_detector import detect_vehicles

router = APIRouter(prefix="/api/videos", tags=["Video Upload"])

UPLOAD_DIR = PROJECT_ROOT / "video" / "uploads"
OUTPUT_DIR = PROJECT_ROOT / "video" / "output"

ALLOWED_EXTENSIONS = {".mp4", ".avi", ".mov", ".mkv"}


@router.post("/upload")
async def upload_video(file: UploadFile = File(...)):
    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported video format. Upload MP4, AVI, MOV or MKV."
        )

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

    safe_filename = f"{uuid.uuid4().hex}{extension}"
    saved_path = UPLOAD_DIR / safe_filename

    try:
        with saved_path.open("wb") as buffer:
            while True:
                chunk = await file.read(1024 * 1024)
                if not chunk:
                    break
                buffer.write(chunk)

        result = detect_vehicles(saved_path)

        output_filename = Path(result["output_video"]).name

        return {
            "message": "Video uploaded and processed successfully",
            "status": result["status"],
            "frames_processed": result["frames_processed"],
            "total_detections": result["total_detections"],
            "output_video": output_filename,
            "download_url": f"/api/videos/output/{output_filename}"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Video processing failed: {str(error)}"
        )

    finally:
        await file.close()


@router.get("/output/{filename}")
def download_output(filename: str):
    file_path = (OUTPUT_DIR / filename).resolve()

    if file_path.parent != OUTPUT_DIR.resolve() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="Output video not found")

    return FileResponse(
        path=file_path,
        filename=filename,
        media_type="video/mp4"
    )
