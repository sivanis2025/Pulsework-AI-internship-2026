
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { API_URL } from '../services/api'
import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight
} from 'lucide-react'

const registerSchema = z.object({
  name: z.string().min(3, 'Name must contain at least 3 characters'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must contain at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

function Register() {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
  })

  // Register user using backend API
  const onSubmit = async (data) => {
    try {
      setLoading(true)

      const userDetails = {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
      }

      const response = await axios.post(
        `${API_URL}/auth/register`,
        userDetails
      )

      alert(response.data.message || 'Registration successful!')

      // Registration does not automatically log in the user.
      // Redirect to login page.
      navigate('/login')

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

        <Link to="/" className="mb-8 block text-center text-3xl font-bold text-white">
          Pulse<span className="text-[#E879A8]">Works</span>
          <span className="ml-1 text-sm text-gray-500">AI</span>
        </Link>

        <div className="rounded-2xl border border-white/10 bg-[#171319] p-8 shadow-2xl sm:p-10">

          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-white">Create Account</h1>
            <p className="mt-2 text-sm text-gray-400">
              Join PulseWorks and empower your team.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Full Name
              </label>

              <div className="relative">
                <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

                <input
                  type="text"
                  placeholder="Enter your full name"
                  {...register('name')}
                  className="w-full rounded-lg border border-white/10 bg-[#0B090C] py-3 pl-11 pr-4 text-white outline-none focus:border-[#E879A8]"
                />
              </div>

              {errors.name && (
                <p className="mt-1 text-sm text-red-400">{errors.name.message}</p>
              )}
            </div>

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
                <p className="mt-1 text-sm text-red-400">{errors.email.message}</p>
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
                  placeholder="Create a password"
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
                <p className="mt-1 text-sm text-red-400">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-300">
                Confirm Password
              </label>

              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />

                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  {...register('confirmPassword')}
                  className="w-full rounded-lg border border-white/10 bg-[#0B090C] py-3 pl-11 pr-12 text-white outline-none focus:border-[#E879A8]"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {errors.confirmPassword && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E879A8] py-3 font-semibold text-black transition hover:bg-[#F2A1C0] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : <>Create Account <ArrowRight size={18} /></>}
            </button>

          </form>

          <p className="mt-8 text-center text-sm text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#E879A8] hover:underline">
              Sign In
            </Link>
          </p>

        </div>
      </div>
    </div>
  )
}

export default Register
