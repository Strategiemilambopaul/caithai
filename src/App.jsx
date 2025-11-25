import React, { useState, useEffect } from 'react';
import MedicalImageViewer from './components/MedicalImageViewer';
import StatsCards from './components/StatsCards';
import PatientList from './components/PatientList';
import UploadButton from './components/UploadButton';
import { mockPatients } from './mockData';
import { Sun, Moon } from 'lucide-react';

const patientsData = JSON.parse(localStorage.getItem("patientsData")) || [];

// localStorage.removeItem("patientsData");

export default function App() {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // setPatients(mockPatients);
    setPatients(patientsData);
  }, []);

  const stats = {
    total: patients.length,
    positive: patients.filter((p) => p.status === 'positive').length,
    negative: patients.filter((p) => p.status === 'negative').length,
    pending: patients.filter((p) => p.status === 'pending').length,
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);

    // const interval = setInterval(() => {
    //   setUploadProgress((prev) => {
    //     if (prev >= 100) {
    //       clearInterval(interval);
    //       setIsUploading(false);

    //       const newPatient = {
    //         id: `${Date.now()}`,
    //         name: `Patient ${patients.length + 1}`,
    //         age: Math.floor(Math.random() * 60) + 20,
    //         gender: Math.random() > 0.5 ? 'Male' : 'Female',
    //         date: new Date().toISOString().split('T')[0],
    //         imageUrl: URL.createObjectURL(file),
    //         status: Math.random() > 0.3 ? 'positive' : 'negative',
    //         confidence: Math.random() * 0.3 + 0.7,
    //         anomalies:
    //           Math.random() > 0.3
    //             ? [
    //                 {
    //                   id: `a${Date.now()}`,
    //                   type: 'Nodule',
    //                   confidence: 0.75,
    //                   boundingBox: { x: 10, y: 20, width: 30, height: 20 },
    //                   severity: 'medium',
    //                 },
    //               ]
    //             : []
    //       };
          
    //       setPatients((prev) => [newPatient, ...prev]);
    //     }
    //     return prev + 2;
    //   });
    // }, 50);
  };
  console.log(patientsData)

  return (
    <div className={isDarkMode ? "min-h-screen bg-slate-950 text-gray-100" : "min-h-screen bg-gray-100 text-gray-900"}>
      <div className={`p-4 flex justify-between items-center border-b ${isDarkMode ? "border-gray-800" : "border-gray-300"}`} >
        <h1 className="text-2xl font-bold">MedAI Diagnostics</h1>
        <div className="flex items-center space-x-3">
          <UploadButton isUploading={isUploading} onUpload={handleUpload} isDarkMode={isDarkMode} />
          
          <button
            onClick={() => setIsDarkMode((prev) => !prev)}
            className={`rounded-full p-2 ${isDarkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-gray-200 hover:bg-gray-300"}`}
            title={isDarkMode ? "Passer en mode Clair" : "Passer en mode Sombre"}
          >
            {isDarkMode ? (
              <Sun className="h-5 w-5 text-yellow-400" />
            ) : (
              <Moon className="h-5 w-5 text-gray-800" />
            )}
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <StatsCards stats={stats}  isDarkMode={isDarkMode} />
        <div className={`${isDarkMode ? "bg-slate-900" : "bg-white"} rounded-2xl p-4`}>
          {/* <div className="flex justify-between items-center">
            <h2 className={`text-xl font-bold ${isDarkMode ? "text-gray-100" : "text-gray-800"}`}>Liste des Patients</h2>
            <input
              placeholder="Rechercher un patient..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-600 ${isDarkMode ? "bg-[#222222] text-gray-300" : "bg-gray-100 text-gray-800"}`}
            />
          </div> */}
          
          <PatientList
            patients={patientsData}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            onSelectPatient={setSelectedPatient}
            isDarkMode={isDarkMode}
          />
        </div>
      </div>
     
      {selectedPatient && (
        <MedicalImageViewer
          imageUrls={selectedPatient.imageUrls}
          anomalies={selectedPatient.anomalies}
          onClose={() => setSelectedPatient(null)}
          isDarkMode={isDarkMode}
        />
      )}
    </div>
  );
}
