import React, { useState } from "react";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { X, FileImage } from "lucide-react";

export default function UploadButton({ isUploading, isDarkMode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [postname, setPostname] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [examen, setExamen] = useState('X-ray');
  const [smoke, setSmoke] = useState('Non');
  const [scanFiles, setScanFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState('');
  const [messageSuccess, setMessageSuccess] = useState('');
  const [messageFail, setMessageFail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [patientsData, setPatientsData] = useState(() => {
    const saved = localStorage.getItem("patientsData");
    return saved ? JSON.parse(saved) : [];
  });

  const validFileTypes = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/dicom",
    "application/octet-stream"
  ];

  const handleFileCheck = (file) => {
    const isValidMime = validFileTypes.includes(file.type);
    const isValidExtension = file.name.toLowerCase().endsWith(".dcm");
    return isValidMime || isValidExtension;
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(handleFileCheck);
    if (validFiles.length > 0) {
      setScanFiles(validFiles);
      setError('');
    } else {
      setError("Aucun fichier valide détecté (.dcm, .jpg, .png, .jpeg)");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files || []);
    const validFiles = files.filter(handleFileCheck);
    if (validFiles.length > 0) {
      setScanFiles(validFiles);
      setError('');
    } else {
      setError("Aucun fichier valide détecté.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (scanFiles.length === 0) {
      alert("Veuillez sélectionner au moins un fichier.");
      return;
    }

    const formData = new FormData();
    scanFiles.forEach((file) => formData.append("files", file));
    formData.append("name", name);
    formData.append("postname", postname);
    formData.append("age", age);
    formData.append("gender", gender);
    formData.append("examen", examen);
    formData.append("smoke", smoke);

    setIsSubmitting(true);
    try {
      const response = await fetch("http://localhost:8000/predict", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const patientData = await response.json();
        const updatedData = [...patientsData, patientData];
        setPatientsData(updatedData);
        localStorage.setItem("patientsData", JSON.stringify(updatedData));

        setMessageSuccess("Scan analysé avec succès !");
        setTimeout(() => setMessageSuccess(''), 3500);

        // Reset
        setIsOpen(false);
        setName('');
        setPostname('');
        setAge('');
        setScanFiles([]);
        setIsSubmitting(false);
      } else {
        alert(`Erreur: ${response.statusText}`);
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
      setMessageFail("Erreur réseau lors de l'envoi.");
      setTimeout(() => setMessageFail(''), 3500);
    }
  };

  return (
    <>
      {messageSuccess && (
        <div className="fixed top-5 right-5 bg-green-600 text-white rounded-xl px-4 py-3 shadow-lg z-50 flex items-center space-x-2">
          ✅ <span>{messageSuccess}</span>
        </div>
      )}

      {messageFail && (
        <div className="fixed top-5 right-5 bg-red-600 text-white rounded-xl px-4 py-3 shadow-lg z-50 flex items-center space-x-2">
          ❌ <span>{messageFail}</span>
        </div>
      )}

      <Button
        onClick={() => setIsOpen(true)}
        disabled={isUploading}
        className={isDarkMode ? "bg-gray-700 hover:bg-gray-500" : "bg-gray-400 hover:bg-gray-600"}
      >
        Upload Scan
      </Button>

      <Dialog open={isOpen}>
        <DialogContent className={`w-full max-w-2xl rounded-lg p-6 max-h-[90vh] overflow-y-auto ${isDarkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"}`}>
          <button
            onClick={() => setIsOpen(false)}
            className="absolute right-3 top-3"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>

          <DialogHeader>
            <DialogTitle>Upload Medical Scan</DialogTitle>
            <p className="text-sm text-gray-400">Renseignez les informations du patient.</p>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            {/* Champs Patient */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label>Nom</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
              <div><Label>Post-nom</Label><Input value={postname} onChange={(e) => setPostname(e.target.value)} required /></div>
              <div><Label>Âge</Label><Input type="number" value={age} onChange={(e) => setAge(e.target.value)} required /></div>
              <div>
                <Label>Genre</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Homme</SelectItem>
                    <SelectItem value="Female">Femme</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Fumeur ?</Label>
                <Select value={smoke} onValueChange={setSmoke}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Non">Non</SelectItem>
                    <SelectItem value="Oui">Oui</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Type d'examen</Label>
                <Select value={examen} onValueChange={setExamen}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="X-ray">X-ray</SelectItem>
                    <SelectItem value="CT-Scan">CT-Scan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Zone Upload Multi-Fichier */}
            <div className="flex flex-col space-y-2">
              <Label>Scan</Label>
              <div
                className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer 
                ${isDragging ? "border-blue-500 bg-blue-100" : isDarkMode ? "bg-gray-800" : "bg-gray-100"}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => document.getElementById("scanFileInput")?.click()}
              >
                <FileImage className="mx-auto mb-3 h-10 w-10" />
                {scanFiles.length > 0 ? (
                  <ul className="text-sm max-h-40 overflow-y-auto">
                    {scanFiles.map((f, i) => (
                      <li key={i} className="truncate">{f.name}</li>
                    ))}
                  </ul>
                ) : (
                  <>
                    <p className="text-lg">Glissez les fichiers ici ou cliquez pour sélectionner.</p>
                    <p className="text-sm text-gray-500">(Images ou DICOM)</p>
                  </>
                )}
                <Input
                  id="scanFileInput"
                  type="file"
                  multiple
                  accept=".dcm,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
            </div>

            {/* Submit */}
            <div className="text-center pt-4">
              <Button
                type="submit"
                disabled={isUploading || isSubmitting}
                className="px-6 py-3 text-lg bg-gray-700 text-white hover:bg-gray-800"
              >
                {isSubmitting ? "Analyse en cours..." : "Analyser"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
