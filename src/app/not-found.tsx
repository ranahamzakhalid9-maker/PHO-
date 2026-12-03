import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container-x grid min-h-[80vh] place-items-center pt-24 text-center">
      <div>
        <p className="font-display text-[10rem] leading-none text-forest-900/10">404</p>
        <h1 className="-mt-10 font-display text-5xl">This field is still fallow.</h1>
        <p className="mt-4 text-muted">The page you&apos;re looking for doesn&apos;t exist.</p>
        <div className="mt-8 flex justify-center gap-3"><Link href="/" className="btn btn-primary">Back to Home</Link><Link href="/shop" className="btn btn-ghost text-forest-800">Shop Products</Link></div>
      </div>
    </div>
  );
}
