import React, { useState } from 'react'
import Logo from '../assets/TajShop_tight_white.png'
import Logo2 from '../assets/logo-phone.png'
import {Eye, EyeSlash, ReplyBig } from '@boxicons/react'
import { Link } from 'react-router-dom'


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
  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
)

export const AuthInput = ({ icon, type = "text", placeholder, value, onChange, autoComplete }) => {
  const [show, setShow] = useState(false)
  const isPassword = type === "password"

  return (
    <div className="flex items-center gap-3 rounded-xl bg-gray-100 px-4 py-3 focus-within:ring-2 focus-within:ring-green-600">
      <span className="text-gray-700">{icon}</span>
      <input
        type={isPassword && show ? "text" : type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        className="min-w-0 flex-1 bg-transparent outline-none"
      />
      {isPassword && (
        <button type="button" onClick={() => setShow(!show)} className="text-xs font-bold text-green-700">
          {show ? <Eye /> : <EyeSlash/> }
        </button>
      )}
    </div>
  )
}

const AuthLayout = ({ title, subtitle, children }) => {
  return (
    <div className="flex items-center justify-center bg-brand-blue-soft p-4">
      <Link to="/" className='absolute right-7 top-7 bg-green-600 p-4 rounded-[15px] text-white flex justify-center items-center gap-2' fon>
         <p className='font-bold'> В Главную </p> <ReplyBig fill="#ffffff" flip="horizontal" removePadding />
      </Link>
      <div className="relative flex w-full max-w-[920px] overflow-hidden rounded-[28px] bg-[#0A9A3A] shadow-2xl">
        <div className="relative hidden flex-1 flex-col justify-between gap-8 overflow-hidden p-10 pr-20 text-white md:flex">
          <div className="absolute -bottom-24 -left-24 h-[260px] w-[260px] rounded-full bg-white/10" />
          <div className="absolute -top-20 right-10 h-[180px] w-[180px] rounded-full bg-white/10"  />

          <div className="flex flex-col justify-center items-center gap-5">
            <img src={Logo2} alt="Pohne" className='w-30'/>
            <img src={Logo}  alt="" className='w-80' />
          </div>

        </div>

        <div className="relative flex flex-1 flex-col justify-center bg-white p-8 md:-ml-12 md:rounded-l-[48px] md:p-12">
          <h1 className="text-[34px] font-black text-[#0F2A18]">{title}</h1>
          <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
          <div className="mt-6 flex flex-col gap-4">{children}</div>
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
