import { useState } from 'react'
import Logo from '../assets/TajShop_tight_white.png'
import Logo2 from '../assets/logo-phone.png'
import { Eye, EyeSlash } from '@boxicons/react'
import { Link } from 'react-router-dom'
import { useI18n } from '../i18n/I18nContext.jsx'


export const UserIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
  </svg>
)

export const MailIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </svg>
)

export const LockIcon = () => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
)

export const Spinner = () => (
  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
)

export const AuthInput = ({ icon, type = "text", placeholder, value, onChange, autoComplete }) => {
  const [show, setShow] = useState(false)
  const isPassword = type === "password"
  const { t } = useI18n()

  return (
    <div className="flex items-center gap-3 h-13 rounded-full bg-paper px-5 focus-within:ring-2 focus-within:ring-ink">
      <span className="text-ink-mute">{icon}</span>
      <input
        type={isPassword && show ? "text" : type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className="min-w-0 flex-1 bg-transparent outline-none"
      />
      {isPassword && (
        <button type="button" onClick={() => setShow(!show)} aria-label={show ? t("auth.hidePassword") : t("auth.showPassword")} className="text-ink-mute hover:text-ink">
          {show ? <Eye /> : <EyeSlash/> }
        </button>
      )}
    </div>
  )
}

const AuthLayout = ({ title, subtitle, children }) => {
  const { t } = useI18n()
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-4">
      <div className="flex w-full max-w-[960px] overflow-hidden rounded-[36px] bg-surface">
        <div className="relative hidden flex-1 flex-col justify-between overflow-hidden bg-black p-10 text-white md:flex">
          <Link to="/" aria-label={t("header.toHome")}><img src={Logo} alt="TajShop" className="w-[150px]" /></Link>
          <div className="relative flex flex-1 items-end justify-center py-8">
            <div className="absolute left-1/2 top-1/2 aspect-square w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5" />
            <div className="absolute bottom-[14%] left-1/2 h-[60px] w-[70%] -translate-x-1/2 rounded-[50%] bg-taj/25" />
            <img src={Logo2} alt="" className="relative mb-[10%] max-h-[260px] animate-rise object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.5)]" />
          </div>
          <p className="max-w-[300px] text-[15px] text-white/60">{t("auth.side")}</p>
        </div>

        <div className="flex flex-1 flex-col justify-center p-8 md:p-12">
          <Link to="/" className="mb-8 w-fit rounded-full bg-paper px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-on-ink">
            {t("auth.home")}
          </Link>
          <h1 className="font-display text-[34px] font-bold tracking-[-0.035em]">{title}</h1>
          <p className="mt-2 text-ink-mute">{subtitle}</p>
          <div className="mt-8 flex flex-col gap-4">{children}</div>
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
