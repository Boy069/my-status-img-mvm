// app/api/student-activities/upload/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const schema = z.object({
    studentId: z.string().min(1),
    activityId: z.coerce.number().int().positive(),
})

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads')
const safe = (name: string) => name.replace(/[^a-zA-Z0-9._-]/g, '-')

export async function POST(req: Request) {
    const ct = req.headers.get('content-type') || ''
    if (!ct.includes('multipart/form-data')) {
        return NextResponse.json({ error: 'ต้องเป็น multipart/form-data' }, { status: 415 })
    }

    const form = await req.formData()
    const studentId = String(form.get('studentId') ?? '')
    const activityId = Number(form.get('activityId') ?? 0)

    const parsed = schema.safeParse({ studentId, activityId })
    if (!parsed.success) {
        return NextResponse.json({ error: 'พารามิเตอร์ไม่ถูกต้อง', issues: parsed.error.flatten() }, { status: 400 })
    }

    // ตรวจว่า activity เป็นของ student คนนี้จริง
    const activity = await prisma.studentActivity.findUnique({ where: { id: parsed.data.activityId } })
    if (!activity) return NextResponse.json({ error: 'ไม่พบกิจกรรม' }, { status: 404 })
    if (activity.studentId !== parsed.data.studentId) {
        return NextResponse.json({ error: 'activityId ไม่ตรงกับ studentId' }, { status: 400 })
    }

    await mkdir(UPLOAD_DIR, { recursive: true })

    const files = form.getAll('files').filter((f): f is File => f instanceof File && f.size > 0)
    if (files.length === 0) return NextResponse.json({ error: 'ไม่พบไฟล์' }, { status: 400 })

    const saved = []
    for (const f of files) {
        const ext = path.extname(f.name)
        const base = safe(path.basename(f.name, ext))
        const stamp = crypto.randomBytes(4).toString('hex')
        const filename = `${stamp}-${base}${ext}`
        const filePath = path.join(UPLOAD_DIR, filename)

        const bytes = Buffer.from(await f.arrayBuffer())
        await writeFile(filePath, bytes)

        const rec = await prisma.studentActivityPhoto.create({
            data: { filename: f.name, url: `/uploads/${filename}`, activityId: parsed.data.activityId },
            select: { id: true, activityId: true, url: true, createdAt: true },
        })

        saved.push({
            ...rec,
            filename: f.name,
            filetype: f.type,
            filesize: f.size,
        })
    }

    return NextResponse.json({ success: true, photos: saved }, { status: 201 })
}
