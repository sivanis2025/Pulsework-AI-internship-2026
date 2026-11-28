
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react'

function Hero() {
  return (
    <section className="relative overflow-hidden px-6 py-20 lg:px-10 lg:py-28">
      <div className="absolute left-0 top-20 h-72 w-72 rounded-full bg-[#E879A8]/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">

        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#E879A8]/30 bg-[#E879A8]/10 px-4 py-2 text-sm text-[#F2A1C0]">
            <Sparkles size={15} />
            The Future of Team Collaboration
          </div>

          <h1 className="text-5xl font-bold leading-tight tracking-tight text-white md:text-6xl lg:text-7xl">
            Work Smarter.
            <br />
            Build Together.
            <br />
            <span className="text-[#E879A8]">Achieve More.</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-gray-400 md:text-lg">
            One intelligent workspace to manage projects, empower teams
            and simplify your workflow with AI-powered productivity.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              to="/register"
              className="flex items-center gap-3 rounded-lg bg-[#E879A8] px-7 py-3.5 font-semibold text-black transition hover:bg-[#F2A1C0]"
            >
              Explore Workspace <ArrowRight size={18} />
            </Link>

            <a
              href="#features"
              className="rounded-lg border border-white/20 px-7 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              Discover Features
            </a>
          </div>

          <div className="mt-12 flex flex-wrap gap-7 text-sm text-gray-400">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#E879A8]" />
              Secure Workspace
            </div>
            <div className="flex items-center gap-2">
              <Users size={18} className="text-[#E879A8]" />
              Team Collaboration
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-3xl bg-[#E879A8]/10 blur-2xl" />

          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#171319] p-3 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85"
              alt="Team collaborating in a modern workspace"
              className="h-[350px] w-full rounded-xl object-cover md:h-[440px]"
            />

            <div className="absolute bottom-7 left-7 right-7 rounded-xl border border-white/10 bg-[#0B090C]/90 p-5 backdrop-blur-xl">
              <p className="text-sm text-gray-400">Your workspace, simplified</p>
              <h3 className="mt-1 text-xl font-semibold text-white">
                Everything in one place.
              </h3>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm text-[#E879A8]">Powered by PulseWorks AI</span>
                <Sparkles size={20} className="text-[#E879A8]" />
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  )
}

export default Hero
