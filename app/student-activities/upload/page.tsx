// app/student-activities/upload/page.tsx
'use client'
import { useMemo, useRef, useState, useEffect } from 'react'

type Uploaded = {
    id: number; activityId: number; url: string;
    filename: string; filetype: string; filesize: number; createdAt: string
}

export default function UploadPage() {
    const [studentId, setStudentId] = useState('')
    const [activityId, setActivityId] = useState<number | ''>('')
    const [files, setFiles] = useState<File[]>([])
    const [dragging, setDragging] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [result, setResult] = useState<Uploaded[]>([])
    const [err, setErr] = useState<string | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    // previews สำหรับแสดงรูปก่อนอัปโหลด
    const previews = useMemo(() => files.map(f => ({
        url: URL.createObjectURL(f),
        name: f.name,
        size: f.size,
        type: f.type,
    })), [files])
    useEffect(() => () => { previews.forEach(p => URL.revokeObjectURL(p.url)) }, [previews])

    const totalSizeKB = useMemo(
        () => (files.reduce((s, f) => s + f.size, 0) / 1024).toFixed(1),
        [files]
    )

    function onPick(e: React.ChangeEvent<HTMLInputElement>) {
        const list = e.target.files ? Array.from(e.target.files) : []
        if (list.length) setFiles(prev => [...prev, ...list])
    }
    function onDrop(e: React.DragEvent<HTMLDivElement>) {
        e.preventDefault()
        setDragging(false)
        const list = Array.from(e.dataTransfer.files || [])
        if (list.length) setFiles(prev => [...prev, ...list])
    }
    function onRemove(i: number) {
        setFiles(prev => prev.filter((_, idx) => idx !== i))
    }
    function clearAll() {
        setFiles([])
        if (inputRef.current) inputRef.current.value = ''
    }

    async function onUpload() {
        setErr(null); setResult([])
        if (!studentId || !activityId || files.length === 0) {
            setErr('กรอก studentId, activityId และเลือกไฟล์อย่างน้อย 1 ไฟล์'); return
        }
        setUploading(true)
        try {
            const fd = new FormData()
            fd.append('studentId', studentId.trim())
            fd.append('activityId', String(activityId))
            files.forEach(f => fd.append('files', f))

            const res = await fetch('/api/student-activities/upload', { method: 'POST', body: fd })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'อัปโหลดไม่สำเร็จ')
            setResult(data.photos || [])
            clearAll()
        } catch (e: any) {
            setErr(e.message || 'อัปโหลดไม่สำเร็จ')
        } finally {
            setUploading(false)
        }
    }

    return (
        <div className="mx-auto max-w-4xl px-4 py-8">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">อัปโหลดรูปกิจกรรม</h1>
                <p className="text-muted mt-1">
                    กรอก <b>studentId</b> และ <b>activityId</b> จากนั้นเลือกไฟล์หรือใช้การลากวาง
                    ระบบจะบันทึกไฟล์ไว้ที่ <code className="rounded bg-gray-100 px-1 py-0.5 text-xs">/public/uploads</code>
                </p>
            </div>

            {/* Upload Card */}
            <section className="card p-6">
                {/* Inputs */}
                <div className="grid gap-3 sm:grid-cols-3">
                    <input
                        className="input"
                        placeholder="studentId (เช่น 65210001)"
                        value={studentId}
                        onChange={e => setStudentId(e.target.value.trim())}
                        autoComplete="off"
                        disabled={uploading}
                    />
                    <input
                        className="input"
                        placeholder="activityId (เช่น 101)"
                        type="number"
                        value={activityId}
                        onChange={e => setActivityId(e.target.value ? Number(e.target.value) : '')}
                        disabled={uploading}
                    />
                    <div className="flex gap-2">
                        <input
                            ref={inputRef}
                            className="input flex-1"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={onPick}
                            disabled={uploading}
                        />
                        <button
                            type="button"
                            className="btn-secondary whitespace-nowrap"
                            onClick={() => inputRef.current?.click()}
                            disabled={uploading}
                        >
                            เลือกไฟล์
                        </button>
                    </div>
                </div>

                {/* Dropzone */}
                <div
                    onDragOver={e => { e.preventDefault(); setDragging(true) }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={onDrop}
                    onClick={() => inputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    className={`mt-4 rounded-lg border border-dashed p-8 text-center transition
            ${dragging ? 'bg-sky-50 border-sky-300' : 'bg-gray-50'}
          `}
                    style={{ borderColor: dragging ? '#93c5fd' : undefined }}
                >
                    <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-sky-100">
                        <svg viewBox="0 0 24 24" className="h-5 w-5 text-sky-600" fill="currentColor">
                            <path d="M12 3a1 1 0 0 1 1 1v7h3l-4 4-4-4h3V4a1 1 0 0 1 1-1zM5 17a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3 1 1 0 1 1 2 0 5 5 0 0 1-5 5H8a5 5 0 0 1-5-5 1 1 0 1 1 2 0z" />
                        </svg>
                    </div>
                    <p className="text-sm text-muted">ลากวางรูปภาพที่นี่ หรือคลิกเพื่อเลือกไฟล์</p>
                </div>

                {/* Files list + previews */}
                {files.length > 0 && (
                    <div className="mt-4">
                        <div className="mb-2 flex items-center justify-between">
                            <p className="text-sm font-medium">
                                ไฟล์ที่จะอัปโหลด ({files.length}) · รวม {totalSizeKB} KB
                            </p>
                            <button className="text-xs text-muted underline" onClick={clearAll}>
                                ล้างทั้งหมด
                            </button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            {previews.map((p, i) => (
                                <figure key={i} className="overflow-hidden rounded border bg-white" style={{ borderColor: 'var(--border)' }}>
                                    <img src={p.url} alt={p.name} className="h-32 w-full object-cover" />
                                    <figcaption className="flex items-center justify-between gap-2 p-2 text-xs">
                                        <span className="truncate" title={p.name}>{p.name}</span>
                                        <button className="btn-danger" onClick={() => onRemove(i)}>ลบ</button>
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </div>
                )}

                {err && <p className="mt-3 text-sm text-red-600">{err}</p>}

                <div className="mt-5 flex items-center justify-end">
                    <button className="btn-primary" onClick={onUpload} disabled={uploading}>
                        {uploading ? 'กำลังอัปโหลด…' : 'อัปโหลด'}
                    </button>
                </div>
            </section>

            {/* Results */}
            {result.length > 0 && (
                <section className="mt-8">
                    <h2 className="mb-2 text-lg font-semibold">อัปโหลดสำเร็จ</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {result.map(p => (
                            <figure key={p.id} className="overflow-hidden rounded border bg-white" style={{ borderColor: 'var(--border)' }}>
                                <img src={p.url} alt={p.filename} className="h-32 w-full object-cover" />
                                <figcaption className="p-2 text-xs">
                                    <div className="truncate" title={p.filename}>{p.filename}</div>
                                    <div className="opacity-70">{(p.filesize / 1024).toFixed(1)} KB • {new Date(p.createdAt).toLocaleString()}</div>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </section>
            )}
        </div>
    )
}
