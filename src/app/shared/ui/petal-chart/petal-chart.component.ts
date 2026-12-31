import { Component, Input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PetalItem {
  id?: string;
  label: string;
  value: number | null;
  max?: number;
  color?: string;
  sublabel?: string;
}

interface PetalGeometry {
  item: PetalItem;
  color: string;
  bgPath: string;
  fgPath: string | null;
  percent: number;
}

const DEFAULT_COLORS = [
  '#1e40af', '#17b8a6', '#65a30d', '#f59e0b',
  '#8b5cf6', '#ec4899', '#0ea5e9', '#ef4444'
];

@Component({
  selector: 'app-petal-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './petal-chart.component.html',
  styleUrl: './petal-chart.component.scss'
})
export class PetalChartComponent {
  @Input() petals: PetalItem[] = [];
  @Input() maxValue = 20;
  @Input() centerLabel = 'Promedio';
  @Input() centerValue?: number | string;
  @Input() unit = '';
  @Input() showLegend = true;

  private readonly CX = 120;
  private readonly CY = 120;
  private readonly R_INNER = 40;
  private readonly R_OUTER = 108;

  get centerDisplay(): string {
    if (this.centerValue !== undefined && this.centerValue !== null) {
        const n = Number(this.centerValue);
        return isNaN(n) ? String(this.centerValue) : n.toFixed(2);
    }
    const vals = this.petals
        .map(p => p.value)
        .filter((v): v is number => v !== null && !isNaN(v));
    if (!vals.length) return '—';
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return avg.toFixed(2);
    }

  readonly geometry = computed<PetalGeometry[]>(() => {
    const list = this.petals;
    const n = list.length;
    if (!n) return [];

    const sector = 360 / n;
    const halfAngle = n === 1 ? 45 : sector * 0.36;

    return list.map((item, i) => {
      const angle = sector * i;
      const max = item.max ?? this.maxValue;
      const raw = item.value ?? 0;
      const pct = Math.max(0, Math.min(1, max > 0 ? raw / max : 0));

      const bgPath = this.buildPetalPath(angle, halfAngle, this.R_INNER, this.R_OUTER);
      const fgOuter = this.R_INNER + (this.R_OUTER - this.R_INNER) * pct;
      const fgPath = pct > 0.01
        ? this.buildPetalPath(angle, halfAngle, this.R_INNER, fgOuter)
        : null;

      return {
        item,
        color: item.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length],
        bgPath,
        fgPath,
        percent: pct * 100
      };
    });
  });

  private buildPetalPath(angle: number, halfAngle: number, rIn: number, rOut: number): string {
    const baseL = this.polar(this.CX, this.CY, rIn, angle - halfAngle);
    const baseR = this.polar(this.CX, this.CY, rIn, angle + halfAngle);
    const tip   = this.polar(this.CX, this.CY, rOut, angle);
    const midR  = rIn + (rOut - rIn) * 0.55;
    const ctrlL = this.polar(this.CX, this.CY, midR, angle - halfAngle * 1.45);
    const ctrlR = this.polar(this.CX, this.CY, midR, angle + halfAngle * 1.45);

    return `M ${baseL.x} ${baseL.y} ` +
           `Q ${ctrlL.x} ${ctrlL.y} ${tip.x} ${tip.y} ` +
           `Q ${ctrlR.x} ${ctrlR.y} ${baseR.x} ${baseR.y} Z`;
  }

  private polar(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
    const rad = ((deg - 90) * Math.PI) / 180;
    return {
      x: +(cx + r * Math.cos(rad)).toFixed(2),
      y: +(cy + r * Math.sin(rad)).toFixed(2)
    };
  }

  formatValue(v: number | null): string {
    if (v === null || v === undefined || isNaN(v)) return '—';
    return Number(v).toFixed(1);
  }
}