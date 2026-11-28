
import { Link } from 'react-router-dom'
import { ArrowUpRight, Menu } from 'lucide-react'

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0B090C]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
        <Link to="/" className="text-2xl font-bold tracking-tight text-white">
          Pulse<span className="text-[#E879A8]">Works</span>
          <span className="ml-1 text-xs text-gray-500">AI</span>
        </Link>

        <div className="hidden items-center gap-9 text-sm text-gray-400 md:flex">
          <a href="#features" className="transition hover:text-[#E879A8]">Features</a>
          <a href="#about" className="transition hover:text-[#E879A8]">About</a>
          <a href="#contact" className="transition hover:text-[#E879A8]">Contact</a>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden text-sm text-gray-300 transition hover:text-white sm:block"
          >
            Sign in
          </Link>

          <Link
            to="/register"
            className="flex items-center gap-2 rounded-lg bg-[#E879A8] px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-[#F2A1C0]"
          >
            Get Started <ArrowUpRight size={16} />
          </Link>

          <button className="text-white md:hidden" aria-label="Open menu">
            <Menu size={23} />
          </button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
