
function StatCard({ title, value, change, icon: Icon }) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#171319] p-5 transition hover:border-[#E879A8]/40">

      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{title}</p>

        <div className="rounded-lg bg-[#E879A8]/10 p-2.5 text-[#E879A8]">
          <Icon size={20} />
        </div>
      </div>

      <h3 className="mt-5 text-3xl font-bold text-white">{value}</h3>

      <p className="mt-2 text-xs text-gray-500">{change}</p>
    </div>
  )
}

export default StatCard
