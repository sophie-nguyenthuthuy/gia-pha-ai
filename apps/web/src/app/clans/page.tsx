export default function ClansPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="font-han text-3xl text-vermilion">族</h1>
      <p className="mt-1 text-sm uppercase tracking-widest text-ink/60">Dòng họ</p>
      <p className="mt-6 text-ink/70">
        Danh sách dòng họ trên hệ thống. (UI sẽ render sau khi gọi
        <code className="mx-1 rounded bg-ink/10 px-1.5">GET /clans</code>.)
      </p>
    </main>
  );
}
