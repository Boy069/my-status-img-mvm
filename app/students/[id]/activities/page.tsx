// app/students/[id]/activities/page.tsx
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const fmt = new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
})

export default async function StudentActivities({ params }: { params: { id: string } }) {
    const student = await prisma.student.findUnique({
        where: { id: params.id },
        include: {
            activities: {
                orderBy: { date: 'desc' },
                include: { photos: { orderBy: { createdAt: 'desc' } } },
            },
        },
    })
    if (!student) notFound()

    const totalPhotos = student.activities.reduce((s, a) => s + a.photos.length, 0)

    return (
        <div className="mx-auto max-w-5xl px-4 py-8">
            {/* Breadcrumb */}
            <nav className="mb-4 text-sm">
                <Link href="/students" className="text-sky-700 hover:underline">รายชื่อนิสิต</Link>
                <span className="mx-2 opacity-60">/</span>
                <span className="opacity-80">กิจกรรมของนิสิต</span>
            </nav>

            {/* Header */}
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">
                    กิจกรรมของ {student.name}
                </h1>
                <p className="text-muted mt-1">
                    รหัส: {student.id} · กิจกรรม {student.activities.length} รายการ · รูปภาพ {totalPhotos} รูป
                </p>
            </div>

            {/* Activities */}
            {student.activities.length === 0 ? (
                <div className="card p-8 text-center">
                    <div className="mx-auto mb-2 h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                        <svg viewBox="0 0 24 24" className="h-5 w-5 text-gray-500" fill="currentColor">
                            <path d="M19 4h-3.18C15.4 2.84 14.3 2 13 2h-2c-1.3 0-2.4.84-2.82 2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM7 6h10v2H7V6zm10 12H7V10h10v8z" />
                        </svg>
                    </div>
                    <p className="text-muted">ยังไม่มีกิจกรรม</p>
                    <div className="mt-3">
                        <Link href="/student-activities/upload" className="btn-secondary">อัปโหลดรูปกิจกรรม</Link>
                    </div>
                </div>
            ) : (
                <div className="space-y-4">
                    {student.activities.map(act => (
                        <section key={act.id} className="card p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-semibold">{act.title}</h2>
                                    <p className="text-sm text-muted">
                                        {fmt.format(new Date(act.date))}
                                        {act.detail ? ` · ${act.detail}` : ''}
                                    </p>
                                </div>
                                <span className="inline-flex items-center justify-center rounded-full bg-sky-50 px-2 py-0.5 text-xs text-sky-700">
                                    รูป {act.photos.length}
                                </span>
                            </div>

                            {act.photos.length > 0 ? (
                                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                    {act.photos.map(p => (
                                        <figure key={p.id} className="overflow-hidden rounded border bg-white" style={{ borderColor: 'var(--border)' }}>
                                            <a href={p.url} target="_blank" rel="noreferrer">
                                                <img src={p.url} alt={p.filename} className="h-32 w-full object-cover transition hover:opacity-90" />
                                            </a>
                                            <figcaption className="p-2 text-[11px] truncate" title={p.filename}>
                                                {p.filename}
                                            </figcaption>
                                        </figure>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-muted mt-2">ยังไม่มีรูปของกิจกรรมนี้</p>
                            )}
                        </section>
                    ))}
                </div>
            )}
        </div>
    )
}
