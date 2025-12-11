import React from 'react';
import { useTranslation } from 'react-i18next';

const PRIMARY_COLOR = '#004d26'; 
const DARK_BACKGROUND = '#00331a';
const LIGHT_BACKGROUND = '#ffffff'; 

const LanguageSwitcher = () => {
    const { i18n } = useTranslation();
    const currentLang = i18n.language.toUpperCase(); 
    const isRTL = i18n.language === 'ar';
    
    const toggleLanguage = (lang) => {
        i18n.changeLanguage(lang);
    };

    const SCREEN_BG = isRTL ? LIGHT_BACKGROUND : DARK_BACKGROUND;
    const inactiveColor = SCREEN_BG;

    const buttonPositionStyle = {
        position: 'fixed',
        top: 40,           
        left: '50%',      
        
        // ⬇️⬇️ التعديل هنا: التثبيت "صنم" ⬇️⬇️
        // ألغينا الشرط، وخليناه دائماً يروح يسار (نفس مكان العربي اللي عجبك)
        transform: 'translateX(-320px)', 
        // ⬆️⬆️ 
        
        zIndex: 1000 
    };

    return (
        <div 
            style={{
                display: 'flex', 
                background: inactiveColor, 
                borderRadius: 6, 
                padding: 2,
                boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                flexDirection: 'row',
                ...buttonPositionStyle 
            }}
        >
            <button 
                onClick={() => toggleLanguage('en')} 
                style={{
                    background: currentLang === 'EN' ? PRIMARY_COLOR : inactiveColor,
                    color: currentLang === 'EN' ? LIGHT_BACKGROUND : PRIMARY_COLOR,
                    fontWeight: 600,
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: 4, 
                    cursor: 'pointer',
                    fontSize: 14, 
                    transition: 'all 0.2s ease', 
                }}
            >
                EN
            </button>
            <button 
                onClick={() => toggleLanguage('ar')} 
                style={{
                    background: currentLang === 'AR' ? PRIMARY_COLOR : inactiveColor,
                    color: currentLang === 'AR' ? LIGHT_BACKGROUND : PRIMARY_COLOR,
                    fontWeight: 600,
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: 4, 
                    cursor: 'pointer',
                    fontSize: 14, 
                    transition: 'all 0.2s ease', 
                }}
            >
                AR
            </button>
        </div>
    );
}

export default LanguageSwitcher;