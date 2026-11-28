
import {
  ClipboardList,
  BrainCircuit,
  Users,
  ShieldCheck,
  FileText,
  Activity
} from 'lucide-react'

const features = [
  {
    number: '01',
    icon: ClipboardList,
    title: 'Smart Task Management',
    description:
      'Create projects, assign tasks, set priorities and track progress from one organized workspace.'
  },
  {
    number: '02',
    icon: BrainCircuit,
    title: 'AI-Powered Productivity',
    description:
      'Summarize tasks, extract useful information from documents and get intelligent assistance.'
  },
  {
    number: '03',
    icon: Users,
    title: 'Team Collaboration',
    description:
      'Bring your team together with shared projects, activity updates and team communication.'
  },
  {
    number: '04',
    icon: ShieldCheck,
    title: 'Secure Access Control',
    description:
      'Protect organizational information with authentication and role-based access permissions.'
  },
  {
    number: '05',
    icon: FileText,
    title: 'Document Management',
    description:
      'Upload, organize and access important business documents in a centralized location.'
  },
  {
    number: '06',
    icon: Activity,
    title: 'Activity Monitoring',
    description:
      'Stay informed about workspace activities, task updates and project progress.'
  }
]

function Features() {
  return (
    <section id="features" className="px-6 py-24 lg:px-10">
      <div className="mx-auto max-w-7xl">

        <div className="mx-auto mb-16 max-w-2xl text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#E879A8]">
            What We Offer
          </p>

          <h2 className="text-3xl font-bold text-white md:text-5xl">
            Everything your team needs.
            <span className="text-[#E879A8]"> One workspace.</span>
          </h2>

          <p className="mt-5 leading-7 text-gray-400">
            Powerful tools designed to simplify teamwork, improve productivity
            and keep your organization connected.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div
                key={feature.number}
                className="group rounded-2xl border border-white/10 bg-[#171319] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#E879A8]/50"
              >
                <div className="mb-7 flex items-center justify-between">
                  <div className="rounded-xl bg-[#E879A8]/10 p-3 text-[#E879A8]">
                    <Icon size={25} />
                  </div>

                  <span className="text-sm text-gray-600">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mb-3 text-xl font-semibold text-white">
                  {feature.title}
                </h3>

                <p className="leading-7 text-gray-400">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default Features
