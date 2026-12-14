import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import AuthLayout, { AuthInput, MailIcon, LockIcon, Spinner } from '../components/AuthLayout.jsx'

const Login = () => {
  const navigate = useNavigate()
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
      setError("Неверная почта или пароль")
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
    <AuthLayout title="Вход" subtitle="Войдите в свой аккаунт, чтобы продолжить">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthInput icon={<MailIcon />} type="email" placeholder="Почта" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <AuthInput icon={<LockIcon />} type="password" placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        {error && <p className="text-sm text-anor">{error}</p>}
        <button disabled={loading} className="flex items-center justify-center gap-2 h-13 rounded-full bg-taj py-3.5 font-semibold text-black transition hover:bg-taj-hover disabled:cursor-not-allowed disabled:opacity-60">
          {loading && <Spinner />}
          {loading ? "Входим..." : "Войти"}
        </button>
      </form>
      <p className="text-center text-sm text-ink-mute">
        Нет аккаунта?{" "}
        <Link to="/register" className="font-semibold text-black underline decoration-taj decoration-2 underline-offset-4">Зарегистрироваться</Link>
      </p>
    </AuthLayout>
  )
}

export default Login
