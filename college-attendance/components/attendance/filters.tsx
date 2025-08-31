"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { CalendarIcon, FileSpreadsheet, Filter, FileText } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

type Props = {
  from: string
  to: string
  onChange: (range: { from: string; to: string }) => void
  onExport: (type?: string) => void
}

export function Filters({ from, to, onChange, onExport }: Props) {
  const [fromDate, setFromDate] = useState<Date | undefined>(from ? new Date(from) : undefined)
  const [toDate, setToDate] = useState<Date | undefined>(to ? new Date(to) : undefined)
  
  // Predefined date range options
  const dateRangeOptions = [
    { label: "Today", days: 0 },
    { label: "Last 7 days", days: 7 },
    { label: "Last 30 days", days: 30 },
    { label: "This month", type: "month" },
    { label: "Last month", type: "lastMonth" },
  ]
  
  // Apply date range changes
  const applyDateRange = () => {
    if (fromDate && toDate) {
      const fromStr = fromDate.toISOString().slice(0, 10)
      const toStr = toDate.toISOString().slice(0, 10)
      onChange({ from: fromStr, to: toStr })
    }
  }
  
  // Set predefined date range
  const setPredefinedRange = (option: { label: string; days?: number; type?: string }) => {
    const today = new Date()
    let newFromDate: Date
    let newToDate = new Date(today)
    
    if (option.days !== undefined) {
      // For day-based ranges
      newFromDate = new Date(today)
      if (option.days > 0) {
        newFromDate.setDate(today.getDate() - option.days)
      }
    } else if (option.type === "month") {
      // This month
      newFromDate = new Date(today.getFullYear(), today.getMonth(), 1)
    } else if (option.type === "lastMonth") {
      // Last month
      newFromDate = new Date(today.getFullYear(), today.getMonth() - 1, 1)
      newToDate = new Date(today.getFullYear(), today.getMonth(), 0)
    } else {
      return
    }
    
    setFromDate(newFromDate)
    setToDate(newToDate)
    
    // Apply the changes immediately
    const fromStr = newFromDate.toISOString().slice(0, 10)
    const toStr = newToDate.toISOString().slice(0, 10)
    onChange({ from: fromStr, to: toStr })
  }
  
  // Update local state when props change
  useEffect(() => {
    setFromDate(from ? new Date(from) : undefined)
    setToDate(to ? new Date(to) : undefined)
  }, [from, to])

  return (
    <div className="flex flex-col md:flex-row gap-3">
      <div className="flex flex-wrap gap-2 mb-2 md:mb-0">
        {dateRangeOptions.map((option) => (
          <Button 
            key={option.label} 
            variant="outline" 
            size="sm"
            onClick={() => setPredefinedRange(option)}
            className="text-xs h-8"
          >
            {option.label}
          </Button>
        ))}
      </div>
      
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">From</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !fromDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {fromDate ? format(fromDate, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={fromDate}
                onSelect={setFromDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">To</label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !toDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {toDate ? format(toDate, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={toDate}
                onSelect={setToDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="flex items-end gap-2">
          <Button
            onClick={applyDateRange}
            variant="secondary"
            size="sm"
            className="h-10"
          >
            <Filter className="mr-2 h-4 w-4" />
            Apply
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="default"
                size="sm"
                className="h-10 bg-green-600 hover:bg-green-700"
              >
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onExport("csv")}>
                <FileText className="mr-2 h-4 w-4" />
                Export as CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onExport("excel")}>
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Export as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}
