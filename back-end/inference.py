import cv2
import numpy as np
from PIL import Image
import pydicom
import io
import os
import uuid
from datetime import datetime
from detectron2.utils.visualizer import Visualizer
from detectron2.data import MetadataCatalog


def load_image(file_data, mime_type, filename=None):
    is_dicom = mime_type in ["application/dicom", "application/octet-stream"]
    is_filename_dcm = filename and filename.lower().endswith(".dcm")

    if is_dicom or is_filename_dcm:
        ds = pydicom.dcmread(io.BytesIO(file_data))
        arr = ds.pixel_array
        if arr.ndim == 2:
            arr = cv2.normalize(arr, None, 0, 255, cv2.NORM_MINMAX).astype(np.uint8)
            arr = cv2.cvtColor(arr, cv2.COLOR_GRAY2RGB)
        elif arr.ndim == 3 and arr.shape[-1] == 1:
            arr = cv2.cvtColor(arr, cv2.COLOR_GRAY2RGB)
    else:
        image = Image.open(io.BytesIO(file_data)).convert("RGB")
        arr = np.asarray(image)

    return arr


def ensure_valid_opencv_image(img):
    if img.dtype != np.uint8:
        img = np.clip(img, 0, 255).astype(np.uint8)
    if img.ndim != 3 or img.shape[2] != 3:
        raise ValueError("L'image doit avoir 3 canaux (H, W, 3).")
    return np.ascontiguousarray(img)


def add_label(image, label_text):
    image = ensure_valid_opencv_image(image.copy())
    font_scale = 0.7
    font = cv2.FONT_HERSHEY_SIMPLEX
    font_thickness = 2
    text_size = cv2.getTextSize(label_text, font, font_scale, font_thickness)[0]
    x, y = 10, 30
    text_w, text_h = text_size
    cv2.rectangle(image, (x, y - text_h - 10), (x + text_w + 10, y + 5), (255, 255, 255), -1)
    cv2.putText(image, label_text, (x + 5, y), font, font_scale, (0, 0, 0), font_thickness)
    return image


def run_inference(model, file_data, mime_type, filename=None, threshold=0.4, class_names=None):
    image = load_image(file_data, mime_type, filename)
    outputs = model(image)
    instances = outputs.get("instances")
    results = []
    status = "Negative"

    if instances is not None and len(instances) > 0:
        instances = instances.to("cpu")
        boxes = instances.pred_boxes.tensor.numpy()
        scores = instances.scores.numpy()
        labels = instances.pred_classes.numpy()

        if max(scores) > threshold:
            status = "Positive"

        for box, score, label in zip(boxes, scores, labels):
            if score >= threshold:
                results.append({
                    "status": status,
                    "box": box.tolist(),
                    "score": float(score),
                    "label": int(label),
                    "label_name": class_names[label] if class_names and label < len(class_names) else str(label),
                })
    else:
        results.append({"status": status})

    metadata = MetadataCatalog.get("custom_dataset")
    if class_names:
        metadata.set(thing_classes=class_names)

    v = Visualizer(image[:, :, ::-1], metadata=metadata, scale=1.0)
    out = v.draw_instance_predictions(instances)
    annotated_image = out.get_image()[:, :, ::-1]
    annotated_image = ensure_valid_opencv_image(annotated_image)
    annotated_image = add_label(annotated_image, "Anormal" if status == "Positive" else "Normal")

    os.makedirs("predictImage", exist_ok=True)
    filename_out = f"{uuid.uuid4().hex}.jpg"
    filepath = os.path.join("predictImage", filename_out)
    cv2.imwrite(filepath, cv2.cvtColor(annotated_image, cv2.COLOR_RGB2BGR))

    return {"results": results, "annotated_image_path": filepath}


def run_inference_ctscan(model, file_data, mime_type, filename=None, threshold=0.4, class_names=None):
    image = load_image(file_data, mime_type, filename)
    outputs = model(image)
    instances = outputs.get("instances")
    results = []
    status = "Negative"

    if instances is not None and len(instances) > 0:
        instances = instances.to("cpu")
        boxes = instances.pred_boxes.tensor.numpy()
        masks = instances.pred_masks.numpy()
        scores = instances.scores.numpy()
        labels = instances.pred_classes.numpy()

        if max(scores) > threshold:
            status = "Positive"

        for box, mask, score, label in zip(boxes, masks, scores, labels):
            if score >= threshold:
                results.append({
                    "status": status,
                    "box": box.tolist(),
                    "mask": mask.tolist(),
                    "score": float(score),
                    "label": int(label),
                    "label_name": class_names[label] if class_names and label < len(class_names) else str(label),
                })
    else:
        results.append({"status": status})

    metadata = MetadataCatalog.get("custom_dataset")
    if class_names:
        metadata.set(thing_classes=class_names)

    v = Visualizer(image[:, :, ::-1], metadata=metadata, scale=1.0)
    out = v.draw_instance_predictions(instances)
    annotated_image = out.get_image()[:, :, ::-1]
    annotated_image = ensure_valid_opencv_image(annotated_image)
    annotated_image = add_label(annotated_image, "Anormal" if status == "Positive" else "Normal")

    os.makedirs("predictImage", exist_ok=True)
    filename_out = f"{uuid.uuid4().hex}.jpg"
    filepath = os.path.join("predictImage", filename_out)
    cv2.imwrite(filepath, cv2.cvtColor(annotated_image, cv2.COLOR_RGB2BGR))

    return {"results": results, "annotated_image_path": filepath}


def run_full_ctscan_mixed_inference(model, folder_path, class_names=None, threshold=0.4):
    results_per_image = []
    for fname in sorted(os.listdir(folder_path)):
        ext = fname.lower().split('.')[-1]
        fpath = os.path.join(folder_path, fname)
        if ext == "dcm":
            mime = "application/dicom"
            with open(fpath, "rb") as f:
                file_data = f.read()
            res = run_inference_ctscan(model, file_data, mime_type=mime, filename=fname,
                                      threshold=threshold, class_names=class_names)
        elif ext in ["png", "jpg", "jpeg"]:
            mime = f"image/{ext}"
            with open(fpath, "rb") as f:
                file_data = f.read()
            res = run_inference(model, file_data, mime_type=mime, filename=fname,
                               threshold=threshold, class_names=class_names)
        else:
            continue

        results_per_image.append({
            "filename": fname,
            "status": "Positive" if any(r.get("status", "") == "Positive" for r in res["results"]) else "Negative",
            "results": res["results"],
            "annotated_path": res["annotated_image_path"]
        })
    return results_per_image


def process_upload(model, input_paths, class_names=None, threshold=0.4):
    """
    input_paths peut être :
     - un chemin dossier : traitement complet CT-scan mixte
     - une liste de chemins fichiers : traitement fichier par fichier

    Retourne la liste des résultats pour chaque image/fichier.
    """
    results = []

    if isinstance(input_paths, str) and os.path.isdir(input_paths):
        # Cas dossier complet
        results = run_full_ctscan_mixed_inference(model, input_paths, class_names=class_names, threshold=threshold)
    elif isinstance(input_paths, list):
        # Liste de fichiers (images individuelles)
        for fpath in input_paths:
            fname = os.path.basename(fpath)
            ext = fname.lower().split('.')[-1]

            with open(fpath, "rb") as f:
                file_data = f.read()

            if ext == "dcm":
                res = run_inference_ctscan(model, file_data, mime_type="application/dicom", filename=fname,
                                          threshold=threshold, class_names=class_names)
            elif ext in ["png", "jpg", "jpeg"]:
                mime = f"image/{ext}"
                res = run_inference(model, file_data, mime_type=mime, filename=fname,
                                    threshold=threshold, class_names=class_names)
            else:
                continue  # Fichier non supporté

            results.append({
                "filename": fname,
                "status": "Positive" if any(r.get("status", "") == "Positive" for r in res["results"]) else "Negative",
                "results": res["results"],
                "annotated_path": res["annotated_image_path"]
            })
    else:
        raise ValueError("input_paths doit être un dossier (str) ou une liste de fichiers (list).")

    return results


def build_patient_result(results, image_path, patient_name="strat", patient_age=45,
                         patient_gender="Male", patient_examen=None, patient_smoke=None,
                         patient_postname=None, base_url="http://localhost:8000") -> dict:
    status = "positive" if any(r.get("status", "").lower() == "positive" for r in results) else "negative"
    best_confidence = max((r.get("score", 0.0) for r in results), default=0.0)
    anomalies = []

    for i, r in enumerate(results):
        if "box" in r:
            x1, y1, x2, y2 = map(int, r["box"])
            anomalies.append({
                "id": f"a{i + 1}",
                "type": r.get("label_name", str(r.get("label"))),
                "confidence": float(r.get("score", 0.0)),
                "boundingBox": {"x": x1, "y": y1, "width": x2 - x1, "height": y2 - y1},
                "severity": "high" if r.get("score", 0.0) > 0.85 else ("medium" if r.get("score", 0.0) > 0.65 else "low")
            })

    # Chemin de l'image annotée
    annotated_path = results[0].get("annotated_path", image_path)

    return {
        "id": str(uuid.uuid4()),
        "name": patient_name,
        "examen": patient_examen,
        "smoke": patient_smoke,
        "postname": patient_postname,
        "age": patient_age,
        "gender": patient_gender,
        "date": datetime.now().strftime("%Y-%m-%d"),
        "status": status,
        "confidence": best_confidence,
        "imageUrls": [f"{base_url}/{annotated_path}"],
        "anomalies": anomalies
    }



def build_patient_result_ctscan(results_per_image, base_url="http://localhost:8000",
                                patient_name="strat", patient_age=45, patient_gender="Male",
                                patient_examen="ct-scan", patient_smoke=None, patient_postname=None) -> dict:
    all_anomalies = []
    overall_status = "negative"
    best_confidence = 0.0

    for img_result in results_per_image:
        if any(r.get("status", "").lower() == "positive" for r in img_result["results"]):
            overall_status = "positive"
        best_confidence = max(best_confidence, max((r.get("score", 0.0) for r in img_result["results"]), default=0.0))

        for i, r in enumerate(img_result["results"]):
            if "box" in r and "mask" in r:
                x1, y1, x2, y2 = map(int, r["box"])
                mask_array = np.asarray(r["mask"])
                area = float(np.sum(mask_array > 0.5))
                all_anomalies.append({
                    "id": f"{img_result['filename']}_a{i + 1}",
                    "type": r.get("label_name", str(r.get("label"))),
                    "confidence": float(r.get("score", 0.0)),
                    "area": area,
                    "boundingBox": {"x": x1, "y": y1, "width": x2 - x1, "height": y2 - y1},
                    "severity": "high" if r.get("score", 0.0) > 0.85 else ("medium" if r.get("score", 0.0) > 0.65 else "low")
                })

    return {
        "id": str(uuid.uuid4()),
        "name": patient_name,
        "examen": patient_examen,
        "smoke": patient_smoke,
        "postname": patient_postname,
        "age": patient_age,
        "gender": patient_gender,
        "date": datetime.now().strftime("%Y-%m-%d"),
        "status": overall_status,
        "confidence": best_confidence,
        "imagesCount": len(results_per_image),
        "anomalies": all_anomalies,
        "imageUrls": [f"{base_url}/{img['annotated_path'].replace(os.sep, '/')}" for img in results_per_image]
    }