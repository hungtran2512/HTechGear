"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatVND } from "@/lib/format";
import { Locale } from "@/lib/i18n";

export interface DashboardChartDatum {
  date: string;
  label: string;
  realRevenue: number;
  demoRevenue: number;
  realOrders: number;
  demoOrders: number;
  totalOrders: number;
}

interface DashboardChartsProps {
  chartType: "area" | "bar";
  scope: "all" | "real" | "demo";
  locale: Locale;
  data: DashboardChartDatum[];
  labels: {
    realRevenue: string;
    demoRevenue: string;
    realOrders: string;
    demoOrders: string;
  };
}

export default function DashboardCharts({
  chartType,
  scope,
  locale,
  data,
  labels,
}: DashboardChartsProps) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {chartType === "area" ? (
          <AreaChart data={data}>
            <defs>
              <linearGradient id="realRevGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="demoRevGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748B" }} />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748B" }}
              tickFormatter={(v: number) =>
                v >= 1_000_000
                  ? `${(v / 1_000_000).toFixed(1)}M`
                  : v >= 1_000
                  ? `${Math.round(v / 1_000)}k`
                  : String(v)
              }
            />
            <Tooltip
              formatter={(value: number) => formatVND(value, locale)}
              contentStyle={{
                borderRadius: "12px",
                borderColor: "#E2E8F0",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            {scope !== "demo" && (
              <Area
                type="monotone"
                dataKey="realRevenue"
                name={labels.realRevenue}
                stroke="#06B6D4"
                strokeWidth={2.5}
                fill="url(#realRevGrad)"
              />
            )}
            {scope !== "real" && (
              <Area
                type="monotone"
                dataKey="demoRevenue"
                name={labels.demoRevenue}
                stroke="#6366F1"
                strokeWidth={2}
                fill="url(#demoRevGrad)"
              />
            )}
          </AreaChart>
        ) : (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748B" }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                borderColor: "#E2E8F0",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "12px" }} />
            {scope !== "demo" && (
              <Bar
                dataKey="realOrders"
                name={labels.realOrders}
                fill="#06B6D4"
                radius={[6, 6, 0, 0]}
              />
            )}
            {scope !== "real" && (
              <Bar
                dataKey="demoOrders"
                name={labels.demoOrders}
                fill="#6366F1"
                radius={[6, 6, 0, 0]}
              />
            )}
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
