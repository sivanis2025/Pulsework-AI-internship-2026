
import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { API_URL } from '../services/api'
import {
  Sparkles,
  Send,
  Bot,
  User,
  LoaderCircle,
  MessageSquare,
  Trash2,
  Paperclip,
  FileText,
  X,
  ListChecks,
  FolderKanban,
  AlertCircle,
  TrendingUp,
  Users,
  UserRound,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

const AI_API_URL = `${API_URL}/ai`

function AIAssistant() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [scope, setScope] = useState('personal')

  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)

  const user = JSON.parse(
    localStorage.getItem('pulseworksUser') || 'null'
  )

  const token = localStorage.getItem('pulseworksToken')

  const canAccessTeamAI = ['Admin', 'Manager'].includes(user?.role)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
    })
  }, [messages, loading])

  // Personal AI quick actions
  const personalQuickActions = [
    {
      title: 'Analyse My Tasks',
      description: 'Review your task status and priorities',
      question:
        'Analyse all my tasks. Show total tasks, completed tasks, pending tasks, in-progress tasks, and recommend what I should focus on next.',
      icon: ListChecks,
    },
    {
      title: 'Analyse My Projects',
      description: 'Understand your project progress',
      question:
        'Analyse my projects. Show each project name, total tasks, completed tasks, pending tasks, in-progress tasks, and overdue tasks. Also suggest what I should focus on next.',
      icon: FolderKanban,
    },
    {
      title: 'Find Overdue Tasks',
      description: 'Identify your missed deadlines',
      question:
        'Which of my tasks are overdue? Show their titles, due dates, and statuses. If none are overdue, tell me clearly.',
      icon: AlertCircle,
    },
    {
      title: 'Productivity Suggestions',
      description: 'Get recommendations to work better',
      question:
        'Analyse my current tasks and project progress. Give me five practical and personalized productivity suggestions based on my actual workspace data.',
      icon: TrendingUp,
    },
  ]

  // Team AI quick actions
  const teamQuickActions = [
    {
      title: 'Analyse Team Tasks',
      description: 'Review overall team task progress',
      question:
        'Analyse the team tasks. Show total tasks, completed tasks, pending tasks, in-progress tasks, and overdue tasks. Identify the tasks that need immediate attention.',
      icon: ListChecks,
    },
    {
      title: 'Team Project Progress',
      description: 'Review progress across projects',
      question:
        'Analyse team project progress. Show each project name, total tasks, completed tasks, pending tasks, in-progress tasks, and overdue tasks.',
      icon: FolderKanban,
    },
    {
      title: 'Task Assignments',
      description: 'Review task ownership',
      question:
        'Analyse task assignments. Show which tasks are assigned, who created them, who is responsible, and identify unassigned tasks.',
      icon: Users,
    },
    {
      title: 'Team Productivity',
      description: 'Get team improvement suggestions',
      question:
        'Analyse team productivity using the available workspace data. Identify bottlenecks, overdue tasks, high-priority work, and give five practical recommendations.',
      icon: TrendingUp,
    },
  ]

  const quickActions = scope === 'team'
    ? teamQuickActions
    : personalQuickActions

  // Normal AI chat
  const handleSendMessage = async (e, customMessage = null) => {
    e?.preventDefault()

    const userMessage = (customMessage ?? input).trim()

    if (!userMessage || loading) return

    if (!token) {
      alert('Please log in again to use the AI Assistant.')
      return
    }

    // Members can only use personal AI
    const selectedScope = canAccessTeamAI ? scope : 'personal'

    setMessages((previous) => [
      ...previous,
      { role: 'user', content: userMessage },
    ])

    setInput('')
    setLoading(true)

    try {
      const response = await axios.post(
        `${AI_API_URL}/chat`,
        {
          message: userMessage,
          scope: selectedScope,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: response.data.reply,
        },
      ])
    } catch (error) {
      console.error('AI Assistant error:', error)

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content:
            error.response?.data?.message ||
            'Sorry, I could not generate a response. Please try again.',
          isError: true,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  // Select a document
  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedExtensions = ['pdf', 'docx', 'txt']
    const extension = file.name.split('.').pop().toLowerCase()

    if (!allowedExtensions.includes(extension)) {
      alert('Please select a PDF, DOCX, or TXT file.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must not exceed 5 MB.')
      e.target.value = ''
      return
    }

    setSelectedFile(file)
  }

  // Ask a question about the selected document
  const handleDocumentQuestion = async (e) => {
    e.preventDefault()

    const question = input.trim()

    if (!selectedFile) {
      alert('Please select a document first.')
      return
    }

    if (!question || loading) return

    if (!token) {
      alert('Please log in again to use the AI Assistant.')
      return
    }

    setMessages((previous) => [
      ...previous,
      {
        role: 'user',
        content: `📄 ${selectedFile.name}\n${question}`,
      },
    ])

    setInput('')
    setLoading(true)

    const formData = new FormData()
    formData.append('document', selectedFile)
    formData.append('question', question)

    try {
      const response = await axios.post(
        `${AI_API_URL}/document-chat`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: response.data.reply,
          documentName: response.data.documentName,
          wasTruncated: response.data.wasTruncated,
        },
      ])

      setSelectedFile(null)

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      console.error('Document Intelligence error:', error)

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content:
            error.response?.data?.message ||
            'Unable to process the document. Please try again.',
          isError: true,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  // Clear chat
  const clearChat = () => {
    if (loading) return

    setMessages([])
    setSelectedFile(null)
    setInput('')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const suggestions = [
    'Help me create a task description.',
    'How can I improve my productivity?',
    'Explain the importance of project planning.',
    'Give me tips for managing team tasks.',
  ]

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">
        <DashboardHeader
          onMenuClick={() => setIsSidebarOpen(true)}
        />

        <main className="flex min-h-[calc(100vh-80px)] flex-col px-5 py-6 lg:px-8">

          {/* Page heading */}
          <section className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm text-[#E879A8]">
                <Sparkles size={17} />
                INTELLIGENT WORKSPACE
              </div>

              <h1 className="text-2xl font-bold sm:text-3xl">
                AI Assistant
              </h1>

              <p className="mt-2 text-sm text-gray-400">
                Your intelligent workspace companion, powered by Gemini.
              </p>
            </div>

            <button
              onClick={clearChat}
              disabled={messages.length === 0 || loading}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-gray-400 transition hover:border-[#E879A8]/40 hover:text-[#E879A8] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={16} />
              Clear Chat
            </button>
          </section>

          {/* AI Assistant container */}
          <section className="flex min-h-[550px] flex-1 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#171319]">

            {/* Assistant header */}
            <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E879A8]/15 text-[#E879A8]">
                <Bot size={24} />
              </div>

              <div>
                <h2 className="font-semibold">PulseWorks AI</h2>
                <p className="mt-1 text-xs text-green-400">
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-green-400" />
                  Gemini Assistant
                </p>
              </div>
            </div>

            {/* Chat messages */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-7">

              {messages.length === 0 ? (
                <div className="flex min-h-[380px] flex-col items-center justify-center text-center">

                  <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-[#E879A8]/20 bg-[#E879A8]/10 text-[#E879A8]">
                    <Sparkles size={38} />
                  </div>

                  <h2 className="text-xl font-semibold sm:text-2xl">
                    Hello, {user?.name || 'there'}!
                  </h2>

                  <p className="mt-3 max-w-md text-sm leading-6 text-gray-400">
                    Ask about your tasks, productivity, projects, or upload
                    a document to ask questions about its contents.
                  </p>

                  {/* AI analysis scope selector */}
                  {canAccessTeamAI && (
                    <div className="mt-7 w-full max-w-md">
                      <h3 className="mb-3 text-sm font-semibold text-gray-300">
                        Choose AI Analysis
                      </h3>

                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setScope('personal')}
                          disabled={loading}
                          className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                            scope === 'personal'
                              ? 'border-[#E879A8] bg-[#E879A8]/15 text-[#E879A8]'
                              : 'border-white/10 bg-[#0B090C] text-gray-400 hover:border-[#E879A8]/40'
                          }`}
                        >
                          <UserRound size={17} />
                          Personal AI
                        </button>

                        <button
                          type="button"
                          onClick={() => setScope('team')}
                          disabled={loading}
                          className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                            scope === 'team'
                              ? 'border-[#E879A8] bg-[#E879A8]/15 text-[#E879A8]'
                              : 'border-white/10 bg-[#0B090C] text-gray-400 hover:border-[#E879A8]/40'
                          }`}
                        >
                          <Users size={17} />
                          Team AI
                        </button>
                      </div>

                      <p className="mt-2 text-xs text-gray-500">
                        {scope === 'team'
                          ? 'Analyse tasks created or assigned by you, or all workspace tasks if you are an Admin.'
                          : 'Analyse only your personally created tasks.'}
                      </p>
                    </div>
                  )}

                  {/* Member scope information */}
                  {!canAccessTeamAI && (
                    <div className="mt-7 flex items-center gap-2 rounded-lg border border-white/10 bg-[#0B090C] px-4 py-2.5 text-xs text-gray-400">
                      <UserRound size={15} className="text-[#E879A8]" />
                      Personal AI Analysis
                    </div>
                  )}

                  {/* Quick actions */}
                  <div className="mt-8 w-full max-w-3xl">
                    <h3 className="mb-4 text-left text-sm font-semibold text-gray-300">
                      {scope === 'team' ? 'Team AI Quick Actions' : 'Quick Actions'}
                    </h3>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {quickActions.map((action) => {
                        const Icon = action.icon

                        return (
                          <button
                            key={action.title}
                            type="button"
                            onClick={() =>
                              handleSendMessage(null, action.question)
                            }
                            disabled={loading}
                            className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#0B090C] p-4 text-left transition hover:border-[#E879A8]/50 hover:bg-[#E879A8]/5 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E879A8]/10 text-[#E879A8]">
                              <Icon size={20} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold text-gray-200">
                                {action.title}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {action.description}
                              </p>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  {/* General suggestions */}
                  <div className="mt-8 w-full max-w-3xl">
                    <h3 className="mb-3 text-left text-sm font-semibold text-gray-300">
                      Try asking
                    </h3>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setInput(suggestion)}
                          className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B090C] p-4 text-left text-sm text-gray-300 transition hover:border-[#E879A8]/50 hover:bg-[#E879A8]/5"
                        >
                          <MessageSquare
                            size={17}
                            className="shrink-0 text-[#E879A8]"
                          />
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex gap-3 ${
                      message.role === 'user'
                        ? 'justify-end'
                        : 'justify-start'
                    }`}
                  >
                    {message.role === 'assistant' && (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E879A8]/15 text-[#E879A8]">
                        <Bot size={19} />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${
                        message.role === 'user'
                          ? 'rounded-br-sm bg-[#E879A8] text-black'
                          : message.isError
                            ? 'rounded-bl-sm border border-red-500/20 bg-red-500/10 text-red-300'
                            : 'rounded-bl-sm border border-white/10 bg-[#0B090C] text-gray-200'
                      }`}
                    >
                      {message.documentName && (
                        <p className="mb-2 flex items-center gap-2 text-xs text-[#E879A8]">
                          <FileText size={14} />
                          {message.documentName}
                        </p>
                      )}

                      <p className="whitespace-pre-wrap break-words text-sm leading-7">
                        {message.content}
                      </p>

                      {message.wasTruncated && (
                        <p className="mt-2 text-xs text-yellow-400">
                          Note: Only the first 20,000 characters of this
                          document were processed.
                        </p>
                      )}
                    </div>

                    {message.role === 'user' && (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-gray-300">
                        <User size={18} />
                      </div>
                    )}
                  </div>
                ))
              )}

              {/* Loading indicator */}
              {loading && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E879A8]/15 text-[#E879A8]">
                    <Bot size={19} />
                  </div>

                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-gray-400">
                    <LoaderCircle
                      size={16}
                      className="animate-spin text-[#E879A8]"
                    />
                    PulseWorks AI is thinking...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input section */}
            <div className="border-t border-white/10 bg-[#171319] p-4 sm:p-5">
              <div className="mx-auto max-w-4xl">

                {/* Selected document */}
                {selectedFile && (
                  <div className="mb-3 flex items-center justify-between rounded-xl border border-[#E879A8]/30 bg-[#E879A8]/10 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2 text-sm text-[#E8B4A1]">
                      <FileText size={18} className="shrink-0" />
                      <span className="truncate">{selectedFile.name}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFile(null)

                        if (fileInputRef.current) {
                          fileInputRef.current.value = ''
                        }
                      }}
                      disabled={loading}
                      className="ml-3 text-gray-400 hover:text-white disabled:opacity-40"
                      aria-label="Remove selected document"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}

                <form
                  onSubmit={
                    selectedFile
                      ? handleDocumentQuestion
                      : handleSendMessage
                  }
                  className="flex items-end gap-3"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleFileSelect}
                    className="hidden"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={loading}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 text-gray-400 transition hover:border-[#E879A8] hover:text-[#E879A8] disabled:opacity-40"
                    aria-label="Upload document"
                    title="Upload PDF, DOCX or TXT"
                  >
                    <Paperclip size={19} />
                  </button>

                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()

                        if (selectedFile) {
                          handleDocumentQuestion(e)
                        } else {
                          handleSendMessage(e)
                        }
                      }
                    }}
                    placeholder={
                      selectedFile
                        ? 'Ask a question about this document...'
                        : 'Ask PulseWorks AI anything...'
                    }
                    rows={1}
                    maxLength={selectedFile ? 2000 : 4000}
                    disabled={loading}
                    className="max-h-32 min-h-12 flex-1 resize-y rounded-xl border border-white/10 bg-[#0B090C] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#E879A8] disabled:opacity-50"
                  />

                  <button
                    type="submit"
                    disabled={!input.trim() || loading}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E879A8] text-black transition hover:bg-[#F2A1C0] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Send message"
                  >
                    {loading ? (
                      <LoaderCircle size={19} className="animate-spin" />
                    ) : (
                      <Send size={19} />
                    )}
                  </button>
                </form>

                <p className="mt-3 text-center text-xs text-gray-600">
                  {selectedFile
                    ? 'Ask questions based on the uploaded document.'
                    : 'Attach a document to ask questions about its contents.'}
                  {' '}AI can make mistakes. Verify important information.
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}

export default AIAssistant
