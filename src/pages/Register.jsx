import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import AuthLayout, { AuthInput, UserIcon, MailIcon, LockIcon, Spinner } from '../components/AuthLayout.jsx'

const Register = () => {
  const navigate = useNavigate()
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
    setError("Укажите имя")
    return
  }
  if (password.length < 6) {
    setError("Пароль должен быть не короче 6 символов")
    return
  }
  if (password !== repeat) {
    setError("Пароли не совпадают")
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
      setError("Эта почта уже зарегистрирована")
    } else if (error.message.includes("Signups not allowed")) {
      setError("Регистрация сейчас закрыта")
    } else {
      setError(error.message)
    }
    return
  }
  if (data.session) {
    navigate("/")
  } else {
    setInfo("Мы отправили письмо для подтверждения на вашу почту")
  }
}

  return (
    <AuthLayout title="Регистрация" subtitle="Создайте аккаунт, чтобы оформлять заказы">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthInput icon={<UserIcon />} placeholder="Имя" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        <AuthInput icon={<MailIcon />} type="email" placeholder="Почта" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <AuthInput icon={<LockIcon />} type="password" placeholder="Пароль" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        <AuthInput icon={<LockIcon />} type="password" placeholder="Повторите пароль" value={repeat} onChange={(e) => setRepeat(e.target.value)} autoComplete="new-password" />
        {error && <p className="text-sm text-red-500">{error}</p>}
        {info && <p className="text-sm text-green-600">{info}</p>}
        <button disabled={loading} className="flex items-center justify-center gap-2 rounded-xl bg-[#0A9A3A] py-3 font-semibold text-white transition hover:bg-[#078A32] disabled:cursor-not-allowed disabled:opacity-60">
          {loading && <Spinner />}
          {loading ? "Создаём..." : "Зарегистрироваться"}
        </button>
      </form>
      <p className="text-center text-sm text-gray-500">
        Уже есть аккаунт?{" "}
        <Link to="/login" className="font-semibold text-green-700 hover:underline">Войти</Link>
      </p>
    </AuthLayout>
  )
}

export default Register
