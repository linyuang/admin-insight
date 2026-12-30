import * as echarts from 'echarts';
import { LineChart, type LineSeriesOption } from 'echarts/charts';
import { GridComponent, type GridComponentOption } from 'echarts/components';
import { UniversalTransition } from 'echarts/features';
import { CanvasRenderer } from 'echarts/renderers';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Button } from "@/components/ui/button"
import { ChevronDownIcon } from "lucide-react"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

type EChartsOption = echarts.ComposeOption<GridComponentOption | LineSeriesOption>;

// 注册必须的组件
echarts.use([
  GridComponent,
  LineChart,
  UniversalTransition,
  CanvasRenderer
]);

export const DashboardRouterConfig = {
  path: '/dashboard',
  Component: Dashboard,
  handle: {
    title: 'Dashboard',
    breadcrumb: 'Dashboard',
  }
}

const LineChartRender = ({ title, data }: { title: string, data?: LineSeriesOption }): ReactNode => {
  const [isRatio, setIsRatio] = useState(false);
  const [open, setOpen] = useState(true);
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const chartDom = chartRef.current;
    if (!chartDom) return;
    const myChart = echarts.init(chartDom);
    const option: EChartsOption = {
      xAxis: {
        type: 'category',
        data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      },
      yAxis: {
        type: 'value'
      },
      series: [
        {
          data: [150, 230, 224, 218, 135, 147, 260],
          type: 'line'
        }
      ]
    };
    myChart.setOption(option);
    return () => {
      myChart.dispose();
    }
  }, [open, data]);

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-md data-open:bg-muted">
      <CollapsibleTrigger render={<Button variant="ghost" className="w-full">
        {title}
        <ChevronDownIcon className="ml-auto group-data-panel-open/button:rotate-180" />
      </Button>} />
      <CollapsibleContent className="flex flex-col items-start gap-2 p-2.5 pt-0 text-sm">
        <div className="flex items-center space-x-2">
          <Switch id="airplane-mode" defaultChecked={isRatio} onCheckedChange={setIsRatio} />
          <Label htmlFor="airplane-mode">开启环比</Label>
        </div>
        <div ref={chartRef} id={title} className="w-full h-100"></div>
      </CollapsibleContent>
    </Collapsible>
  )
}

export default function Dashboard() {
  return (
    <div className="w-full">
      <h1>数据看板</h1>
      <LineChartRender title="总用户"></LineChartRender>
      <LineChartRender title="活跃"></LineChartRender>
      <LineChartRender title="新增"></LineChartRender>
    </div>
  )
}