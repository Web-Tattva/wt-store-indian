"use client";

import { useState } from "react";

import { Icon } from "@/components/primitives/icon";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { SizeChart } from "@/lib/schema";

export function SizeChartModal({
  sizeChart,
  buttonLabel,
}: {
  sizeChart: SizeChart;
  buttonLabel: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="link" size="sm" className="h-auto px-0 text-xs underline">
          <Icon name="ruler" className="mr-1.5 size-3.5" />
          {buttonLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">{sizeChart.title}</DialogTitle>
          <DialogDescription>{sizeChart.subtitle}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5 text-sm">
          <dl className="grid gap-2 rounded-lg border bg-surface/60 p-4 sm:grid-cols-2">
            {sizeChart.sareeSpecs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-xs text-muted-foreground">{spec.label}</dt>
                <dd className="font-medium text-foreground">{spec.value}</dd>
              </div>
            ))}
          </dl>

          <div>
            <h3 className="mb-2 font-heading text-sm font-semibold">{sizeChart.blouseTableTitle}</h3>
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface text-muted-foreground">
                  <tr>
                    {sizeChart.columns.map((col) => (
                      <th key={col} className="px-3 py-2 font-semibold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {sizeChart.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, i) => (
                        <td key={i} className={i === 0 ? "px-3 py-2 font-semibold" : "px-3 py-2"}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">{sizeChart.note}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
