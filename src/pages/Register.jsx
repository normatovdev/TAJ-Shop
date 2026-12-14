import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { useI18n } from '../i18n/I18nContext.jsx'
import AuthLayout, { AuthInput, UserIcon, MailIcon, LockIcon, Spinner } from '../components/AuthLayout.jsx'

const Register = () => {
  const navigate = useNavigate()
  const { t } = useI18n()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [repeat, setRepeat] = useState("")
  const [error, setError] = useState("")
  const [info, setInfo] = useState("")
  const [loading, setLoading] = useState(false)

 const handleSubmit = async (e) => {
  e.preventDefault()
  if (loading) return
  setError("")
  setInfo("")
  if (!name.trim()) {
    setError(t("register.errName"))
    return
  }
  if (password.length < 6) {
    setError(t("register.errShort"))
    return
  }
  if (password !== repeat) {
    setError(t("register.errMismatch"))
    return
  }
  setLoading(true)
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name: name.trim() } },
  })
  setLoading(false)
  if (error) {
    if (error.message === "User already registered") {
      setError(t("register.errTaken"))
    } else if (error.message.includes("Signups not allowed")) {
      setError(t("register.errClosed"))
    } else {
      setError(error.message)
    }
    return
  }
  if (data.session) {
    navigate("/")
  } else {
    setInfo(t("register.checkMail"))
  }
}

  return (
    <AuthLayout title={t("register.title")} subtitle={t("register.subtitle")}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthInput icon={<UserIcon />} placeholder={t("register.name")} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        <AuthInput icon={<MailIcon />} type="email" placeholder={t("auth.email")} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <AuthInput icon={<LockIcon />} type="password" placeholder={t("auth.password")} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        <AuthInput icon={<LockIcon />} type="password" placeholder={t("register.repeat")} value={repeat} onChange={(e) => setRepeat(e.target.value)} autoComplete="new-password" />
        {error && <p className="text-sm text-anor">{error}</p>}
        {info && <p className="text-sm text-taj-deep">{info}</p>}
        <button disabled={loading} className="flex items-center justify-center gap-2 h-13 rounded-full bg-taj py-3.5 font-semibold text-black transition hover:bg-taj-hover disabled:cursor-not-allowed disabled:opacity-60">
          {loading && <Spinner />}
          {loading ? t("register.sending") : t("register.submit")}
        </button>
      </form>
      <p className="text-center text-sm text-ink-mute">
        {t("register.haveAccount")}{" "}
        <Link to="/login" className="font-semibold text-ink underline decoration-taj decoration-2 underline-offset-4">{t("register.toLogin")}</Link>
      </p>
    </AuthLayout>
  )
}

export default Register
