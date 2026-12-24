import Link from "next/link";
import SiteHeader from "../components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[100svh] flex-col items-center justify-center px-5 text-center">
        <p className="text-sm text-mute">error 404</p>
        <h1 className="mt-4 text-[clamp(3rem,12vw,9rem)] font-medium leading-[0.9] tracking-[-0.05em]">nothing on this page</h1>
        <Link href="/" className="mt-10 rounded-full bg-fg px-6 py-3.5 text-bg transition-transform hover:scale-[1.04]">back to the work</Link>
      </main>
    </>
  );
}
