"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AccordionItemData {
  id: string;
  label?: string;
  title: string;
  content: React.ReactNode;
}

export function Accordion({
  items,
  allowMultiple = true,
  defaultOpenIds = [],
}: {
  items: AccordionItemData[];
  allowMultiple?: boolean;
  defaultOpenIds?: string[];
}) {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (isOpen) return prev.filter((item) => item !== id);
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  return (
    <div className="divide-y divide-line rounded-2xl border border-line bg-paper">
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <div key={item.id} className="px-5 py-1 sm:px-6">
            <button
              type="button"
              onClick={() => toggle(item.id)}
              aria-expanded={isOpen}
              aria-controls={`acc-panel-${item.id}`}
              id={`acc-btn-${item.id}`}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 py-3 text-left"
            >
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                {item.label && (
                  <span className="shrink-0 text-xs font-semibold text-fjord">
                    {item.label}
                  </span>
                )}
                <span className="text-base font-semibold text-ink">
                  {item.title}
                </span>
              </div>
              <ChevronDown
                className={cn(
                  "h-5 w-5 shrink-0 text-slate transition-transform duration-200",
                  isOpen && "rotate-180 text-ink"
                )}
                aria-hidden="true"
              />
            </button>
            <div
              id={`acc-panel-${item.id}`}
              role="region"
              aria-labelledby={`acc-btn-${item.id}`}
              hidden={!isOpen}
              className="pb-5 pt-1 text-sm leading-relaxed text-slate"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
