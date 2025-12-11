import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

// استيراد MapComponent
import MapComponent from './MapComponent';

import { MapContainer, TileLayer, Marker, useMapEvents, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import LOGO_LIGHT from '../assets/logo-light.png'; 
import LOGO_DARK from '../assets/logo-dark.png'; 
import LOGO_WHITE from '../assets/logo-white.png'; 

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const PRIMARY_COLOR = '#004d26';
const LIGHT_BACKGROUND = '#ffffff';
const DARK_BACKGROUND = '#00331a'; 
const GOLD_COLOR = '#D4AF37'; 

// إعداد الشعارات لنافذة التحديد
const greenLogoIcon = new L.Icon({
    iconUrl: LOGO_LIGHT,
    iconSize: [40, 40], 
    iconAnchor: [20, 20],
    tooltipAnchor: [0, -10], 
    className: 'custom-marker-green'
});

const darkLogoIcon = new L.Icon({
    iconUrl: LOGO_DARK,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    tooltipAnchor: [0, -10], 
    className: 'custom-marker-dark'
});

// الدبوس الأخضر
const greenPinIcon = new L.Icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
    className: 'green-pin-filter'
});

const pinStyle = document.createElement("style");
pinStyle.innerHTML = `
  .green-pin-filter { filter: hue-rotate(240deg) saturate(1.5); } 
`;
document.head.appendChild(pinStyle);

function LocationPickerMap({ setPosition, position }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });
  return position ? <Marker position={position} icon={greenPinIcon} /> : null;
}

export default function Home({ token, onLogout, user }) {
  const { t, i18n } = useTranslation();
  
  const currentLang = i18n.language ? i18n.language.toUpperCase() : 'AR';
  const isRTL = i18n.language === 'ar';
  const isAdmin = user && user.isAdmin;
  
  const activeLangBtnBg = PRIMARY_COLOR; 
  const inactiveLangBtnBg = LIGHT_BACKGROUND; 
  const activeLangBtnColor = LIGHT_BACKGROUND; 
  const inactiveLangBtnColor = PRIMARY_COLOR;
  
  const pageBgColor = isRTL ? DARK_BACKGROUND : LIGHT_BACKGROUND;
  const pageTextColor = isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR; 
  const subduedPageTextColor = isRTL ? '#ccc' : '#666'; 
  const watermarkLogo = isRTL ? LOGO_WHITE : LOGO_LIGHT;
  const cardBg = isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR; 
  const cardTextColor = isRTL ? PRIMARY_COLOR : LIGHT_BACKGROUND; 
  const cardSubduedTextColor = isRTL ? '#555' : '#ccc';
  const inputBg = LIGHT_BACKGROUND; 
  const inputBorder = '#ccc'; 
  const inputTextColor = '#000'; 
  const focusBorder = isRTL ? PRIMARY_COLOR : LIGHT_BACKGROUND; 
  const headerLogo = isRTL ? LOGO_WHITE : LOGO_LIGHT;
  const submitBtnBg = isRTL ? PRIMARY_COLOR : LIGHT_BACKGROUND; 
  const submitBtnText = isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR; 
  const submitBtnShadow = isRTL ? '0 4px 12px rgba(0, 77, 38, 0.3)' : '0 4px 12px rgba(255, 255, 255, 0.2)'; 
  const cardWatermarkImg = isRTL ? LOGO_WHITE : LOGO_LIGHT;

  const [licenses, setLicenses] = useState([]);
  const [form, setForm] = useState({ name: '', national_id: '', activity: '', location: '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState('list');
  const [focusedInput, setFocusedInput] = useState(null); 
  const [hoveredLicense, setHoveredLicense] = useState(null); 
  const [viewingLicense, setViewingLicense] = useState(null);
  
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [pickedLocation, setPickedLocation] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const mapLocations = [
    { name: t('map.zoneA'), coords: [27.53, 41.69] }, 
    { name: t('map.zoneB'), coords: [27.52, 41.68] }  
  ];

  useEffect(() => {
    document.body.style.backgroundColor = pageBgColor;
    document.body.dir = isRTL ? 'rtl' : 'ltr';
    if (!token) { setLoading(false); setError(t('Authentication token is missing. Please log in again.')); return; };
    fetchLicenses();
    setActiveView(isAdmin ? 'list' : 'form');
    return () => { document.body.style.backgroundColor = LIGHT_BACKGROUND; }
  }, [token, isRTL, pageBgColor, isAdmin]); 

  // ✅ تم التعديل هنا: استبدال localhost برقم الـ IP حقك
  const fetchLicenses = async () => { setLoading(true); setError(''); try { const response = await axios.get('http://192.168.8.159:4000/api/licenses', { headers: { Authorization: `Bearer ${token}` } }); if (response.data.success) { setLicenses(response.data.items || []); } else { setError(t('Failed to fetch requests.')); } } catch (err) { setError(t('An error occurred')); if (err.response && (err.response.status === 401 || err.response.status === 403)) { onLogout(); } } finally { setLoading(false); } };
  
  // ✅ تم التعديل هنا أيضاً: استبدال localhost برقم الـ IP حقك
  const submit = async (e) => { e.preventDefault(); if (!/^\d{10}$/.test(form.national_id)) { setMsg(t('رقم الهوية يجب أن يتكون من 10 أرقام فقط')); return; } if (form.name.length < 3) { setMsg(t('اسم النشاط قصير جداً')); return; } setMsg(t('Request being sent...')); let licenseType = 'General Business License'; if (form.activity.toLowerCase().includes('restaurant') || form.activity.toLowerCase().includes('cafe') || form.activity.includes('مطعم') || form.activity.includes('مقهى')) { licenseType = 'Commercial License'; } else if (form.activity.toLowerCase().includes('food truck') || form.activity.includes('عربة')) { licenseType = 'Mobile Vendor License'; } const fd = new FormData(); fd.append('name', form.name); fd.append('national_id', form.national_id); fd.append('activity', form.activity); fd.append('location', form.location); fd.append('license_type', licenseType); 

  try { const res = await axios.post('http://192.168.8.159:4000/api/licenses', fd, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } }); if (res.data.success) { setMsg(`${t('Request created')} ${t(licenseType)}, ${t('Request number')}: ${res.data.id}`); setForm({ name:'', national_id:'', activity:'', location:''}); fetchLicenses(); setActiveView('list'); } else { setMsg(t('Request error') + ': ' + (res.data.error || 'Unknown error')); } } catch (err) { setMsg(t('Request error')); if (err.response && (err.response.status === 401 || err.response.status === 403)) { onLogout(); } } };
  
  const updateRequestStatus = async (licenseId, newStatus, currentComments) => { const commentInput = document.getElementById(`comment-${licenseId}`); const newComments = commentInput ? commentInput.value : currentComments; try { const response = await axios.patch(`http://localhost:4000/api/licenses/${licenseId}/status`, { status: newStatus, comments: newComments }, { headers: { Authorization: `Bearer ${token}` } }); if (response.data.success) { setLicenses(prevLicenses => prevLicenses.map(lic => lic.id === licenseId ? { ...lic, status: newStatus, comments: newComments } : lic)); } else { setError(t('Failed to update status:') + ' ' + response.data.message); } } catch (err) { setError(t('An error occurred')); if (err.response && (err.response.status === 401 || err.response.status === 403)) { onLogout(); } } };
  const handlePayment = async (licenseId) => { setMsg(t('Processing payment...')); setError(''); try { const response = await axios.post(`http://localhost:4000/api/licenses/${licenseId}/pay`, {}, { headers: { Authorization: `Bearer ${token}` } }); if (response.data.success) { setMsg(t('Payment successful! Status updated to Paid.')); setLicenses(prevLicenses => prevLicenses.map(lic => lic.id === licenseId ? { ...lic, status: 'Paid' } : lic )); } else { setError(t('Payment failed:') + ' ' + response.data.message); } } catch (err) { setError(t('An error occurred during payment simulation.')); if (err.response && (err.response.status === 401 || err.response.status === 403)) { onLogout(); } } };
  const toggleLanguage = (lang) => { i18n.changeLanguage(lang); };
  
  const confirmLocation = () => {
    if (pickedLocation) {
      setForm({ ...form, location: `${pickedLocation.lat.toFixed(5)}, ${pickedLocation.lng.toFixed(5)}` });
      setShowMapPicker(false);
    }
  };

  const filteredLicenses = licenses.filter(lic => {
    const matchesSearch = lic.name.toLowerCase().includes(searchQuery.toLowerCase()) || lic.id.toString().includes(searchQuery);
    const matchesFilter = filterStatus === 'All' || lic.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  if (loading && licenses.length === 0) { return <div style={{...styles(isRTL).loading, color: pageTextColor}}>{t('Loading...')}</div>; }
  if (error) { return <div style={styles(isRTL).errorContainer}><div style={{...styles(isRTL).error, color: isRTL ? LIGHT_BACKGROUND : 'red', backgroundColor: isRTL ? 'red' : '#ffebee'}}>{error} <button onClick={fetchLicenses} style={styles(isRTL).retryButton}>{t('Retry')}</button></div></div>; }

  return (
    <div style={{...styles(isRTL).dashboard, direction: isRTL ? 'rtl' : 'ltr', backgroundColor: pageBgColor, color: pageTextColor}}>
      
      <img src={watermarkLogo} style={styles(isRTL).watermark} alt="Watermark" />

      <div style={{...styles(isRTL).header, borderBottom: `2px solid ${pageTextColor}`}}>
         <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}> 
            <img src={headerLogo} style={{width: '50px', height: '50px'}} alt="Logo" />
            <div>
                <h2 style={{color: pageTextColor, margin: 0, fontSize: '1.5em'}}>{t('Welcome')}، {user?.username} {isAdmin ? `(${t('Admin')})` : ''}</h2> 
                <div style={{...styles(isRTL).subHeader, color: subduedPageTextColor}}>{t('User Dashboard')}</div> 
            </div>
         </div> 
         <div style={styles(isRTL).headerControls}> 
            <div style={styles(isRTL).langSwitchContainer}> 
              <button onClick={() => toggleLanguage('ar')} style={{ ...styles(isRTL).langButton, background: currentLang === 'AR' ? activeLangBtnBg : inactiveLangBtnBg, color: currentLang === 'AR' ? activeLangBtnColor : inactiveLangBtnColor }}>AR</button> 
              <button onClick={() => toggleLanguage('en')} style={{ ...styles(isRTL).langButton, background: currentLang === 'EN' ? activeLangBtnBg : inactiveLangBtnBg, color: currentLang === 'EN' ? activeLangBtnColor : inactiveLangBtnColor }}>EN</button> 
            </div> 
            <button onClick={onLogout} style={{...styles(isRTL).logoutButton, background: pageTextColor, color: pageBgColor}}>{t('Logout')}</button> 
         </div>
      </div>

      <nav style={{...styles(isRTL).navbar, borderBottom: `1px solid ${isRTL ? '#555' : '#eee'}`}}>
         <button style={{...(activeView === 'list' ? styles(isRTL).navButtonActive : styles(isRTL).navButton)}} onClick={() => setActiveView('list')}>{isAdmin ? t('All Requests') : t('My Requests')}</button>
         {!isAdmin && (<button style={{...(activeView === 'form' ? styles(isRTL).navButtonActive : styles(isRTL).navButton)}} onClick={() => setActiveView('form')}>{t('New License Request')}</button>)}
         <button style={{...(activeView === 'map' ? styles(isRTL).navButtonActive : styles(isRTL).navButton)}} onClick={() => setActiveView('map')}>{t('Available Zones Map')}</button>
      </nav>

      <main style={styles(isRTL).mainContentArea}>
        {activeView === 'form' && !isAdmin && ( 
          <div style={{...styles(isRTL).contentSection, backgroundColor: cardBg}}> 
            <h3 style={{color: cardTextColor, textAlign: 'center'}}>{t('License Request Form')}</h3> 
            <form onSubmit={submit} style={styles(isRTL).form}> 
              <input placeholder={t('Activity Name')} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} style={{...styles(isRTL).input, background: inputBg, color: inputTextColor, borderColor: focusedInput === 'name' ? focusBorder : inputBorder}} /> 
              <input placeholder={t('National ID')} value={form.national_id} maxLength={10} onChange={e => { if (/^\d*$/.test(e.target.value)) setForm({...form, national_id: e.target.value}); }} style={{...styles(isRTL).input, background: inputBg, color: inputTextColor, borderColor: focusedInput === 'national_id' ? focusBorder : inputBorder}} /> 
              <input placeholder={t('Activity Type')} value={form.activity} onChange={e=>setForm({...form,activity:e.target.value})} style={{...styles(isRTL).input, background: inputBg, color: inputTextColor, borderColor: focusedInput === 'activity' ? focusBorder : inputBorder}} /> 
              
              <div style={{position: 'relative', display: 'flex', alignItems: 'center'}}>
                <input placeholder={t('Location or Coordinates')} value={form.location} onChange={e=>setForm({...form,location:e.target.value})} style={{...styles(isRTL).input, background: inputBg, color: inputTextColor, borderColor: focusedInput === 'location' ? focusBorder : inputBorder, paddingRight: isRTL ? '10px' : '40px', paddingLeft: isRTL ? '40px' : '10px'}} />
                <button type="button" onClick={() => setShowMapPicker(true)} style={{position: 'absolute', left: isRTL ? '10px' : 'auto', right: isRTL ? 'auto' : '10px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2em'}}>📍</button>
              </div>

              <button type="submit" style={{...styles(isRTL).submitButton, backgroundColor: submitBtnBg, color: submitBtnText, boxShadow: submitBtnShadow}}>{t('Submit Request')}</button> 
            </form>
            {msg && <div style={{marginTop:12, color: msg.includes(t('error')) ? 'red' : 'green'}}>{msg}</div>} 
          </div> 
        )}
        
        {activeView === 'list' && ( 
          <div style={{...styles(isRTL).contentSection, backgroundColor: cardBg}}> 
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '10px'}}>
                <h3 style={{color: cardTextColor, margin: 0}}>{isAdmin ? t('All Requests') : t('My Requests')}</h3>
                <div style={{display: 'flex', gap: '10px'}}>
                    <input type="text" placeholder={t('Search...')} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{padding: '8px', borderRadius: '20px', border: '1px solid #ccc', outline: 'none', width: '180px'}} />
                    <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{padding: '8px', borderRadius: '20px', border: '1px solid #ccc', outline: 'none', cursor: 'pointer'}}>
                        <option value="All">{t('All')}</option><option value="Pending">{t('Pending')}</option><option value="Under Review">{t('Under Review')}</option><option value="Approved">{t('Approved')}</option><option value="Paid">{t('Paid')}</option><option value="Rejected">{t('Rejected')}</option>
                    </select>
                </div>
            </div>
            {filteredLicenses.length === 0 ? ( <div style={{...styles(isRTL).noRequests, color: cardSubduedTextColor}}>{t('No requests yet')}</div> ) : ( 
              <ul style={styles(isRTL).licenseList}> 
                {filteredLicenses.map(lic => (
                  <li key={lic.id} style={{...styles(isRTL).licenseItem, borderBottom: `1px solid ${isRTL ? inputBorder : 'rgba(255,255,255,0.2)'}`, backgroundColor: hoveredLicense === lic.id ? (isRTL ? '#f9f9f9' : 'rgba(255, 255, 255, 0.1)') : 'transparent'}} onMouseEnter={() => setHoveredLicense(lic.id)} onMouseLeave={() => setHoveredLicense(null)}> 
                    <div style={styles(isRTL).licenseHeader}> 
                      <span style={{...styles(isRTL).licenseName, color: cardTextColor}}>{lic.name} ({t('Request number')}: {lic.id})</span> 
                      <span style={getStatusStyle(lic.status)}>{t(lic.status)}</span> 
                    </div> 
                    <div style={{...styles(isRTL).licenseDetails, color: cardSubduedTextColor}}> 
                      {isAdmin && <span><strong>{t('User')}:</strong> {lic.username} (ID: {lic.user_id})</span>} 
                      
                      <span><strong>{t('Activity Type')}:</strong> {t(lic.activity)}</span> 
                      <span><strong>{t('License Type')}:</strong> {t(lic.license_type)}</span>
                      
                      {lic.location && <span><strong>{t('Location')}:</strong> {lic.location}</span>}
                      {lic.created_at && <span><strong>{t('Created At')}:</strong> {new Date(lic.created_at).toLocaleString(isRTL ? 'ar-SA' : 'en-US')}</span>}
                    </div> 
                    {lic.comments && (<div style={{...styles(isRTL).commentsDisplay, borderLeftColor: cardTextColor, background: isRTL ? '#f9f9f9' : 'rgba(255, 255, 255, 0.1)', color: isRTL ? '#444' : '#f0f0f0'}}><strong>{t('Admin Comments')}:</strong> {lic.comments}</div>)}
                    {!isAdmin && lic.status === 'Approved' && ( <button onClick={() => handlePayment(lic.id)} style={styles(isRTL).payButton}> {t('Pay Fees')} </button> )}
                    {lic.status === 'Paid' && ( <button onClick={() => setViewingLicense(lic)} style={{...styles(isRTL).payButton, backgroundColor: GOLD_COLOR, color: PRIMARY_COLOR, marginLeft: isRTL ? 0 : 10, marginRight: isRTL ? 10 : 0}}> {t('View Digital License')} </button> )}
                    {isAdmin && ( 
                      <div style={{...styles(isRTL).adminControls, borderTop: `1px solid ${isRTL ? inputBorder : 'rgba(255,255,255,0.2)'}`}}> 
                        <select value={lic.status} onChange={(e) => updateRequestStatus(lic.id, e.target.value, lic.comments)} style={{...styles(isRTL).statusSelect, background: inputBg, color: inputTextColor, borderColor: inputBorder}}> 
                          <option value="Pending">{t('Pending')}</option><option value="Under Review">{t('Under Review')}</option><option value="Approved">{t('Approved')}</option><option value="Rejected">{t('Rejected')}</option><option value="Paid">{t('Paid')}</option> 
                        </select> 
                        <textarea id={`comment-${lic.id}`} placeholder={t('Add/Edit Comments')} defaultValue={lic.comments || ''} style={{...styles(isRTL).commentTextarea, background: inputBg, color: inputTextColor, borderColor: inputBorder}} /> 
                        <button onClick={() => updateRequestStatus(lic.id, lic.status, document.getElementById(`comment-${lic.id}`).value)} style={styles(isRTL).saveButton}> {t('Save Changes')} </button> 
                      </div> 
                    )}
                  </li> 
                ))} 
              </ul> 
            )} 
          </div> 
        )}
        
        {activeView === 'map' && ( 
          <div style={{...styles(isRTL).contentSection, backgroundColor: cardBg}}> 
            <h3 style={{color: cardTextColor, textAlign: 'center'}}>{t('Available Zones Map')}</h3> 
            <MapComponent locations={mapLocations} myLicenses={licenses} isRTL={isRTL} /> 
          </div> 
        )}
      </main>

      {showMapPicker && (
        <div style={styles(isRTL).modalOverlay}>
            <div style={{background: 'white', padding: '20px', borderRadius: '15px', width: '90%', maxWidth: '500px', textAlign: 'center'}}>
                <h3 style={{color: PRIMARY_COLOR, marginBottom: '15px'}}>{isRTL ? 'تحديد موقع النشاط' : 'Select Activity Location'}</h3>
                <div style={{height: '300px', width: '100%', borderRadius: '10px', overflow: 'hidden', border: '2px solid #ddd', direction: 'ltr'}}>
                    <MapContainer center={[27.5219, 41.6961]} zoom={12} style={{ height: '100%', width: '100%' }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
                        {mapLocations.map((loc, idx) => ( <Marker key={`p-zone-${idx}`} position={loc.coords} icon={greenLogoIcon}> <Tooltip direction="top" offset={[0, -10]} opacity={1}><div style={{direction: isRTL ? 'rtl' : 'ltr', textAlign: 'center'}}>{isRTL ? loc.name : t(loc.name)}<br/><span style={{color:'green', fontSize:'0.9em'}}>{t('Available')}</span></div></Tooltip> </Marker> ))}
                        {licenses.filter(l => l.status === 'Paid').map((lic) => { 
                            let coords = null; 
                            if (lic.location && lic.location.includes(',')) { coords = lic.location.split(',').map(Number); } 
                            else if (lic.name.includes("العتمة")) { coords = [27.5230, 41.6980]; } 
                            if (!coords || coords.length !== 2) return null; 
                            return ( <Marker key={`p-lic-${lic.id}`} position={coords} icon={darkLogoIcon}> <Tooltip direction="top" offset={[0, -10]} opacity={1}> <div style={{direction: isRTL ? 'rtl' : 'ltr', textAlign: 'center'}}>{lic.name}<br/><span style={{color:'red', fontSize:'0.9em'}}>{t('Reserved')}</span></div> </Tooltip> </Marker> ); 
                        })}
                        <LocationPickerMap setPosition={setPickedLocation} position={pickedLocation} />
                    </MapContainer>
                </div>
                <div style={{marginTop: '15px', display: 'flex', gap: '10px', justifyContent: 'center'}}>
                    <button onClick={confirmLocation} disabled={!pickedLocation} style={{...styles(isRTL).saveButton, opacity: pickedLocation ? 1 : 0.5}}>{t('Save Changes')}</button>
                    <button onClick={() => setShowMapPicker(false)} style={{...styles(isRTL).closeButton, marginTop: 0, padding: '8px 20px'}}>{t('Close')}</button>
                </div>
            </div>
        </div>
      )}

      {viewingLicense && (
        <div style={styles(isRTL).modalOverlay}>
            <div style={styles(isRTL).digitalCard}>
                <img src={cardWatermarkImg} alt="Watermark" style={styles(isRTL).cardWatermark} />
                <div style={{position: 'relative', zIndex: 2}}>
                    <div style={styles(isRTL).cardHeader}>
                        <img src={cardWatermarkImg} alt="Logo" style={{ width: 45 }} />
                        <span style={{fontWeight: 'bold', fontSize: '1.2em', letterSpacing: '1px'}}>{t('Smart License')}</span>
                    </div>
                    <div style={styles(isRTL).cardBody}>
                        {/* النص الكبير للاسم */}
                        <h2 style={{margin: '40px 0 20px 0', fontSize: '2em', fontWeight: 'bold'}}>
                            {viewingLicense.name}
                        </h2>
                        
                        {/* نص وثيقة رسمية */}
                        <p style={{margin: '5px 0', fontSize: '1.2em', opacity: 0.9, letterSpacing: '0.5px'}}>
                            {t('Official Document')}
                        </p>
                        
                        {/* نص المقهى العتمة فقط كما طلبت */}
                        <p style={{marginTop: '20px', fontSize: '1.2em', fontWeight: 'bold', color: GOLD_COLOR}}>
                           (للمقهى العتمة فقط)
                        </p>
                        
                        {/* تم حذف الباركود نهائياً */}
                    </div>
                </div>
                <button onClick={() => setViewingLicense(null)} style={styles(isRTL).closeButton}>{t('Close')}</button>
            </div>
        </div>
      )}
      
      <footer style={styles(isRTL).footer}> <p style={{margin: 0}}>{t('footer.copyright')}</p> </footer>
    </div>
  );
}

// ... الستايلات كما هي ...
const getStatusStyle = (status) => { 
  let color, bColor; 
  switch(status){ 
    case 'Approved': case 'Paid': color = '#28a745'; bColor = '#e6f7ec'; break; 
    case 'Rejected': color = '#d93025'; bColor = '#ffebee'; break; 
    case 'Under Review': color = '#D2691E'; bColor = '#fff7e6'; break; 
    default: color = '#5f6368'; bColor = '#f5f5f5'; break; 
  } 
  return { color: color, backgroundColor: bColor, fontWeight:'bold', fontSize:'0.9em', textTransform:'uppercase', padding: '4px 10px', borderRadius: '16px' };
};

const styles = (isRTL) => ({
    dashboard: { fontFamily: 'Arial, sans-serif', padding: 24, backgroundColor: isRTL ? DARK_BACKGROUND : LIGHT_BACKGROUND, minHeight: '100vh', position: 'relative', overflow: 'hidden', color: isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR },
    watermark: { position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '80vw', height: 'auto', opacity: isRTL ? 0.12 : 0.15, zIndex: 0, pointerEvents: 'none' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingBottom: 10, borderBottom: `2px solid ${isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR}`, position: 'relative', zIndex: 1 },
    navbar: { display: 'flex', gap: '10px', marginBottom: '25px', paddingBottom: '10px', borderBottom: `1px solid ${isRTL ? '#555' : '#eee'}`, position: 'relative', zIndex: 1 },
    mainContentArea: { position: 'relative', zIndex: 1 },
    subHeader: { fontSize: 13, color: isRTL ? '#ccc' : '#666' },
    headerControls: { display: 'flex', gap: 12, alignItems: 'center' },
    langSwitchContainer: { display:'flex', background: LIGHT_BACKGROUND, borderRadius:6, padding:2, boxShadow:'0 1px 4px rgba(0,0,0,0.08)' },
    langButton: { fontWeight:600, border:'none', padding:'6px 12px', borderRadius:4, cursor:'pointer', fontSize:14, transition: 'all 0.2s ease' },
    logoutButton: { padding: '8px 15px', border: 'none', borderRadius: 6, cursor: 'pointer' },
    navButton: { padding: '10px 18px', border: `1px solid ${isRTL ? '#888' : '#ddd'}`, borderRadius: '20px', background: 'transparent', color: isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR, cursor: 'pointer', fontSize: '14px', fontWeight: '500', transition: 'all 0.1s ease' },
    navButtonActive: { padding: '10px 18px', border: `1px solid ${isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR}`, borderRadius: '20px', background: isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR, color: isRTL ? PRIMARY_COLOR : LIGHT_BACKGROUND, cursor: 'pointer', fontSize: '14px', fontWeight: '500', transition: 'all 0.1s ease', boxShadow: `0 4px 10px ${isRTL ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 77, 38, 0.2)'}` },
    contentSection: { padding: '25px', borderRadius: '8px', boxShadow: '0 6px 20px rgba(0,0,0,0.05)', marginBottom: '20px', maxWidth: '450px', margin: '0 auto' },
    form: { display: 'grid', gap: 12, marginTop: 15 },
    input: { padding: '12px 14px', border: '1px solid #ccc', borderRadius: 6, fontSize: 14, background: LIGHT_BACKGROUND, color: '#000', width: '100%', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s' }, 
    submitButton: { padding: 14, borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 15, fontWeight: 'bold', marginTop: 5, transition: 'all 0.1s ease-in-out' },
    noRequests: { fontSize: 14, color: '#666', textAlign: 'center', padding: '20px 0' },
    licenseList: { listStyle: 'none', padding: 0, margin: 0 },
    licenseItem: { padding: '18px 0', marginBottom: 12, transition: 'background-color 0.2s ease', borderRadius: '8px', paddingLeft: isRTL ? 0 : '10px', paddingRight: isRTL ? '10px' : 0 },
    licenseHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    licenseName: { fontWeight: 700, fontSize: '1.1em' },
    licenseDetails: { fontSize: 14, display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 10 },
    commentsDisplay: { marginTop: 10, fontSize: '0.95em', fontStyle: 'italic', padding: '8px 12px', borderRadius: '4px' },
    adminControls: { marginTop: 15, paddingTop: 15, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' },
    statusSelect: { padding: '8px 12px', borderRadius: 4, fontSize: 13, background: LIGHT_BACKGROUND, color: '#000', borderColor: '#ccc', transition: 'border-color 0.2s, box-shadow 0.2s' }, 
    commentTextarea: { flexGrow: 1, padding: '8px 12px', borderRadius: 4, fontSize: 13, minHeight: 40, resize: 'vertical', background: LIGHT_BACKGROUND, color: '#000', borderColor: '#ccc', boxSizing: 'border-box', transition: 'border-color 0.2s, box-shadow 0.2s' }, 
    saveButton: { padding: '8px 15px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 13 },
    payButton: { marginTop: '10px', padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', alignSelf: isRTL ? 'flex-end' : 'flex-start', },
    
    // ستايلات البطاقة الرقمية
    modalOverlay: { position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.7)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' },
    digitalCard: { background: isRTL ? PRIMARY_COLOR : LIGHT_BACKGROUND, color: isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR, width: '340px', borderRadius: '20px', padding: '25px', textAlign: 'center', border: `3px solid ${GOLD_COLOR}`, boxShadow: isRTL ? '0 20px 50px rgba(0,0,0,0.5)' : '0 20px 50px rgba(0, 77, 38, 0.3)', position: 'relative', overflow: 'hidden' },
    cardWatermark: { position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '700px', opacity: isRTL ? 0.08 : 0.1, zIndex: 1, pointerEvents: 'none' },
    cardHeader: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, borderBottom: `1px solid ${isRTL ? 'rgba(255,255,255,0.2)' : 'rgba(0,77,38,0.2)'}`, paddingBottom: 15, marginBottom: 15 },
    cardBody: { padding: '10px 0' },
    qrContainer: { margin: '20px auto', padding: '12px', display: 'inline-block', background: isRTL ? 'rgba(255,255,255,0.1)' : 'rgba(0,77,38,0.05)', borderRadius: '12px', border: `1px solid ${GOLD_COLOR}` },
    closeButton: { marginTop: 20, padding: '10px 30px', background: isRTL ? LIGHT_BACKGROUND : PRIMARY_COLOR, color: isRTL ? PRIMARY_COLOR : LIGHT_BACKGROUND, border: 'none', borderRadius: '25px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1em', boxShadow: '0 5px 15px rgba(0,0,0,0.2)' },

    loading: { textAlign: 'center', padding: 50, fontSize: '1.2em' },
    errorContainer: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh'},
    error: { padding: '25px 40px', fontSize: '1.1em', borderRadius: 8, textAlign: 'center' },
    retryButton: { marginLeft: 15, padding: '5px 10px', cursor: 'pointer'},
    footer: { textAlign: 'center', padding: '20px 0 10px 0', marginTop: '30px', fontSize: '0.9em', borderTop: `1px solid ${isRTL ? '#555' : '#eee'}`, color: isRTL ? '#ccc' : '#666' }
});