'use client'
import { useEffect, useRef } from 'react'
import Chart, {
  ChartConfiguration,
  ChartData,
  ChartOptions,
} from 'chart.js/auto'

const PerformanceChart = ({
  data,
}: {
  data: Array<{ month: string; total_orders: number }>
}) => {
  const chartContainer = useRef<HTMLCanvasElement | null>(null)
  const chartInstance = useRef<Chart | null>(null)

  useEffect(() => {
    if (chartInstance.current) {
      chartInstance.current.destroy()
    }

    if (chartContainer.current) {
      const ctx = chartContainer.current.getContext('2d')
      if (ctx) {
        const chartData: ChartData = {
          labels: data.map((d) => d.month),
          datasets: [
            {
              label: 'Total Requests',
              data: data.map((d) => d.total_orders),
              backgroundColor: '#FB6340',
              barThickness: 5,
              borderRadius: 4,
            },
          ],
        }

        const chartOptions: ChartOptions = {
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 10,
              },
              title: {
                display: true,
                text: 'Total Requests',
              },
            },
            x: {
              title: {
                display: true,
                text: 'Months',
              },
            },
          },
          plugins: {
            title: {
              display: true,
              font: {
                size: 18,
              },
            },
          },
        }

        const config: ChartConfiguration = {
          type: 'bar',
          data: chartData,
          options: chartOptions,
        }

        chartInstance.current = new Chart(ctx, config)
      }
    }

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy()
      }
    }
  }, [data])

  return (
    <div>
      <canvas ref={chartContainer} style={{ height: '200px' }}></canvas>
    </div>
  )
}

export default PerformanceChart
