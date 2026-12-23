import React from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

export const googleMapsKey: string = import.meta.env.VITE_GOOGLE_MAPS_KEY || '';

const containerStyle = {
  width: '100%',
  height: '100%'
};

const defaultCenter = {
  lat: 14.5995, // Manila coordinates
  lng: 120.9842
};

type MapMarker = {
  lat: number;
  lng: number;
  title: string;
};

interface MapProps {
  markers?: MapMarker[];
  onMarkerClick?: (marker: MapMarker) => void;
}

const Map: React.FC<MapProps> = ({ markers = [], onMarkerClick }) => {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: googleMapsKey
  });

  return isLoaded ? (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={defaultCenter}
      zoom={12}
    >
      {markers.map((marker, index) => (
        <Marker
          key={index}
          position={{ lat: marker.lat, lng: marker.lng }}
          title={marker.title}
          onClick={() => onMarkerClick && onMarkerClick(marker)}
        />
      ))}
    </GoogleMap>
  ) : <div>Loading...</div>;
};

export default React.memo(Map);