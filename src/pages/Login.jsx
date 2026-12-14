import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { useI18n } from '../i18n/I18nContext.jsx'
import AuthLayout, { AuthInput, MailIcon, LockIcon, Spinner } from '../components/AuthLayout.jsx'

const Login = () => {
  const navigate = useNavigate()
  const { t } = useI18n()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    setError("")
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(t("login.error"))
      setLoading(false)
      return
    }
    const { data: admin } = await supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle()
    navigate(admin ? "/admin" : "/")
  }

  return (
    <AuthLayout title={t("login.title")} subtitle={t("login.subtitle")}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthInput icon={<MailIcon />} type="email" placeholder={t("auth.email")} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <AuthInput icon={<LockIcon />} type="password" placeholder={t("auth.password")} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        {error && <p className="text-sm text-anor">{error}</p>}
        <button disabled={loading} className="flex items-center justify-center gap-2 h-13 rounded-full bg-taj py-3.5 font-semibold text-black transition hover:bg-taj-hover disabled:cursor-not-allowed disabled:opacity-60">
          {loading && <Spinner />}
          {loading ? t("login.sending") : t("login.submit")}
        </button>
      </form>
      <p className="text-center text-sm text-ink-mute">
        {t("login.noAccount")}{" "}
        <Link to="/register" className="font-semibold text-ink underline decoration-taj decoration-2 underline-offset-4">{t("login.toRegister")}</Link>
      </p>
    </AuthLayout>
  )
}

export default Login
