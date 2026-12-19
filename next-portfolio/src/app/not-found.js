import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[100svh] flex flex-col justify-end px-5 md:px-10 pb-10">
      <p className="text-sm text-mute mb-6">Error 404. This page doesn&apos;t exist.</p>
      <h1 className="text-[22vw] font-medium tracking-[-0.06em] leading-[0.8] -ml-[0.04em]">Lost?</h1>
      <Link href="/" className="mt-10 w-fit rounded-full bg-fg text-bg font-medium px-7 py-4">Back to the work →</Link>
    </div>
  );
}
