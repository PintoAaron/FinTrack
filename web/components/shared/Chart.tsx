'use client'
import React from 'react'
import PerformanceChart from '@/components/charts/performanceChart'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const Chart = ({
  data,
  handleYearChange,
  title,
  subTitle,
}: {
  data: { month: string; total_orders: number }[] | undefined
  handleYearChange: (value: number) => void
  title: string
  subTitle: string
}): JSX.Element => {
  const handleChange = (e: string) => {
    handleYearChange(Number(e))
  }

  const years = []
  const currentYear = new Date().getFullYear()
  for (let y = currentYear; y >= 2020; y--) {
    years.push(y)
  }

  return (
    <div className="w-3/5 bg-white p-4 rounded-lg shadow-sm text-blue-950">
      <div>
        <div className="flex flex-row justify-between">
          <div>
            <h3 className="text-textc text-xs px-6 uppercase">{subTitle}</h3>
            <h1
              className="text-xl font-bold pl-6 py-2 uppercase
            "
            >
              {title}
            </h1>
          </div>
          <div className="pl-6 py-2">
            <label className="mr-2" htmlFor="year">
              Select Year:
            </label>
            <Select
              onValueChange={handleChange}
              defaultValue={currentYear.toString()}
            >
              <SelectTrigger className="w-[80px]">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <PerformanceChart data={data ?? []} />
      </div>
    </div>
  )
}

export default Chart
