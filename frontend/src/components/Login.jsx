import React, {useState, useEffect} from 'react'
import axios from 'axios'
import { useTranslation } from 'react-i18next'; 
import './Login.css'; 

const PRIMARY_COLOR = '#004d26';
const LIGHT_BACKGROUND = '#ffffff';
const DARK_BACKGROUND = '#00331a';

export default function Login({onLogin}) {
  const { t, i18n } = useTranslation();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [msg, setMsg] = useState('');
  const isRTL = i18n.language === 'ar';

  useEffect(() => {
    const pageBgColor = isRTL ? DARK_BACKGROUND : LIGHT_BACKGROUND;
    document.body.style.backgroundColor = pageBgColor;
    const rootElement = document.getElementById('root');
    if (rootElement) {
      rootElement.style.backgroundColor = pageBgColor;
    }
    document.body.dir = isRTL ? 'rtl' : 'ltr'; 
    return () => {
      document.body.style.backgroundColor = LIGHT_BACKGROUND;
      if (rootElement) {
        rootElement.style.backgroundColor = LIGHT_BACKGROUND;
      }
      document.body.dir = 'ltr';
    }
  }, [isRTL]); 

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    const endpoint = isRegister ? '/api/register' : '/api/login';
    try {
      // ✅✅✅ تم التعديل هنا: وضعنا رقم الـ IP الخاص بك بدلاً من localhost ✅✅✅
      const res = await axios.post('http://192.168.8.159:4000' + endpoint, { username, password });
      
      if (res.data.success) {
        onLogin(res.data.token, res.data.user);
      }
    } catch (err) {
      setMsg(t('Invalid credentials'));
    }
  }

  const toggleRegister = (e) => {
    e.preventDefault();
    setIsRegister(!isRegister);
  };

  // --- ⬇️ ستايل خاص للفورم لفرض الترتيب والمسافات ---
  const formStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px', // هذا يفرض مسافة 20 بكسل بين كل العناصر غصب
    marginTop: '10px'
  };

  return (
    <div className="login-container">
      <div className="card-container">
        <div className={`card ${isRTL ? 'flipped' : ''}`} id="loginCard">

            {/* --- الوجه الإنجليزي --- */}
            <div className="card-face card-front">
              <div className="login-box">
                <h2>{isRegister ? t('Register') : t('Login')}</h2>
                <p>{t('Welcome to Smart License Platform')}</p>
                
                {/* ✅✅ تطبيق الستايل المباشر على الفورم ✅✅ */}
                <form onSubmit={submit} style={formStyle}>
                    <input placeholder={t('Username')} value={username} onChange={e => setUsername(e.target.value)} />
                    <input type="password" placeholder={t('Password')} value={password} onChange={e => setPassword(e.target.value)} />
                    
                    {/* زر الدخول */}
                    <button type="submit">{isRegister ? t('Register') : t('Login')}</button>
                </form>

                {msg && <div className="error-msg">{msg}</div>}
                <div className="switch-link">
                    {isRegister ? t('Already have an account?') : t('Don\'t have an account?')}
                    {' '}
                    <button type='button' onClick={toggleRegister}>{isRegister ? t('Login') : t('Register now')}</button>
                </div>
              </div>
            </div>

            {/* --- الوجه العربي --- */}
            <div className="card-face card-back">
              <div className="login-box">
                  <h2>{isRegister ? t('Register') : t('Login')}</h2>
                  <p>{t('Welcome to Smart License Platform')}</p>
                  
                  {/* ✅✅ تطبيق الستايل المباشر على الفورم العربي أيضاً ✅✅ */}
                  <form onSubmit={submit} style={formStyle}>
                      <input placeholder={t('Username')} value={username} onChange={e => setUsername(e.target.value)} />
                      <input type="password" placeholder={t('Password')} value={password} onChange={e => setPassword(e.target.value)} />
                      
                      {/* زر الدخول */}
                      <button type="submit">{isRegister ? t('Register') : t('Login')}</button>
                  </form>

                  {msg && <div className="error-msg">{msg}</div>}
                  <div className="switch-link">
                      {isRegister ? t('Already have an account?') : t('Don\'t have an account?')}
                      {' '}
                      <button type='button' onClick={toggleRegister}>{isRegister ? t('Login') : t('Register now')}</button>
                  </div>
              </div>
            </div>

        </div>
      </div>
    </div>
  )
}