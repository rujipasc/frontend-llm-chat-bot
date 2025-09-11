import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type Lang = "th" | "en";

type Messages = Record<string, string>;

type I18nContextType = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
};

const messages: Record<Lang, Messages> = {
  th: {
    "header.subtitle": "สวัสดี{commaName} • ออนไลน์",
    "header.online": "ออนไลน์",

    "login.title": "เข้าสู่ระบบ",
    "login.subtitle": "เข้าสู่ระบบด้วย Magic Link ผ่านอีเมล",
    "login.emailLabel": "อีเมล",
    "login.emailPlaceholder": "you@example.com",
    "login.submit": "ส่ง Magic Link",
    "login.sending": "กำลังส่งลิงก์...",
    "login.sentTitle": "ส่งลิงก์เข้าสู่ระบบแล้ว",
    "login.sentDesc": "กรุณาเช็คกล่องอีเมล: {email}",
    "login.invalidEmail": "อีเมลไม่ถูกต้อง",
    "login.invalidEmailDesc": "กรุณากรอกอีเมลให้ถูกต้องรูปแบบ",
    "login.errorTitle": "เกิดข้อผิดพลาด",
    "login.errorDesc": "ไม่สามารถส่งลิงก์ได้ กรุณาลองใหม่อีกครั้ง",

    "auth.verifying": "กำลังยืนยันตัวตนของคุณ กรุณารอสักครู่...",

    "chat.inputPlaceholder": "พิมพ์ข้อความของคุณ...",
    "chat.greet.withName": "สวัสดีคุณ {name}! มีอะไรให้ป้าช่วยมั้ย? 😄",
    "chat.greet.generic": "สวัสดีจ้า! มีอะไรให้ป้าช่วยมั้ย? 😄",
    "chat.fallback": "ขอโทษค่ะ ป้ายังหาคำตอบไม่ได้ 😅",

    "lang.th": "ไทย",
    "lang.en": "English",
  },
  en: {
    "header.subtitle": "Hello{commaName} • Online",
    "header.online": "Online",

    "login.title": "Sign in",
    "login.subtitle": "Sign in via Magic Link to your email",
    "login.emailLabel": "Email",
    "login.emailPlaceholder": "you@example.com",
    "login.submit": "Send Magic Link",
    "login.sending": "Sending link...",
    "login.sentTitle": "Magic link sent",
    "login.sentDesc": "Please check your inbox: {email}",
    "login.invalidEmail": "Invalid email",
    "login.invalidEmailDesc": "Please enter a valid email address",
    "login.errorTitle": "Something went wrong",
    "login.errorDesc": "Could not send the link. Please try again.",

    "auth.verifying": "Verifying your identity, please wait...",

    "chat.inputPlaceholder": "Type your message...",
    "chat.greet.withName": "Hello {name}! How can I help? 😄",
    "chat.greet.generic": "Hello! How can I help? 😄",
    "chat.fallback": "Sorry, I couldn't find the answer 😅",

    "lang.th": "ไทย",
    "lang.en": "English",
  },
};

export const I18nContext = createContext<I18nContextType | undefined>(undefined);

const LANG_KEY = "i18n_lang";

export const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => (localStorage.getItem(LANG_KEY) as Lang) || "th");

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    localStorage.setItem(LANG_KEY, l);
    if (typeof document !== "undefined") {
      document.documentElement.lang = l;
    }
  }, []);

  useEffect(() => {
    // ensure html lang is set on mount
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const dict = messages[lang] || messages.th;
      let val = dict[key] || key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          val = val.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
        }
      }
      return val;
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
};
