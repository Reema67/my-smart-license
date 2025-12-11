import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  ar: {
    translation: {
      "Welcome": "مرحباً",
      "User Dashboard": "لوحة المستخدم",
      "Logout": "خروج",
      "License Request Form": "نموذج طلب رخصة",
      "Submit Request": "إرسال الطلب",
      "Activity Name": "اسم النشاط",
      "National ID": "رقم الهوية",
      "Activity Type": "نوع النشاط",
      "Location or Coordinates": "العنوان أو الإحداثيات",
      "All Requests": "كل الطلبات",
      "Status": "الحالة",
      "Last Requests": "طلباتك الأخيرة",
      "My Requests": "طلباتي",
      "No requests yet": "لا توجد طلبات بعد",
      "Available Zones Map": "خريطة المناطق المتاحة",
      "Request created": "تم إنشاء الطلب. نوع الرخصة:",
      "Request error": "خطأ أثناء الإرسال",
      "Change Language": "تغيير اللغة",
      "Request number": "رقم الطلب",
      "Request being sent...": "يتم إرسال الطلب...",
      "Login": "تسجيل الدخول",
      "Register": "تسجيل",
      "Username": "اسم المستخدم",
      "Password": "كلمة المرور",
      "Invalid credentials": "اسم المستخدم أو كلمة المرور غير صحيحة",
      "Already have an account?": "لديك حساب بالفعل؟",
      "Don't have an account?": "ليس لديك حساب؟",
      "Login now": "سجل الدخول الآن",
      "Register now": "سجل الآن",
      "Welcome to Smart License Platform": "مرحباً بك في منصة الرخصة الذكية",
      "Smart License": "رخصتي الذكية", 
      "New License Request": "طلب رخصة جديدة",
      "Admin": "مشرف",
      "User": "المستخدم",
      "Admin Comments": "تعليقات المشرف",
      "Save Changes": "حفظ التغييرات",
      "Add/Edit Comments": "إضافة/تعديل التعليقات",
      "Loading...": "جار التحميل...",
      "Failed to fetch requests.": "فشل جلب الطلبات.",
      "An error occurred while fetching requests.": "حدث خطأ أثناء جلب الطلبات.",
      "Authentication token is missing. Please log in again.": "رمز المصادقة مفقود. يرجى تسجيل الدخول مرة أخرى.",
      "Retry": "إعادة المحاولة",
      "Failed to update status:": "فشل تحديث الحالة:",
      "An error occurred while updating the status.": "حدث خطأ أثناء تحديث الحالة.",
      "General Business License": "رخصة نشاط تجاري عام",
      "Commercial License": "رخصة تجارية",
      "Mobile Vendor License": "رخصة عربة متنقلة",
      
      "License Type": "نوع الرخصة",
      "Created At": "تاريخ الإنشاء",
      "Location": "الموقع",
      "Type": "النوع",
      "Date": "التاريخ",
      
      "Pending": "قيد الانتظار",
      "Under Review": "قيد المراجعة",
      "Approved": "مقبول",
      "Rejected": "مرفوض",
      "Paid": "مدفوع",
      
      "License Details": "تفاصيل الرخصة",
      "Click for details": "اضغط للتفاصيل",
      "Pay Fees": "دفع الرسوم",
      "Edit": "تعديل",
      "No comments": "لا توجد تعليقات",
      "N/A": "غير متوفر",
      "Enter comment:": "أدخل تعليقاً:",

      // --- ✅ إضافات البطاقة الرقمية ---
      "View Digital License": "عرض الرخصة الرقمية",
      "Digital License ID": "هوية رخصة رقمية",
      "Official Document": "وثيقة رسمية معتمدة",
      "Scan QR Code": "امسح الرمز للتحقق",
      "Close": "إغلاق",
      "Valid Until": "صالح حتى",

      // --- ✅ إضافات الخريطة ---
      "Available": "متاح",
      "Unavailable": "غير متاح",
      "Reserved": "محجوز",
      "Available Zones": "المناطق المتاحة",
      "Not Reserved": "غير محجوز",

      // --- ✅ ترجمة الأنشطة والرخص (للعربي هي نفسها) ---
      "مطعم": "مطعم",
      "مقهى": "مقهى",
      "رخصة تجارية": "رخصة تجارية",
      "رخصة عربة متنقلة": "رخصة عربة متنقلة",
      "رخصة نشاط تجاري عام": "رخصة نشاط تجاري عام",

      "footer.copyright": "جميع الحقوق محفوظة لموقع رخصتي الذكية ©",
      "map.zoneA": "منطقة أ (متاحة)",
      "map.zoneB": "منطقة ب (متاحة)",
    }
  },
  en: {
    translation: {
      "Welcome": "Welcome",
      "User Dashboard": "User Dashboard",
      "Logout": "Logout",
      "License Request Form": "License Request Form",
      "Submit Request": "Submit Request",
      "Activity Name": "Activity Name",
      "National ID": "National ID",
      "Activity Type": "Activity Type",
      "Location or Coordinates": "Location or Coordinates",
      "All Requests": "All Requests",
      "Status": "Status",
      "Last Requests": "Your Last Requests",
      "My Requests": "My Requests",
      "No requests yet": "No requests yet",
      "Available Zones Map": "Available Zones Map",
      "Request created": "Request created. License Type:",
      "Request error": "Error while submitting",
      "Change Language": "Change Language",
      "Request number": "Request number",
      "Request being sent...": "Request is being sent...",
      "Login": "Login", 
      "Register": "Register",
      "Username": "Username",
      "Password": "Password",
      "Invalid credentials": "Invalid credentials",
      "Already have an account?": "Already have an account?",
      "Don't have an account?": "Don't have an account?",
      "Login now": "Login now",
      "Register now": "Register now",
      "Welcome to Smart License Platform": "Welcome to Smart License Platform",
      "Smart License": "Smart License",
      "New License Request": "New License Request",
      "Admin": "Admin",
      "User": "User",
      "Admin Comments": "Admin Comments",
      "Save Changes": "Save Changes",
      "Add/Edit Comments": "Add/Edit Comments",
      "Loading...": "Loading...",
      "Failed to fetch requests.": "Failed to fetch requests.",
      "An error occurred while fetching requests.": "An error occurred while fetching requests.",
      "Authentication token is missing. Please log in again.": "Authentication token is missing. Please log in again.",
      "Retry": "Retry",
      "Failed to update status:": "Failed to update status:",
      "An error occurred while updating the status.": "An error occurred while updating the status.",
      "General Business License": "General Business License",
      "Commercial License": "Commercial License",
      "Mobile Vendor License": "Mobile Vendor License",
      
      "License Type": "License Type",
      "Created At": "Created At",
      "Location": "Location",
      "Type": "Type",
      "Date": "Date",

      "Pending": "Pending",
      "Under Review": "Under Review",
      "Approved": "Approved",
      "Rejected": "Rejected",
      "Paid": "Paid",

      "License Details": "License Details",
      "Click for details": "Click for details",
      "Pay Fees": "Pay Fees",
      "Edit": "Edit",
      "No comments": "No comments",
      "N/A": "N/A",
      "Enter comment:": "Enter comment:",

      "View Digital License": "View Digital License",
      "Digital License ID": "Digital License ID",
      "Official Document": "Official Certified Document",
      "Scan QR Code": "Scan QR to Verify",
      "Close": "Close",
      "Valid Until": "Valid Until",

      "Available": "Available",
      "Unavailable": "Unavailable",
      "Reserved": "Reserved",
      "Available Zones": "Available Zones",
      "Not Reserved": "Not Reserved",

      // --- ✅ ترجمة الأنشطة والرخص (من العربي للإنجليزي) ---
      "مطعم": "Restaurant",
      "مقهى": "Cafe",
      "رخصة تجارية": "Commercial License",
      "رخصة عربة متنقلة": "Mobile Vendor License",
      "رخصة نشاط تجاري عام": "General Business License",

      "footer.copyright": "All rights reserved to the Smart License website ©",
      "map.zoneA": "Zone A (Available)",
      "map.zoneB": "Zone B (Available)",
    }
  }
};

i18n
  .use(LanguageDetector) 
  .use(initReactI18next) 
  .init({
    resources,
    lng: 'ar', 
    fallbackLng: 'en', 
    interpolation: {
      escapeValue: false 
    },
    detection: {
      order: ['cookie', 'htmlTag', 'localStorage', 'path', 'subdomain'],
      caches: ['cookie'],
    }
  });

export default i18n;