import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import { uploadMaterial, getMaterials } from '../services/api'

export default function UploadMaterials() {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    getMaterials()
      .then(data => setFiles(data.materials || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleUpload = async (e) => {
    if (!e.target.files.length) return
    const file = e.target.files[0]
    setUploading(true)
    try {
      await uploadMaterial(file)
      const data = await getMaterials()
      setFiles(data.materials || [])
    } catch {
      alert('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 overflow-auto p-6">
        <h1 className="text-xl font-medium text-gray-900 mb-1">Materials</h1>
        <p className="text-sm text-gray-500 mb-6">
          Upload notes and worksheets for the AI study bot to reference
        </p>

        <label className="block border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-colors mb-6">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-3 text-gray-400">
            <path d="M16 20V8M10 14l6-6 6 6"/>
            <path d="M6 24v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2"/>
          </svg>
          {uploading ? (
            <p className="text-sm font-medium text-purple-700">Uploading & indexing...</p>
          ) : (
            <>
              <p className="text-sm font-medium text-gray-700">Drop files here or click to upload</p>
              <p className="text-xs text-gray-400 mt-1">PDF, DOCX, TXT · max 20 MB per file</p>
            </>
          )}
          <input type="file" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>

        {loading ? (
          <p className="text-sm text-gray-500 text-center">Loading materials...</p>
        ) : files.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No materials uploaded yet</p>
            <p className="text-xs text-gray-500">Upload a PDF or document to get started</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="grid grid-cols-4 px-4 py-2 border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500">
              <span>File name</span>
              <span>Course</span>
              <span>Size</span>
              <span>Status</span>
            </div>
            {files.map((f) => (
              <div key={f.id} className="grid grid-cols-4 px-4 py-3 border-b border-gray-50 last:border-0 items-center">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-purple-50 rounded flex items-center justify-center flex-shrink-0">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#534AB7" strokeWidth="1.5">
                      <rect x="1" y="0.5" width="10" height="11" rx="1.5"/>
                    </svg>
                  </div>
                  <span className="text-sm text-gray-900 truncate">{f.filename}</span>
                </div>
                <span className="text-sm text-gray-500">{f.course || 'Uncategorised'}</span>
                <span className="text-sm text-gray-500">—</span>
                <span className={`text-xs px-2 py-0.5 rounded-full w-fit ${
                  f.is_indexed ? 'bg-teal-50 text-teal-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {f.is_indexed ? 'Indexed' : 'Processing'}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}