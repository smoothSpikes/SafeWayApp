
import React from 'react';
import { IncidentType, ReportStatus, IncidentReport, EmergencyContact } from './types';
import { AlertTriangle, MapPin, Wind, CloudRain, Snowflake, ShieldAlert, Navigation } from 'lucide-react';

// Fès-Meknès Region Coordinates (Approx)
// Fès: 34.033, -5.000
// Meknès: 33.893, -5.547

export const MOCK_REPORTS: IncidentReport[] = [
  {
    id: '1',
    type: IncidentType.ROAD_CLOSURE,
    description: 'Avenue Hassan II blocked near Fès-Meknès highway entrance.',
    location: { lat: 34.033, lng: -5.000 },
    timestamp: Date.now() - 3600000,
    reporterId: 'user_1',
    status: ReportStatus.VERIFIED,
    confirmations: 4,
    isVerified: true,
  },
  {
    id: '2',
    type: IncidentType.FLOODING,
    description: 'Critical flooding in Meknès city center. Multiple reports verified.',
    location: { lat: 33.893, lng: -5.547 },
    timestamp: Date.now() - 7200000,
    reporterId: 'user_2',
    status: ReportStatus.VERIFIED,
    confirmations: 12, // Triggers Danger Zone (> 5)
    isVerified: true,
  },
  {
    id: '3',
    type: IncidentType.ACCIDENT,
    description: 'Collision at Route d\'Ifrane intersection. Road partially obstructed.',
    location: { lat: 33.950, lng: -5.200 },
    timestamp: Date.now() - 1500000,
    reporterId: 'user_3',
    status: ReportStatus.PENDING,
    confirmations: 2,
    isVerified: false,
  },
  {
    id: '4',
    type: IncidentType.HEAVY_SNOW,
    description: 'Blizzard conditions on N13 heading to Ifrane. Visibility less than 10m.',
    location: { lat: 33.533, lng: -5.100 },
    timestamp: Date.now() - 500000,
    reporterId: 'user_4',
    status: ReportStatus.VERIFIED,
    confirmations: 7, // Triggers Danger Zone (> 5)
    isVerified: true,
  }
];

export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  { name: 'Ambulance (Fès)', phone: '150', type: 'Medical' },
  { name: 'Police Secours', phone: '190', type: 'Police' },
  { name: 'Gendarmerie Royale', phone: '177', type: 'Police' },
  { name: 'Protection Civile', phone: '150', type: 'Fire' }
];

export const getIncidentIcon = (type: IncidentType) => {
  switch (type) {
    case IncidentType.ROAD_CLOSURE: return <ShieldAlert className="w-5 h-5 text-red-500" />;
    case IncidentType.HEAVY_SNOW: return <Snowflake className="w-5 h-5 text-blue-400" />;
    case IncidentType.FLOODING: return <CloudRain className="w-5 h-5 text-blue-600" />;
    case IncidentType.ICY_ROADS: return <Wind className="w-5 h-5 text-cyan-500" />;
    default: return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
  }
};
