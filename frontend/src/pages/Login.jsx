
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { API_URL } from '../services/api'
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ArrowRight
} from 'lucide-react'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must contain at least 6 characters'),
})

function Login() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  })

  // Login using backend API
  const onSubmit = async (data) => {
    try {
      setLoading(true)

      const response = await axios.post(
        `${API_URL}/auth/login`,
        {
          email: data.email.trim().toLowerCase(),
          password: data.password,
        }
      )

      // Store authentication details
      localStorage.setItem('pulseworksToken', response.data.token)

      localStorage.setItem(
        'pulseworksUser',
        JSON.stringify(response.data.user)
      )

      localStorage.setItem('pulseworksLoggedIn', 'true')

      alert('Login successful!')

      navigate('/dashboard')

    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Unable to connect to server. Please try again.'

      alert(message)

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B090C] px-5 py-12">

      <div className="w-full max-w-md">

        <Link to="/" className="mb-10 block text-center text-3xl font-bold text-white">
          Pulse<span className="text-[#E879A8]">Works</span>
          <span className="ml-1 text-sm text-gray-500">AI</span>
        </Link>

        <div className="rounded-2xl border border-white/10 bg-[#171319] p-8 shadow-2xl sm:p-10">

          <div className="mb-8 text-center">

            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E879A8]/10 text-[#E879A8]">
              <LockKeyhole size={27} />
            </div>

            <h1 className="text-3xl font-bold text-white">
              Welcome Back
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Sign in to continue to your workspace.
            </p>

          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Email Address
              </label>

              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register('email')}
                  className="w-full rounded-lg border border-white/10 bg-[#0B090C] py-3 pl-11 pr-4 text-white outline-none focus:border-[#E879A8]"
                />
              </div>

              {errors.email && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  {...register('password')}
                  className="w-full rounded-lg border border-white/10 bg-[#0B090C] py-3 pl-11 pr-12 text-white outline-none focus:border-[#E879A8]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <a href="#" className="text-sm text-[#E879A8] hover:underline">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E879A8] py-3 font-semibold text-black transition hover:bg-[#F2A1C0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Signing In...' : <>Sign In <ArrowRight size={18} /></>}
            </button>

          </form>

          <p className="mt-8 text-center text-sm text-gray-400">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-[#E879A8] hover:underline">
              Create Account
            </Link>
          </p>

        </div>

        <p className="mt-6 text-center text-xs text-gray-600">
          Secure workspace. Smarter collaboration.
        </p>

      </div>
    </div>
  )
}

export default Login
