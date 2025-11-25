import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Users, XCircle, CheckCircle, AlertTriangle } from 'lucide-react';

export default function StatsCards({ stats, isDarkMode }) {
  return (
    <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* TOTAL PATIENTS */}
      <Card className={`${isDarkMode ? 'bg-slate-800 text-gray-100' : 'bg-white text-gray-900'}`} >
        <CardContent className="p-6 flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-blue-800' : 'bg-blue-100'}`} >
            <Users className={`h-5 w-5 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`} />
          </div>
          <div>
            <p className="text-2xl font-bold">{stats.total}</p>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Patients</p>
          </div>
        </CardContent>
      </Card>

      {/* CAS POSITIFS */}
      <Card className={`${isDarkMode ? 'bg-slate-800 text-gray-100' : 'bg-white text-gray-900'}`} >
        <CardContent className="p-6 flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-red-900' : 'bg-red-100'}`} >
            <XCircle className={`h-5 w-5 ${isDarkMode ? 'text-red-400' : 'text-red-600'}`} />
          </div>
          <div>
            <p className="text-2xl font-bold text-red-600">{stats.positive}</p>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Positive Cases</p>
          </div>
        </CardContent>
      </Card>

      {/* CAS NÉGATIFS */}
      <Card className={`${isDarkMode ? 'bg-slate-800 text-gray-100' : 'bg-white text-gray-900'}`} >
        <CardContent className="p-6 flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-green-900' : 'bg-green-100'}`} >
            <CheckCircle className={`h-5 w-5 ${isDarkMode ? 'text-green-400' : 'text-green-600'}`} />
          </div>
          <div>
            <p className="text-2xl font-bold text-green-600">{stats.negative}</p>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Negative Cases</p>
          </div>
        </CardContent>
      </Card>

      {/* EN ATTENTE */}
      <Card className={`${isDarkMode ? 'bg-slate-800 text-gray-100' : 'bg-white text-gray-900'}`} >
        <CardContent className="p-6 flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isDarkMode ? 'bg-yellow-900' : 'bg-yellow-100'}`} >
            <AlertTriangle className={`h-5 w-5 ${isDarkMode ? 'text-yellow-400' : 'text-yellow-600'}`} />
          </div>
          <div>
            <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Pending</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
