
import cv2
import sys
from pathlib import Path
from ultralytics import YOLO

PROJECT_ROOT = Path(__file__).resolve().parent.parent
BACKEND_DIR = PROJECT_ROOT / "backend"
sys.path.insert(0, str(BACKEND_DIR))

from app.core.database import SessionLocal
from app.models.vehicle import Vehicle

DEFAULT_VIDEO = PROJECT_ROOT / "video" / "samples" / "traffic.mp4"

VEHICLE_CLASSES = {
    2: "Car",
    3: "Motorcycle",
    5: "Bus",
    7: "Truck"
}

OUTPUT_WIDTH = 720
OUTPUT_HEIGHT = 1280


def detect_vehicles(video_path=DEFAULT_VIDEO):

    video_path = Path(video_path)

    if not video_path.exists():
        raise FileNotFoundError(f"Video not found: {video_path}")

    output_dir = PROJECT_ROOT / "video" / "output"
    output_dir.mkdir(parents=True, exist_ok=True)

    output_mp4 = output_dir / f"{video_path.stem}_detected.mp4"
    output_avi = output_dir / f"{video_path.stem}_detected.avi"

    print("Loading YOLO model...")
    model = YOLO("yolo26n.pt")

    cap = cv2.VideoCapture(str(video_path))

    if not cap.isOpened():
        raise RuntimeError("Cannot open input video.")

    fps = cap.get(cv2.CAP_PROP_FPS)
    if fps <= 0:
        fps = 25

    writer = cv2.VideoWriter(
        str(output_mp4),
        cv2.VideoWriter_fourcc(*"mp4v"),
        fps,
        (OUTPUT_WIDTH, OUTPUT_HEIGHT)
    )

    output_path = output_mp4

    if not writer.isOpened():
        writer.release()
        writer = cv2.VideoWriter(
            str(output_avi),
            cv2.VideoWriter_fourcc(*"MJPG"),
            fps,
            (OUTPUT_WIDTH, OUTPUT_HEIGHT)
        )
        output_path = output_avi

    if not writer.isOpened():
        cap.release()
        raise RuntimeError("Cannot create output video.")

    db = SessionLocal()
    frame_count = 0
    total_detections = 0
    pending_records = 0

    try:
        print("Vehicle detection started...")

        while True:
            success, frame = cap.read()

            if not success:
                break

            frame = cv2.resize(
                frame,
                (OUTPUT_WIDTH, OUTPUT_HEIGHT)
            )

            results = model.predict(
                frame,
                conf=0.35,
                classes=list(VEHICLE_CLASSES.keys()),
                imgsz=416,
                device="cpu",
                verbose=False
            )

            for result in results:
                for box in result.boxes:

                    class_id = int(box.cls[0])
                    vehicle_name = VEHICLE_CLASSES[class_id]
                    confidence = float(box.conf[0])

                    x1, y1, x2, y2 = map(
                        int, box.xyxy[0].tolist()
                    )

                    cv2.rectangle(
                        frame,
                        (x1, y1),
                        (x2, y2),
                        (0, 255, 0),
                        2
                    )

                    cv2.putText(
                        frame,
                        f"{vehicle_name} {confidence:.2f}",
                        (x1, max(y1 - 10, 20)),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.6,
                        (0, 255, 0),
                        2
                    )

                    db.add(Vehicle(
                        vehicle_type=vehicle_name,
                        vehicle_color=None,
                        confidence=confidence
                    ))

                    total_detections += 1
                    pending_records += 1

                    if pending_records >= 100:
                        db.commit()
                        pending_records = 0
                        print("100 database records saved.")

            writer.write(frame)
            frame_count += 1

            if frame_count % 30 == 0:
                print(f"Processed frames: {frame_count}")

        if pending_records > 0:
            db.commit()

        print("Detection completed successfully.")
        print(f"Frames processed: {frame_count}")
        print(f"Vehicles detected: {total_detections}")
        print(f"Output video: {output_path}")

        return {
            "status": "completed",
            "frames_processed": frame_count,
            "total_detections": total_detections,
            "output_video": str(output_path)
        }

    except Exception:
        db.rollback()
        raise

    finally:
        cap.release()
        writer.release()
        db.close()


if __name__ == "__main__":
    detect_vehicles()
