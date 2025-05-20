"use client"

import * as React from "react"
import { TrendingUp } from "lucide-react"
import { Label, Legend, Pie, PieChart } from "recharts"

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
import { useTranslation } from "react-i18next"

const chartConfig = {
    Actions: {
        label: "Actions",
      },
} satisfies ChartConfig

interface DonutChartProps {
    className?: string
    actionData: {
      name: string
      value: number
      fill:string
    }[]
  }


export const DonutChart: React.FC<DonutChartProps> = ({ className, actionData }) => {
  const totalActions = React.useMemo(
    () => actionData.reduce((acc, curr) => acc + curr.value, 0),
    [actionData] // Ajout de la dépendance pour recalculer quand les données changent
  )
  const { t: tSettings } = useTranslation('settings');


  return (
    <Card className={`flex flex-col p-4 ${className ?? ''}`}>
      <CardHeader className="text-center space-y-1">
        <CardTitle className=" font-semibold">
        {tSettings('profile.donutChart.title')}
        </CardTitle>
        <CardDescription className="text-sm text-muted-foreground">
        {tSettings('profile.donutChart.description')}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex justify-center">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square w-full max-w-[300px] md:max-w-[500px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
              <Legend verticalAlign="bottom" height={36} />
            <Pie
                data={actionData}
                innerRadius="50%"
                outerRadius="70%"
                paddingAngle={2}
                dataKey="value"
                animationDuration={400}
              >
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex flex-col items-center ">
        <div className="flex items-center gap-2 text-lg font-semibold text-primary">
        {tSettings('profile.donutChart.total',{ count: totalActions})}
        <TrendingUp className="h-4 w-4" />
        </div>
      </CardFooter>
    </Card>
  )
}
