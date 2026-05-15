import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-han text-5xl text-vermilion">族譜</h1>
      <p className="mt-2 text-sm uppercase tracking-widest text-ink/60">Gia Phả AI</p>

      <p className="mt-8 text-lg leading-relaxed">
        Dựng lại gia phả dòng họ Việt Nam từ sổ họ chép tay, bia mộ, hoành phi
        câu đối và phỏng vấn cụ — bằng OCR Hán–Nôm và AI ghép phả hệ.
      </p>

      <nav className="mt-10 grid grid-cols-2 gap-4">
        <Link href="/clans" className="rounded-lg border border-ink/20 p-4 hover:bg-ink/5">
          <div className="font-medium">Dòng họ</div>
          <div className="text-sm text-ink/70">Duyệt cây phả hệ theo chi</div>
        </Link>
        <Link href="/persons" className="rounded-lg border border-ink/20 p-4 hover:bg-ink/5">
          <div className="font-medium">Tra cứu người</div>
          <div className="text-sm text-ink/70">Theo tên, đời, năm sinh</div>
        </Link>
        <Link href="/sources" className="rounded-lg border border-ink/20 p-4 hover:bg-ink/5">
          <div className="font-medium">Nguồn tư liệu</div>
          <div className="text-sm text-ink/70">Sổ họ, bia mộ, hoành phi</div>
        </Link>
        <Link href="/ocr-review" className="rounded-lg border border-ink/20 p-4 hover:bg-ink/5">
          <div className="font-medium">Duyệt OCR</div>
          <div className="text-sm text-ink/70">Sửa transcript Hán–Nôm</div>
        </Link>
      </nav>
    </main>
  );
}
