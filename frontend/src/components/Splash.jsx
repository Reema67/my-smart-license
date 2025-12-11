import React, { useEffect } from 'react';

// ⬅️ تم حذف تعريف الألوان من هنا
// ⬅️ وتم حذف useEffect الذي يغير الخلفية من هنا

export default function Splash({ onTransitionComplete }) { 
    
    // هذا الكود الآن مهمته فقط الانتظار
    useEffect(() => {
        const timer = setTimeout(() => {
            if (onTransitionComplete) {
                onTransitionComplete();
            }
        }, 2000); // ⬅️ انتظر ثانيتين ثم ابدأ الحركة

        return () => clearTimeout(timer);
    }, [onTransitionComplete]);
    
    // هذا المكون الآن مجرد حاوية فارغة
    // لأن الخلفية والشعار يتم التحكم بها من App.jsx
    return (
        <div style={{ minHeight: '100vh' }} />
    );
}

