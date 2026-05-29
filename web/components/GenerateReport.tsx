'use client'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { toast } from 'sonner'
import {
  HeaderConfig,
  getHeadersForModel,
  extractValueFromPath,
} from '@/utils/report-headers'

interface GenerateReportProps<T> {
  data: T[]
  modelName:
    | 'Asset'
    | 'Inventory'
    | 'Supplier'
    | 'Client'
    | 'Storage'
    | 'Requisition'
    | 'Accounting'
  customHeaders?: HeaderConfig[]
  title?: string
}

const GenerateReport = <T extends Record<string, any>>({
  data,
  modelName,
  customHeaders,
  title = `${modelName} Report`,
}: GenerateReportProps<T>) => {
  const [open, setOpen] = useState(false)
  const [exportFormat, setExportFormat] = useState<'PDF' | 'Excel'>('PDF')

  const headers = customHeaders || getHeadersForModel(modelName)

  const transformData = (rawData: T[]) => {
    const headerLabels = headers.map((h) => h.label)

    const transformedData = rawData.map((item) => {
      return headers.map((header) => {
        const value = extractValueFromPath(item, header.key)
        return header.formatter
          ? header.formatter(value, item)
          : value?.toString() || ''
      })
    })

    return { headers: headerLabels, data: transformedData }
  }

  const exportToPDF = () => {
    try {
      // Create PDF in landscape orientation
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a3',
      })
      const { headers: headerLabels, data: transformedData } =
        transformData(data)

      // Add title with adjusted positioning for landscape

      doc.setFontSize(18) // Slightly larger title
      doc.text(title, 14, 15)
      doc.setFontSize(12) // Larger date text
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 25)

      // Add table with adjusted settings for landscape
      autoTable(doc, {
        head: [headerLabels],
        body: transformedData,
        startY: 35,
        styles: {
          fontSize: 9, // Slightly larger font
          cellPadding: 3, // More padding for better readability
        },
        headStyles: {
          fillColor: [0, 105, 92],
          fontSize: 10, // Larger header font
          fontStyle: 'bold',
        },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        // Adjust column widths for landscape mode
        columnStyles: {
          // Make description column wider if it exists
          [headers.findIndex((h) => h.key === 'description')]: {
            cellWidth: 70,
          },
          // Make date columns slightly wider
          [headers.findIndex((h) => h.key === 'created_at')]: { cellWidth: 25 },
          [headers.findIndex((h) => h.key === 'purchase_date')]: {
            cellWidth: 25,
          },
          // Ensure other columns have reasonable widths
          ...headers.reduce(
            (acc, _, index) => ({
              ...acc,
              [index]: { cellWidth: 'auto', minCellWidth: 20 },
            }),
            {}
          ),
        },
        margin: { top: 35, right: 14, bottom: 20, left: 14 }, // Adjusted margins
      })

      const fileName = `${modelName}_Report_${new Date().toISOString().split('T')[0]}.pdf`
      doc.save(fileName)
      toast.success(`${modelName} PDF exported successfully!`)
      setOpen(false)
    } catch (error) {
      console.error('PDF Export Error:', error)
      toast.error('Failed to export PDF')
    }
  }

  const exportToCSV = () => {
    try {
      const { headers: headerLabels, data: transformedData } =
        transformData(data)

      const csvContent = [
        headerLabels.join(','),
        ...transformedData.map((row) =>
          row
            .map((cell) => {
              const cellStr = cell.toString()
              return cellStr.includes(',') || cellStr.includes('"')
                ? `"${cellStr.replace(/"/g, '""')}"`
                : cellStr
            })
            .join(',')
        ),
      ].join('\n')

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      const fileName = `${modelName}_Report_${new Date().toISOString().split('T')[0]}.csv`

      link.setAttribute('href', url)
      link.setAttribute('download', fileName)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      toast.success(`${modelName} Excel exported successfully!`)
      setOpen(false)
    } catch (error) {
      console.error('CSV Export Error:', error)
      toast.error('Failed to export Excel')
    }
  }

  const handleExportReport = () => {
    if (!data.length) {
      toast.error('No data available to export')
      return
    }

    if (exportFormat === 'PDF') {
      exportToPDF()
    } else {
      exportToCSV()
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>
        <Button variant="outline">Generate Report</Button>
      </DialogTrigger>

      <DialogContent>
        <DialogTitle>Generate {title}</DialogTitle>
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-semibold">Export Report</h2>
          </div>

          <div className="mb-4">
            <span className="block text-sm text-start font-medium text-gray-700">
              Export As:
            </span>
            <div className="mt-2 flex gap-4">
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  className="form-radio text-primary"
                  name="exportFormat"
                  value="PDF"
                  checked={exportFormat === 'PDF'}
                  onChange={(e) =>
                    setExportFormat(e.target.value as 'PDF' | 'Excel')
                  }
                />
                <span className="ml-2">PDF</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="radio"
                  className="form-radio text-primary"
                  name="exportFormat"
                  value="Excel"
                  checked={exportFormat === 'Excel'}
                  onChange={(e) =>
                    setExportFormat(e.target.value as 'PDF' | 'Excel')
                  }
                />
                <span className="ml-2">Excel</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <DialogClose asChild>
              <Button variant="outline" className="w-1/2">
                Cancel
              </Button>
            </DialogClose>
            <Button className="w-1/2" onClick={handleExportReport}>
              Export Report
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default GenerateReport
