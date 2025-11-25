import torch
from detectron2.engine import DefaultPredictor
from detectron2.config import get_cfg
from detectron2 import model_zoo
from detectron2.data import MetadataCatalog
import os

def load_model(model_type="detection", threshold=0.5, device="cpu"):
    """
    Charge un modèle Detectron2 selon le type demandé : détection (X-ray) ou segmentation (CT-scan).

    Args:
        model_type (str): "detection" pour Faster R-CNN, "segmentation" pour Mask R-CNN.
        threshold (float): Score minimal requis pour filtrer les prédictions.
        device (str): "cpu" ou "cuda" selon disponibilité.

    Returns:
        (DefaultPredictor, list): Le modèle chargé et la liste des classes associées.
    """

    if model_type == "detection":
        my_classes1 = ["Nodule/Masse", "Épanchement pleural", "Fibrose pulmonaire"]
        config_file = "COCO-Detection/faster_rcnn_R_101_FPN_3x.yaml"
        weights_path = os.path.join("models", "best_model_radio.pth")
        num_classes = len(my_classes1)
    elif model_type == "segmentation":
        my_classes2 = ["Nodule"]  # une seule classe pour la segmentation CT
        config_file = "COCO-InstanceSegmentation/mask_rcnn_R_101_FPN_3x.yaml"
        weights_path = os.path.join("models", "best_model_CT.pth")
        num_classes = len(my_classes2)
    else:
        raise ValueError("model_type doit être 'detection' ou 'segmentation'.")

    if not os.path.isfile(weights_path):
        raise FileNotFoundError(f"Le fichier de poids '{weights_path}' est introuvable.")

    cfg = get_cfg()
    cfg.merge_from_file(model_zoo.get_config_file(config_file))
    cfg.MODEL.ROI_HEADS.NUM_CLASSES = num_classes
    cfg.MODEL.ROI_HEADS.SCORE_THRESH_TEST = threshold
    cfg.MODEL.WEIGHTS = weights_path
    cfg.MODEL.DEVICE = "cuda" if torch.cuda.is_available() and device == "cuda" else "cpu"

    print(f"[INFO] Chargement du modèle '{model_type}' sur device '{cfg.MODEL.DEVICE}' avec poids '{weights_path}'")

    if model_type == "detection":
        MetadataCatalog.get("my_dataset1").set(thing_classes=my_classes1)
        return DefaultPredictor(cfg), my_classes1
    else :
        MetadataCatalog.get("my_dataset2").set(thing_classes=my_classes2)

        return DefaultPredictor(cfg), my_classes2