
import { Search, Menu, Plus, ChevronDown } from 'lucide-react'

function DashboardHeader({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#0B090C]/90 px-5 py-5 backdrop-blur-xl lg:px-8">

      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="text-gray-300 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-xl font-semibold text-white">Overview</h2>
          <p className="hidden text-sm text-gray-500 sm:block">
            Here's what's happening in your workspace.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-lg border border-white/10 bg-[#171319] px-3 py-2 sm:flex">
          <Search size={17} className="text-gray-500" />
          <input
            type="text"
            placeholder="Search..."
            className="w-28 bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
          />
        </div>

        <button className="relative rounded-lg border border-white/10 bg-[#171319] p-2.5 text-gray-400 hover:text-white">
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#E879A8]" />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
        </button>

        <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#171319] p-2 text-white">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E879A8] text-sm font-bold text-black">
            S
          </div>
          <ChevronDown size={15} className="hidden text-gray-400 sm:block" />
        </button>
      </div>
    </header>
  )
}

export default DashboardHeader
