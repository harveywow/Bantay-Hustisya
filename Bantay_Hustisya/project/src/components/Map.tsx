import React from 'react';
import { MapPin } from 'lucide-react';

interface MapProps {
  markers?: Array<{
    lat: number;
    lng: number;
    title: string;
  }>;
  onMarkerClick?: (marker: any) => void;
}

const Map: React.FC<MapProps> = ({ markers = [], onMarkerClick }) => {
  return (
    <div className="relative w-full h-full bg-gray-100 rounded-lg overflow-hidden">
      <div className="absolute inset-0 bg-blue-50 bg-opacity-50">
        {/* Simple map visualization */}
        <div className="absolute inset-0 grid grid-cols-8 grid-rows-8">
          {markers.map((marker, index) => (
            <div
              key={index}
              className="relative"
              style={{
                left: `${((marker.lng - 120.9) / 0.5) * 100}%`,
                top: `${((14.7 - marker.lat) / 0.5) * 100}%`,
              }}
              onClick={() => onMarkerClick && onMarkerClick(marker)}
            >
              <div className="absolute transform -translate-x-1/2 -translate-y-1/2">
                <div className="relative group cursor-pointer">
                  <MapPin className="h-6 w-6 text-red-500" />
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block">
                    <div className="bg-white px-2 py-1 rounded shadow-lg text-sm whitespace-nowrap">
                      {marker.title}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute bottom-4 right-4 bg-white p-2 rounded shadow text-sm">
        Interactive map visualization
      </div>
    </div>
  );
};

export default React.memo(Map);