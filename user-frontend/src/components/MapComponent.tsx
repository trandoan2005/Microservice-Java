import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Facility {
    id: number;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
    distance?: number;
    phoneContact?: string;
    openTime?: string;
    closeTime?: string;
}

interface MapComponentProps {
    facilities: Facility[];
    userLocation: { lat: number; lng: number } | null;
    highlightRadius?: number; // km - highlight circle around user
}

const ChangeView: React.FC<{ center: [number, number]; zoom?: number }> = ({ center, zoom = 13 }) => {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.setView(center, zoom);
        }
    }, [center, map, zoom]);
    return null;
};

const MapComponent: React.FC<MapComponentProps> = ({ facilities, userLocation, highlightRadius = 5 }) => {

    const defaultCenter: [number, number] = [10.762622, 106.660172];
    const mapCenter: [number, number] = userLocation 
        ? [userLocation.lat, userLocation.lng] 
        : defaultCenter;

    // Custom Icon cho Người dùng
    const userIcon = L.divIcon({
        html: `
            <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 20px; height: 20px;">
                <div style="position: absolute; width: 100%; height: 100%; background: #3b82f6; border-radius: 50%; opacity: 0.4; transform: scale(1.8); animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
                <div style="position: relative; width: 14px; height: 14px; background: #2563eb; border: 2.5px solid white; border-radius: 50%; box-shadow: 0 0 10px rgba(37, 99, 235, 0.8);"></div>
            </div>
            <style>
                @keyframes ping {
                    75%, 100% { transform: scale(2.5); opacity: 0; }
                }
            </style>
        `,
        className: 'user-gps-marker',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });

    // Tạo icon động dựa trên khoảng cách
    const createFacilityIcon = (distance?: number) => {
        const isNearby = distance && distance <= highlightRadius;
        const bgColor = isNearby 
            ? 'linear-gradient(135deg, #10b981, #059669)' 
            : 'linear-gradient(135deg, #ef4444, #b91c1c)';
        
        const distanceLabel = distance 
            ? `<div style="position: absolute; top: -20px; background: ${isNearby ? '#d1fae5' : '#fee2e2'}; color: ${isNearby ? '#065f46' : '#991b1b'}; padding: 2px 6px; border-radius: 6px; font-size: 10px; font-weight: 700; white-space: nowrap;">${distance.toFixed(1)}km</div>`
            : '';

        return L.divIcon({
            html: `
                <div style="position: relative;">
                    ${distanceLabel}
                    <div style="
                        display: flex; 
                        align-items: center; 
                        justify-content: center; 
                        width: 36px; 
                        height: 36px; 
                        background: ${bgColor}; 
                        border-radius: 50%; 
                        border: 2px solid white; 
                        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
                    ">
                        <span style="font-size: 18px;">⚽</span>
                    </div>
                </div>
            `,
            className: 'facility-map-marker',
            iconSize: [36, 36],
            iconAnchor: [18, 18],
            popupAnchor: [0, -18]
        });
    };

    return (
        <div style={{ 
            height: '500px', 
            width: '100%', 
            borderRadius: '32px', 
            overflow: 'hidden', 
            boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
            border: '1px solid var(--border)',
            position: 'relative',
            zIndex: 10
        }}>
            <MapContainer
                center={mapCenter}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
                scrollWheelZoom={true}
            >
                <ChangeView center={mapCenter} />
                
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Vòng tròn highlight quanh vị trí người dùng (sân trong vòng này sẽ gần) */}
                {userLocation && (
                    <Circle
                        center={[userLocation.lat, userLocation.lng]}
                        radius={highlightRadius * 1000} // Convert km to meters
                        pathOptions={{
                            color: '#10b981',
                            weight: 2,
                            opacity: 0.2,
                            fillColor: '#10b981',
                            fillOpacity: 0.05,
                            dashArray: '5, 5'
                        }}
                    />
                )}

                {/* Vị trí hiện tại của người dùng */}
                {userLocation && (
                    <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
                        <Popup>
                            <div style={{ textAlign: 'center', fontWeight: 'bold', color: '#2563eb' }}>
                                📍 Vị trí hiện tại của bạn
                            </div>
                        </Popup>
                    </Marker>
                )}

                {/* Các cơ sở sân thể thao */}
                {facilities.map((facility) => (
                    facility.latitude && facility.longitude && (
                        <Marker 
                            key={facility.id} 
                            position={[facility.latitude, facility.longitude]} 
                            icon={createFacilityIcon(facility.distance)}
                        >
                            <Popup>
                                <div style={{ padding: '12px', maxWidth: '240px', fontFamily: 'system-ui' }}>
                                    <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', fontWeight: 800, color: '#1f2937' }}>
                                        {facility.name}
                                    </h4>
                                    
                                    <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#64748b', lineHeight: '1.4' }}>
                                        📍 {facility.address}
                                    </p>

                                    {facility.distance !== undefined && (
                                        <div style={{ 
                                            background: facility.distance <= highlightRadius ? '#ecfdf5' : '#fef2f2',
                                            padding: '6px 10px',
                                            borderRadius: '8px',
                                            fontSize: '11px',
                                            fontWeight: 700,
                                            color: facility.distance <= highlightRadius ? '#065f46' : '#991b1b',
                                            marginBottom: '10px',
                                            border: `1px solid ${facility.distance <= highlightRadius ? '#a7f3d0' : '#fecaca'}`
                                        }}>
                                            📏 Cách bạn: <strong>{facility.distance.toFixed(1)} km</strong>
                                        </div>
                                    )}

                                    {facility.openTime && facility.closeTime && (
                                        <p style={{ margin: '0 0 6px 0', fontSize: '11px', color: '#64748b' }}>
                                            🕐 {facility.openTime} - {facility.closeTime}
                                        </p>
                                    )}

                                    {facility.phoneContact && (
                                        <p style={{ margin: '0 0 10px 0', fontSize: '11px', color: '#64748b' }}>
                                            📞 {facility.phoneContact}
                                        </p>
                                    )}
                                    
                                    <button 
                                        style={{ 
                                            width: '100%',
                                            padding: '8px 12px', 
                                            background: 'linear-gradient(135deg, #6366f1, #4f46e5)', 
                                            color: 'white', 
                                            border: 'none', 
                                            borderRadius: '8px',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            fontSize: '11px',
                                            boxShadow: '0 4px 10px rgba(99, 102, 241, 0.3)'
                                        }}
                                        onClick={() => window.location.href = `/complexes/${facility.id}`}
                                    >
                                        ➜ Xem Danh Sách Sân
                                    </button>
                                </div>
                            </Popup>
                        </Marker>
                    )
                ))}
            </MapContainer>
        </div>
    );
};

export default MapComponent;
