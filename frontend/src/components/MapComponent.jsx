import React from 'react';
import { MapContainer, TileLayer, Marker, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useTranslation } from 'react-i18next';

import LOGO_LIGHT from '../assets/logo-light.png'; 
import LOGO_DARK from '../assets/logo-dark.png';  

// إعداد الشعارات (وزنية -20 ممتازة إذا الخريطة LTR)
const greenLogoIcon = new L.Icon({
    iconUrl: LOGO_LIGHT,
    iconSize: [60, 60],
    iconAnchor: [30, 30],
    tooltipAnchor: [0, -20], 
    className: 'custom-marker-green'
});

const darkLogoIcon = new L.Icon({
    iconUrl: LOGO_DARK,
    iconSize: [60, 60],
    iconAnchor: [30, 30],
    tooltipAnchor: [0, -20],
    className: 'custom-marker-dark'
});

export default function MapComponent({ locations, myLicenses, isRTL }) {
  const { t } = useTranslation();
  const unifiedGrayColor = '#555'; 

  return (
    <div style={{width: '100%'}}>
        {/* ✅✅✅ التعديل الأهم: إجبار الخريطة تكون LTR دائماً ✅✅✅ */}
        <div style={{ height: '500px', width: '100%', borderRadius: '15px', overflow: 'hidden', border: '2px solid #D4AF37', position: 'relative', zIndex: 0, direction: 'ltr' }}>
            <MapContainer center={[27.5219, 41.6961]} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap' />

                {/* 1. المناطق المتاحة */}
                {locations && locations.map((loc, idx) => (
                <Marker key={`zone-${idx}`} position={loc.coords} icon={greenLogoIcon}>
                    <Tooltip direction="top" opacity={1}>
                        {/* ✅✅✅ النص يرجع عربي هنا ✅✅✅ */}
                        <div style={{textAlign: 'center', color: unifiedGrayColor, direction: isRTL ? 'rtl' : 'ltr'}}>
                            <strong>{isRTL ? loc.name : t(loc.name)}</strong><br/>
                            <span style={{fontSize:'0.85em', fontWeight:'bold'}}>
                                {isRTL ? "متاح (غير محجوز)" : "Available (Not Reserved)"}
                            </span>
                        </div>
                    </Tooltip>
                </Marker>
                ))}

                {/* 2. المحلات */}
                {myLicenses && myLicenses.map((lic) => {
                    let coords = null;
                    if (lic.name.includes("العتمة") && lic.status === 'Paid') { coords = [27.5230, 41.6980]; } 
                    else if (lic.location && lic.location.includes(',')) { coords = lic.location.split(',').map(Number); }
                    
                    if (!coords || coords.length !== 2) return null;

                    const iconToUse = lic.status === 'Paid' ? darkLogoIcon : greenLogoIcon;
                    
                    const statusText = lic.status === 'Paid' 
                        ? (isRTL ? "غير متاح (محجوز)" : "Unavailable (Reserved)") 
                        : (isRTL ? "متاح (تحت الإجراء)" : "Available (Processing)");
                    
                    return (
                        <Marker key={`lic-${lic.id}`} position={coords} icon={iconToUse}>
                            <Tooltip direction="top" opacity={1}>
                                {/* ✅✅✅ النص يرجع عربي هنا ✅✅✅ */}
                                <div style={{textAlign: 'center', color: unifiedGrayColor, direction: isRTL ? 'rtl' : 'ltr'}}>
                                    <strong>{lic.name}</strong><br/>
                                    <span style={{fontSize:'0.85em', fontWeight:'bold'}}>
                                        {statusText}
                                    </span>
                                </div>
                            </Tooltip>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>

        {/* الشرح (Legend) */}
        <div style={{
            marginTop: '15px', 
            display: 'flex', 
            justifyContent: 'center', 
            gap: '30px', 
            background: '#f9f9f9', 
            padding: '10px', 
            borderRadius: '10px',
            border: '1px solid #ddd',
            color: unifiedGrayColor,
            // هذا خارج الخريطة، نخليه يتبع لغة الصفحة
            direction: isRTL ? 'rtl' : 'ltr'
        }}>
            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                <img src={LOGO_LIGHT} alt="Available" style={{width: '40px'}} />
                <span style={{fontWeight: 'bold', fontSize: '0.9em'}}>
                    {isRTL ? "متاح (غير محجوز)" : "Available (Not Reserved)"}
                </span>
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
                <img src={LOGO_DARK} alt="Unavailable" style={{width: '40px'}} />
                <span style={{fontWeight: 'bold', fontSize: '0.9em'}}>
                    {isRTL ? "غير متاح (محجوز)" : "Unavailable (Reserved)"}
                </span>
            </div>
        </div>
    </div>
  );
}