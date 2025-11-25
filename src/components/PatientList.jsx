import React from 'react';
import { Eye, XCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import StatusBadge from './StatusBadge';
import SearchInput from './SearchInput';

export default function PatientList({ patients, searchTerm, onSearchChange, onSelectPatient, isDarkMode }) {
  const filteredPatients = patients.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) 
      // || p.id.includes(searchTerm)
  );

  return (
    <Card className={`${isDarkMode ? " bg-slate-950 text-gray-100" : "bg-white text-gray-900"}`} >
      {<CardHeader className={`${isDarkMode ? 'bg-slate-900 text-gray-100' : 'bg-white text-gray-900'}`}>
        <div className="flex items-center justify-between">
          <CardTitle className={`${isDarkMode ? 'text-gray-100 ' : 'text-gray-900'}`}>
            Patient Records
          </CardTitle>
          <div className="relative w-64">
            <SearchInput
              value={searchTerm}
              onChange={onSearchChange}
              placeholder="Search patients..."
              isDarkMode={isDarkMode}  
            />
            <span className={`absolute left-3 top-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              🔍
            </span>
          </div>
        </div>
      </CardHeader>
      }
      <CardContent className={`${isDarkMode && 'bg-slate-900'}`}>
        <ScrollArea className="h-96">

          <div className="space-y-3">
            {filteredPatients.length > 0 ? (
              filteredPatients.map((patient) => (
                
                <div
                  key={patient.id }
                  className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${isDarkMode ? 'border-slate-600 bg-gray-900 hover:bg-gray-700' : 'hover:bg-gray-100'}`}
                  onClick={() => onSelectPatient(patient)}
                >
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={patient.status}  isDarkMode={isDarkMode} />
                      <div>
                        <p className="font-medium">{patient.name} {patient.postname} | {patient.examen}</p> 
                        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} >
                          ID: {patient.id && patient.id.slice(0, 3)} • {patient.age}y • {patient.gender}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <Badge className="capitalize">{patient.status}</Badge>
                      <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} >
                        {patient.date}
                      </p>
                    </div>
                    <Eye className={`h-4 w-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                  </div>
                </div>
              ))
            ) : (

              <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-red-300 text-gray-700' : 'bg-red-100'}`} >
                <XCircle className={`h-5 w-5 ${isDarkMode ? 'text-red-400' : 'text-red-600'}`} />
                Pas de patients disponible !
              </div>

            )}

          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
