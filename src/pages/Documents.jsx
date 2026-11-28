
import { useState } from 'react'
import {
  FileText,
  FileImage,
  FileSpreadsheet,
  File,
  Upload,
  Search,
  Download,
  Trash2,
  FolderOpen,
  X,
} from 'lucide-react'

import Sidebar from '../components/Sidebar'
import DashboardHeader from '../components/DashboardHeader'

function Documents() {
  const [documents, setDocuments] = useState(() => {
    return JSON.parse(localStorage.getItem('pulseworksDocuments') || '[]')
  })

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [dragging, setDragging] = useState(false)

  const saveDocuments = (updatedDocuments) => {
    setDocuments(updatedDocuments)
    localStorage.setItem(
      'pulseworksDocuments',
      JSON.stringify(updatedDocuments)
    )
  }

  const handleUpload = (files) => {
    const allowedTypes = [
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/png',
      'image/jpeg',
    ]

    const newDocuments = Array.from(files)
      .filter((file) => allowedTypes.includes(file.type))
      .map((file) => ({
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        category: file.type.includes('pdf')
          ? 'PDF'
          : file.type.includes('image')
          ? 'Image'
          : file.type.includes('spreadsheet') || file.type.includes('excel')
          ? 'Spreadsheet'
          : file.type.includes('word') || file.type.includes('document')
          ? 'Document'
          : 'Text',
        uploadedAt: new Date().toLocaleDateString(),
        dataUrl: '',
      }))

    saveDocuments([...newDocuments, ...documents])
  }

  const deleteDocument = (id) => {
    if (!window.confirm('Delete this document?')) return
    saveDocuments(documents.filter((doc) => doc.id !== id))
  }

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.name
      .toLowerCase()
      .includes(search.toLowerCase())

    const matchesFilter = filter === 'All' || doc.category === filter

    return matchesSearch && matchesFilter
  })

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const getIcon = (category) => {
    if (category === 'PDF' || category === 'Document') return FileText
    if (category === 'Image') return FileImage
    if (category === 'Spreadsheet') return FileSpreadsheet
    return File
  }

  return (
    <div className="min-h-screen bg-[#0B090C] text-white">
      <Sidebar />

      <main className="md:ml-64 min-h-screen">
        <DashboardHeader />

        <div className="p-5 md:p-8 space-y-8">

          <div>
            <p className="text-sm text-[#E879A8] mb-2">
              WORKSPACE / DOCUMENTS
            </p>
            <h1 className="text-3xl font-bold">Documents</h1>
            <p className="text-gray-400 mt-2">
              Store and manage your workspace files in one place.
            </p>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              handleUpload(e.dataTransfer.files)
            }}
            className={`border-2 border-dashed rounded-2xl p-10 text-center transition ${
              dragging
                ? 'border-[#E879A8] bg-[#E879A8]/10'
                : 'border-white/20 bg-[#171319]'
            }`}
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E879A8]/10 flex items-center justify-center mb-4">
              <Upload className="text-[#E879A8]" size={26} />
            </div>

            <h2 className="text-lg font-semibold">Upload Documents</h2>
            <p className="text-sm text-gray-500 mt-2">
              Drag and drop your files here, or browse your computer.
            </p>

            <label className="inline-flex items-center gap-2 mt-5 bg-[#E879A8] text-black font-semibold px-5 py-3 rounded-xl cursor-pointer hover:bg-[#F2A1C0] transition">
              <Upload size={17} />
              Browse Files
              <input
                type="file"
                multiple
                accept=".pdf,.txt,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                className="hidden"
                onChange={(e) => {
                  handleUpload(e.target.files)
                  e.target.value = ''
                }}
              />
            </label>

            <p className="text-xs text-gray-600 mt-4">
              Supported: PDF, DOC, DOCX, XLS, XLSX, TXT, PNG and JPG
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <FolderOpen className="text-[#E879A8]" size={22} />
              <p className="text-sm text-gray-400 mt-4">Total Documents</p>
              <h2 className="text-3xl font-bold mt-1">{documents.length}</h2>
            </div>

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <FileText className="text-[#E879A8]" size={22} />
              <p className="text-sm text-gray-400 mt-4">PDF Files</p>
              <h2 className="text-3xl font-bold mt-1">
                {documents.filter((doc) => doc.category === 'PDF').length}
              </h2>
            </div>

            <div className="bg-[#171319] border border-white/10 rounded-2xl p-5">
              <FileImage className="text-[#E879A8]" size={22} />
              <p className="text-sm text-gray-400 mt-4">Images</p>
              <h2 className="text-3xl font-bold mt-1">
                {documents.filter((doc) => doc.category === 'Image').length}
              </h2>
            </div>
          </div>

          <div className="bg-[#171319] border border-white/10 rounded-2xl p-5 space-y-5">
            <div>
              <h2 className="text-xl font-semibold">All Documents</h2>
              <p className="text-sm text-gray-500 mt-1">
                Browse and manage uploaded files.
              </p>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-gray-500" size={18} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search documents..."
                  className="w-full bg-[#0B090C] border border-white/10 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-[#E879A8]"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="bg-[#0B090C] border border-white/10 rounded-xl px-4 py-3 outline-none"
              >
                <option value="All">All Types</option>
                <option value="PDF">PDF</option>
                <option value="Document">Document</option>
                <option value="Spreadsheet">Spreadsheet</option>
                <option value="Image">Image</option>
                <option value="Text">Text</option>
              </select>
            </div>

            {filteredDocuments.length === 0 ? (
              <div className="text-center py-14">
                <FolderOpen size={40} className="mx-auto text-gray-600 mb-4" />
                <h3 className="font-semibold">No documents found</h3>
                <p className="text-sm text-gray-500 mt-2">
                  Upload a document or change your search.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredDocuments.map((doc) => {
                  const Icon = getIcon(doc.category)

                  return (
                    <div
                      key={doc.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/10 rounded-xl p-4 hover:border-[#E879A8]/40 transition"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-12 h-12 shrink-0 rounded-xl bg-[#E879A8]/10 flex items-center justify-center">
                          <Icon className="text-[#E879A8]" size={22} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-semibold truncate">{doc.name}</h3>
                          <p className="text-xs text-gray-500 mt-1">
                            {doc.category} • {formatSize(doc.size)} • {doc.uploadedAt}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-white/5 text-gray-400 px-3 py-2 rounded-lg">
                          {doc.category}
                        </span>

                        <button
                          onClick={() => deleteDocument(doc.id)}
                          className="p-2 text-gray-500 hover:text-red-400 transition"
                          title="Delete document"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Documents
