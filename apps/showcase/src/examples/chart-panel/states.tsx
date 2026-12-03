import { ChartPanel, LineChart } from '@swanlab/ui'
import { loss1500, series } from '../fixtures'

const loss = [series('train/loss', 'resnet50-baseline', loss1500)]

/** Loading preserves the mounted chart; error and no-children are distinct from success. */
export default function ChartPanelStates() {
  return (
    <div className="grid w-full max-w-[760px] grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
      <ChartPanel title="train/loss · 加载中" series={loss} loading>
        <LineChart series={loss} height={180} showLegend={false} />
      </ChartPanel>
      <ChartPanel title="train/loss · 请求失败" series={[]} error="请求超时，请检查网络后重试" />
      <ChartPanel title="train/loss · 暂无数据" series={[]} />
    </div>
  )
}
