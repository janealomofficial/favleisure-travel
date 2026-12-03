import React from "react";
import { Accordion } from "@/components/ui/Accordion";
import type { TourItineraryItem } from "@/types/database";

export function Itinerary({ items }: { items: TourItineraryItem[] }) {
  if (items.length === 0) return null;

  return (
    <Accordion
      allowMultiple
      defaultOpenIds={[items[0].id]}
      items={items.map((item) => ({
        id: item.id,
        label: item.day_label,
        title: item.title,
        content: <p>{item.description}</p>,
      }))}
    />
  );
}
