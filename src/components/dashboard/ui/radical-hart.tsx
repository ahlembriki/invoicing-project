"use client"

import { TrendingUp } from "lucide-react"
import { Label, PolarRadiusAxis, RadialBar, RadialBarChart } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import React from "react"
import { useTranslation } from "react-i18next"

const chartConfig = {} satisfies ChartConfig

interface RadicalChartProps {
  className?: string
  chartData: { name: string; value: number; fill: string }[]
}

export const RadicalChart: React.FC<RadicalChartProps> = ({ className, chartData }) => {
  const { t: tSettings } = useTranslation('settings');


  return (
    <Card className={`flex flex-col p-4 ${className ?? ''}`}>

      <CardHeader className="text-center space-y-1">
              <CardTitle className=" font-semibold">
              {tSettings('profile.radicalChart.title')}
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
              {tSettings('profile.radicalChart.description')}
              </CardDescription>
            </CardHeader>


      <CardContent className="flex flex-1 items-center pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square w-full max-w-[250px]"
        >
          <RadialBarChart
            data={chartData}
            innerRadius="70%"
            outerRadius="200%"
            barSize={40}
            startAngle={0}
            endAngle={chartData[0].value*360/100}
          >
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <PolarRadiusAxis type="number" domain={[0, 100]} tick={false} />
            {chartData?.map((data, index) => (
              <RadialBar
                key={index}
                dataKey="value"
                background
                label={{ position: 'insideStart', fill: '#fff' }}
                {...data}
              />
            ))}
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 font-medium leading-none">
        {tSettings('profile.radicalChart.total', { percentage: chartData[0].value.toLocaleString()} )}
        </div>
      </CardFooter>
    </Card>
  )
}