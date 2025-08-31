"use client"

type Props = {
  summary: { total: number; present: number; absent: number; half: number; leave: number }
}

export function SummaryCards({ summary }: Props) {
  const items = [
    { label: "Total Days", value: summary.total, color: "border-gray-200" },
    { label: "Present", value: summary.present, color: "border-green-300" },
    { label: "Absent", value: summary.absent, color: "border-red-400" },
    { label: "Half Day", value: summary.half, color: "border-gray-300" },
    { label: "On Leave", value: summary.leave, color: "border-amber-300" },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {items.map((it) => (
        <div key={it.label} className={`rounded-md border ${it.color} bg-white p-3`}>
          <div className="text-xs text-gray-600">{it.label}</div>
          <div className="text-xl font-semibold">{it.value}</div>
        </div>
      ))}
    </div>
  )
}
