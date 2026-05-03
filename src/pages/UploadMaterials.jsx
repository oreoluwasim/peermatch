import { useState, useEffect } from 'react'
import Sidebar from '../components/Sidebar'
import { uploadMaterial, getMaterials, deleteMaterial } from '../services/api'

export default function UploadMaterials() {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [selected, setSelected] = useState([])
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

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

  const toggleSelect = (id) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const toggleSelectAll = () => {
    if (selected.length === files.length) {
      setSelected([])
    } else {
      setSelected(files.map(f => f.id))
    }
  }

  const handleDeleteSelected = async () => {
    setDeleting(true)
    try {
      await Promise.all(selected.map(id => deleteMaterial(id)))
      const data = await getMaterials()
      setFiles(data.materials || [])
      setSelected([])
    } catch {
      alert('Could not delete some files. Please try again.')
    } finally {
      setDeleting(false)
      setConfirmDelete(false)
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

        <label className={`block border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-colors mb-6 ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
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

        {/* Delete toolbar */}
        {selected.length > 0 && (
          <div className="flex items-center justify-between bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-4">
            <p className="text-sm text-red-700 font-medium">
              {selected.length} file{selected.length > 1 ? 's' : ''} selected
            </p>
            <div className="flex gap-2">
              <button onClick={() => setSelected([])}
                className="text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-white transition-colors">
                Cancel
              </button>
              <button onClick={() => setConfirmDelete(true)}
                className="text-sm text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg transition-colors">
                Delete selected
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-gray-500 text-center">Loading materials...</p>
        ) : files.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-xl p-8 text-center">
            <p className="text-sm font-medium text-gray-900 mb-1">No materials uploaded yet</p>
            <p className="text-xs text-gray-500">Upload a PDF or document to get started</p>
          </div>
        ) : (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="grid grid-cols-12 px-4 py-2 border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500 items-center">
              <div className="col-span-5 flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={selected.length === files.length && files.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300 text-purple-600"
                />
                <span>File name</span>
              </div>
              <span className="col-span-2">Course</span>
              <span className="col-span-2">Uploaded</span>
              <span className="col-span-2">Status</span>
              <span className="col-span-1"></span>
            </div>

            {files.map((f) => (
              <div key={f.id} className={`grid grid-cols-12 px-4 py-3 border-b border-gray-50 last:border-0 items-center transition-colors ${selected.includes(f.id) ? 'bg-red-50' : ''}`}>
                <div className="col-span-5 flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selected.includes(f.id)}
                    onChange={() => toggleSelect(f.id)}
                    className="rounded border-gray-300 text-purple-600"
                  />
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 bg-purple-50 rounded flex items-center justify-center flex-shrink-0">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#534AB7" strokeWidth="1.5">
                        <rect x="1" y="0.5" width="10" height="11" rx="1.5"/>
                      </svg>
                    </div>
                    <span className="text-sm text-gray-900 truncate">{f.filename}</span>
                  </div>
                </div>
                <span className="col-span-2 text-sm text-gray-500">{f.course || 'Uncategorised'}</span>
                <span className="col-span-2 text-sm text-gray-500">
                  {f.created_at ? new Date(f.created_at).toLocaleDateString('en-GB', {
                    day: 'numeric', month: 'short', year: 'numeric'
                  }) : '—'}
                </span>
                <span className={`col-span-2 text-xs px-2 py-0.5 rounded-full w-fit ${
                  f.is_indexed ? 'bg-teal-50 text-teal-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {f.is_indexed ? 'Indexed' : 'Processing'}
                </span>
                <div className="col-span-1 flex justify-end">
                  <button
                    onClick={() => { setSelected([f.id]); setConfirmDelete(true) }}
                    className="text-xs text-gray-400 hover:text-red-600 transition-colors">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Confirmation modal */}
        {confirmDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
              <h2 className="text-base font-medium text-gray-900 mb-2">
                Delete {selected.length} file{selected.length > 1 ? 's' : ''}?
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                This will permanently remove the selected file{selected.length > 1 ? 's' : ''} and their indexed data. This cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => { setConfirmDelete(false); setSelected([]) }}
                  className="flex-1 py-2.5 border border-gray-200 text-gray-600 text-sm rounded-lg hover:bg-gray-50 transition-colors">
                  Cancel
                </button>
                <button
                  onClick={handleDeleteSelected}
                  disabled={deleting}
                  className="flex-1 py-2.5 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors">
                  {deleting ? 'Deleting...' : 'Yes, delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}