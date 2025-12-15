import React, {useEffect, useState} from 'react'
import Splash from './components/Splash'
import Login from './components/Login'
import Home from './components/Home'
import axios from 'axios'
import { useTranslation } from 'react-i18next'
import LanguageSwitcher from './components/LanguageSwitcher' 

// ⬅️ استيراد الشعارات
import LOGO_LIGHT from './assets/logo-light.png'; // الشعار الأخضر
import LOGO_WHITE from './assets/logo-white.png'; // ✅✅ الشعار الأبيض الجديد

// --- الألوان ---
const PRIMARY_COLOR = '#004d26'; 
const DARK_BACKGROUND = '#00331a';
const LIGHT_BACKGROUND = '#ffffff';
const SPLASH_BACKGROUND = '#f4f7f9';

export default function App(){
  const { t, i18n } = useTranslation(); 
  const [stage, setStage] = useState('splash')
  const [token, setToken] = useState(localStorage.getItem('token') || null)
  const [user, setUser] = useState(null)
//الرابط الجديد
 useEffect(()=>{
    if (token) { 
      axios.get('https://my-smart-license.onrender.com/api/me', { headers: { Authorization: 'Bearer ' + token } })
        .then(r=>{ setUser(r.data.user); setStage('home') })
        .catch(()=>{ setToken(null); localStorage.removeItem('token'); setStage('login') })
    } 
  }, [token])

  const onLogin = (token, user) => {
    setToken(token); localStorage.setItem('token', token); setUser(user); setStage('home')
  } 

  const onLogout = () => {
    setToken(null); localStorage.removeItem('token'); setUser(null); setStage('login')
  }
  
  const handleSplashComplete = () => {
    setStage('login');
  }

  const isArabic = i18n.language === 'ar';
  const isSplash = stage === 'splash';

  // --- التحكم في الخلفية ---
  useEffect(() => {
    let bgColor;
    if (stage === 'splash') {
      bgColor = SPLASH_BACKGROUND;
    } else if (stage === 'login') {
      bgColor = isArabic ? DARK_BACKGROUND : LIGHT_BACKGROUND;
    } else if (stage === 'home') {
      bgColor = isArabic ? DARK_BACKGROUND : LIGHT_BACKGROUND; 
    } else {
      bgColor = LIGHT_BACKGROUND;
    }
    document.body.style.setProperty('background-color', bgColor, 'important');
    document.body.dir = isArabic ? 'rtl' : 'ltr';
  }, [stage, isArabic]); 


  // --- ⬇️⬇️ منطق الشعار النهائي ⬇️⬇️ ---
  // 1. Splash (بداية): أخضر (LOGO_LIGHT)
  // 2. عربي (خلفية غامقة): أبيض (LOGO_WHITE)
  // 3. إنجليزي (خلفية بيضاء): أخضر (LOGO_LIGHT)
  const logoPath = isSplash ? LOGO_LIGHT : (isArabic ? LOGO_WHITE : LOGO_LIGHT);
  
  // لون النص
  const textColor = isSplash ? PRIMARY_COLOR : (isArabic ? LIGHT_BACKGROUND : PRIMARY_COLOR);

  const logoContainerStyle = {
    position: 'fixed',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    transition: 'all 1.2s ease-in-out',
    
    // الحركة
    top: isSplash ? '50%' : '30px',
    left: isSplash ? '50%' : (isArabic ? 'auto' : '30px'),
    right: isSplash ? 'auto' : (isArabic ? '30px' : 'auto'),
    transform: isSplash ? 'translate(-50%, -50%)' : 'translate(0, 0)',
    
    flexDirection: isSplash ? 'column' : 'row',
    gap: isSplash ? '10px' : '15px',
  }

  const logoImageStyle = {
    transition: 'all 1.2s ease-in-out',
    width: isSplash ? '250px' : '50px',
    height: isSplash ? '250px' : '50px',
  };

  const textContainerStyle = {
    transition: 'all 1.2s ease-in-out',
    textAlign: 'center',
  };

  return (
    <div>
      {/* الشعار المتحرك */}
      {stage !== 'home' && (
        <div style={logoContainerStyle}>
          <img src={logoPath} alt="logo" style={logoImageStyle} />
          <div style={textContainerStyle}>
            {isSplash ? (
              <>
                <h1 style={{color: textColor, fontSize: '44px', fontWeight: 'bold', margin: 0}}>
                  {t('رخصتي الذكية')}
                </h1>
                <p style={{color: '#666', fontSize: '22px', marginTop: 5}}>
                  Smart License Platform
                </p>
              </>
            ) : (
              <div style={{
                color: textColor,
                fontSize: 24,
                fontWeight: 'bold'
              }}>
                {t('Smart License')}
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* زر اللغة */}
      {stage === 'login' && <LanguageSwitcher />}
      
      {/* الصفحات */}
      {stage === 'splash' && <Splash onTransitionComplete={handleSplashComplete} />}
      {stage === 'login' && <Login onLogin={onLogin}/>}
      {stage === 'home' && <Home token={token} onLogout={onLogout} user={user} appColors={{PRIMARY_COLOR, LIGHT_BACKGROUND, DARK_BACKGROUND}} />}
    </div>
  )
}