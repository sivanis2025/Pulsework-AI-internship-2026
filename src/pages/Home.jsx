
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import Features from '../components/Features'

function Home() {
  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Navbar />
      <Hero />
      <Features />

      <footer
        id="contact"
        className="border-t border-white/10 px-6 py-8 lg:px-10"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xl font-bold">
            Pulse<span className="text-[#E879A8]">Works</span>
            <span className="ml-1 text-xs text-gray-500">AI</span>
          </p>

          <p className="text-sm text-gray-500">
            © 2026 PulseWorks AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default Home
