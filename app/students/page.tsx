// app/students/page.tsx
import { prisma } from '@/lib/prisma'
import Link from 'next/link'

export default async function StudentsPage() {
    const students = await prisma.student.findMany({
        orderBy: { id: 'asc' },
        include: { _count: { select: { activities: true } } },
    })

    return (
        <div className="mx-auto max-w-5xl px-4 py-8">
            <div className="mb-4 flex items-end justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">รายชื่อนิสิต</h1>
                    <p className="text-muted mt-1">จำนวนนิสิตทั้งหมด {students.length} คน</p>
                </div>
                <Link href="/student-activities/upload" className="btn-secondary">
                    อัปโหลดรูปกิจกรรม
                </Link>
            </div>

            <div className="card overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50 text-left">
                            <th className="p-3 border-b">รหัส</th>
                            <th className="p-3 border-b">ชื่อ</th>
                            <th className="p-3 border-b">จำนวนกิจกรรม</th>
                            <th className="p-3 border-b">ดูรายละเอียด</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map((s, i) => (
                            <tr key={s.id} className={i % 2 ? 'bg-white' : 'bg-gray-50/40'}>
                                <td className="p-3 border-b">{s.id}</td>
                                <td className="p-3 border-b">{s.name}</td>
                                <td className="p-3 border-b">
                                    <span className="inline-flex min-w-[2rem] items-center justify-center rounded-full bg-sky-50 px-2 py-0.5 text-sky-700">
                                        {s._count.activities}
                                    </span>
                                </td>
                                <td className="p-3 border-b">
                                    <Link
                                        className="text-sky-700 underline hover:opacity-80"
                                        href={`/students/${s.id}/activities`}
                                    >
                                        เปิดดู
                                    </Link>
                                </td>
                            </tr>
                        ))}
                        {students.length === 0 && (
                            <tr>
                                <td colSpan={4} className="p-6 text-center">
                                    <div className="mx-auto max-w-md">
                                        <div className="mx-auto mb-2 h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                                            <svg viewBox="0 0 24 24" className="h-5 w-5 text-gray-500" fill="currentColor">
                                                <path d="M12 2a7 7 0 0 1 7 7v2h1a2 2 0 1 1 0 4h-1v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-4H4a2 2 0 1 1 0-4h1V9a7 7 0 0 1 7-7zm0 2a5 5 0 0 0-5 5v2h10V9a5 5 0 0 0-5-5z" />
                                            </svg>
                                        </div>
                                        <p className="text-muted">ยังไม่มีข้อมูลนิสิต</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
