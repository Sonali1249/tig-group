import Link from "next/link"

export default function Home() {
  return (
    <main className="p-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-semibold mb-4">College Portal</h1>
      <ul className="list-disc ml-6">
        <li>
          <Link href="/attendance" className="text-red-700 underline">
            Faculty Attendance & Leaves
          </Link>
        </li>
      </ul>
    </main>
  )
}
