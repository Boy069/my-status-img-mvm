// app/page.tsx
"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Uploaded = {
  id: number; activityId: number; url: string;
  filename: string; filetype: string; filesize: number; createdAt: string;
};

export default function Home() {
  const [studentId, setStudentId] = useState("");
  const [activityId, setActivityId] = useState<number | "">("");
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<Uploaded[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const list = e.target.files ? Array.from(e.target.files) : [];
    setFiles((prev) => [...prev, ...list]);
  }
  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const list = Array.from(e.dataTransfer.files || []);
    setFiles((prev) => [...prev, ...list]);
  }
  function removeAt(i: number) { setFiles(prev => prev.filter((_, idx) => idx !== i)); }

  async function onUpload() {
    setErr(null); setResult([]);
    if (!studentId || !activityId || files.length === 0) {
      setErr("กรอก studentId, activityId และเลือกไฟล์อย่างน้อย 1 ไฟล์"); return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("studentId", studentId.trim());
      fd.append("activityId", String(activityId));
      files.forEach(f => fd.append("files", f));
      const res = await fetch("/api/student-activities/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "อัปโหลดไม่สำเร็จ");
      setResult(data.photos || []);
      setFiles([]); if (inputRef.current) inputRef.current.value = "";
    } catch (e: any) { setErr(e.message || "อัปโหลดไม่สำเร็จ"); }
    finally { setUploading(false); }
  }

  return (
    <div className="relative mx-auto max-w-6xl px-4 py-10">
      {/* HERO (สว่างขึ้น) */}
      <section className="card p-6 sm:p-10">
        <div className="grid gap-8 sm:grid-cols-2 sm:items-center">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs"
              style={{ borderColor: "var(--border)", background: "#ffffff" }}>
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              ระบบอัปโหลดรูปกิจกรรม • Prisma • PostgreSQL
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
              อัปโหลดรูปกิจกรรม <span className="text-sky-700">ได้ทันที</span>
            </h1>
            <p className="mt-3 max-w-prose text-muted">
              เลือกรูปหลายไฟล์/ลากวาง แล้วกรอก <b>studentId</b> และ <b>activityId</b> ระบบจะบันทึกไฟล์ลง
              <code className="mx-1 rounded bg-gray-100 px-1 py-0.5 text-xs">public/uploads</code>
              และเก็บเมทาดาทาลงฐานข้อมูลอัตโนมัติ
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/students" className="btn-secondary">ดูรายชื่อนิสิต</Link>
              <Link href="/student-activities/upload" className="btn-secondary">หน้าอัปโหลดแบบเต็ม</Link>
            </div>
          </div>

          {/* Upload Card (สว่าง/คอนทราสต์สูง) */}
          <div className="card p-5 sm:p-6">
            <div className="grid sm:grid-cols-3 gap-3">
              <input className="input" placeholder="studentId (เช่น 65210001)"
                value={studentId} onChange={e => setStudentId(e.target.value.trim())} />
              <input className="input" placeholder="activityId (เช่น 101)" type="number"
                value={activityId} onChange={e => setActivityId(e.target.value ? Number(e.target.value) : "")} />
              <input ref={inputRef} className="input" type="file" multiple onChange={onPick} />
            </div>

            <div onDragOver={e => e.preventDefault()} onDrop={onDrop}
              className="mt-3 rounded-lg border border-dashed bg-gray-50 p-6 text-center"
              style={{ borderColor: "var(--border)" }}>
              <p className="text-sm text-muted">ลากวางไฟล์ที่นี่ หรือกดเลือกไฟล์ด้านบน</p>
            </div>

            {files.length > 0 && (
              <div className="mt-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium">ไฟล์ที่จะอัปโหลด ({files.length})</p>
                  <button className="text-xs underline text-muted"
                    onClick={() => { setFiles([]); if (inputRef.current) inputRef.current.value = ""; }}>
                    ล้างทั้งหมด
                  </button>
                </div>
                <ul className="space-y-2">
                  {files.map((f, i) => (
                    <li key={i} className="flex items-center justify-between gap-3 rounded border bg-white px-3 py-2"
                      style={{ borderColor: "var(--border)" }}>
                      <span className="truncate text-sm">{f.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted">{(f.size / 1024).toFixed(1)} KB</span>
                        <button className="btn-danger" onClick={() => removeAt(i)}>ลบ</button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {err && <p className="mt-3 text-sm text-red-600">{err}</p>}

            <div className="mt-4 flex items-center justify-end">
              <button className="btn-primary" onClick={onUpload} disabled={uploading}>
                {uploading ? "กำลังอัปโหลด…" : "อัปโหลด"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Logos */}
      <div className="mt-10 flex flex-wrap items-center gap-5 text-muted">
        <Image src="/next.svg" alt="Next.js" width={90} height={18} className="dark:invert" />
        <span>• Prisma • PostgreSQL • วีรวัฒน์ อินปลออด  652021069</span>
      </div>
    </div>
  );
}
