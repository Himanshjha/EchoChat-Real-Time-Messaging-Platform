import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <h1 className="text-6xl font-bold bg-gradient-to-r from-purple-400 to-blue-500 text-transparent bg-clip-text">
        EchoChat
      </h1>

      <p className="mt-6 text-zinc-400 max-w-xl">
        Real-time AI powered chat application built with Next.js, Clerk, and Convex.
      </p>

      <div className="mt-8 flex gap-4">
        <Link
          href="/dashboard"
          className="px-6 py-3 bg-purple-600 rounded-xl hover:bg-purple-700 transition"
        >
          Go to Dashboard
        </Link>

        <Link
          href="/sign-in"
          className="px-6 py-3 border border-zinc-700 rounded-xl hover:bg-zinc-800 transition"
        >
          Sign In
        </Link>
      </div>
    </main>
  );
}
