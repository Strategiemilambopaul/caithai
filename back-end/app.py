from fastapi import FastAPI, UploadFile, File, Form
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from models import load_model
from inference import (
    run_inference,
    run_inference_ctscan,
    build_patient_result,
    build_patient_result_ctscan,
)
import os

app = FastAPI(title="API Détection Médicale",
              description="Détection d'anomalies à partir de X-ray et CT-scan")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Charger modèles au démarrage
model_detection, class_names_detection = load_model(model_type="detection")
model_segmentation, class_names_segmentation = load_model(model_type="segmentation")

app.mount("/predictImage", StaticFiles(directory="predictImage"), name="predictImage")


@app.post("/predict")
async def predict(
    files: list[UploadFile] = File(...),
    name: str = Form(...),
    age: int = Form(...),
    examen: str = Form(...),
    postname: str = Form(...),
    smoke: str = Form(...),
    gender: str = Form(...)
):
    exam = examen.strip().lower()

    if exam == "x-ray":
        if len(files) != 1:
            return JSONResponse(
                status_code=400,
                content={"error": "La superposition de plans avec une radiographie ne demande qu'une seule image. Veuillez vérifier votre sélection."}
            )

        file = files[0]
        file_data = await file.read()
        mime_type = file.content_type

        results = run_inference(
            model=model_detection,
            file_data=file_data,
            mime_type=mime_type,
            filename=file.filename,
            threshold=0.4,
            class_names=class_names_detection
        )

        patient_data = build_patient_result(
            results=results["results"],
            image_path=results["annotated_image_path"],
            patient_name=name,
            patient_age=age,
            patient_smoke=smoke,
            patient_postname=postname,
            patient_examen=examen,
            patient_gender=gender,
            base_url="http://localhost:8000"
        )
        patient_data["note"] = "Analyse X-ray effectuée"

        return JSONResponse(content=patient_data)

    elif exam == "ct-scan":
        results_per_image = []

        for file in files:
            file_data = await file.read()
            mime_type = file.content_type

            result = run_inference_ctscan(
                model=model_segmentation,
                file_data=file_data,
                mime_type=mime_type,
                filename=file.filename,
                threshold=0.4,
                class_names=class_names_segmentation
            )

            results_per_image.append({
                "filename": file.filename,
                "results": result["results"],
                "annotated_path": result["annotated_image_path"],
                "status": "Positive" if any(r.get("status", "") == "Positive" for r in result["results"]) else "Negative"
            })

        patient_data = build_patient_result_ctscan(
            results_per_image=results_per_image,
            patient_name=name,
            patient_age=age,
            patient_smoke=smoke,
            patient_postname=postname,
            patient_examen=examen,
            patient_gender=gender,
            base_url="http://localhost:8000"
        )
        patient_data["note"] = f"Analyse CT-scan effectuée sur {len(files)} image(s)"

        return JSONResponse(content=patient_data)

    else:
        return JSONResponse(
            status_code=400,
            content={"error": "Examen non supporté. Utilisez 'ct-scan' ou 'x-ray'."}
        )


@app.get("/")
async def root():
    return {"status": "ok", "message": "API prête."}
