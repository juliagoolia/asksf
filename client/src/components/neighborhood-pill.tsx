import { NEIGHBORHOOD_COLORS } from "@/lib/neighborhoods";
import { cn } from "@/lib/utils";

interface NeighborhoodPillProps {
  neighborhood: string;
  className?: string;
}

export function NeighborhoodPill({ neighborhood, className }: NeighborhoodPillProps) {
  const colorClass = NEIGHBORHOOD_COLORS[neighborhood.toLowerCase()] || "bg-gray-100 text-gray-800";
  
  return (
    <span 
      className={cn(
        "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium",
        colorClass,
        className
      )}
      data-testid={`pill-neighborhood-${neighborhood.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {neighborhood}
    </span>
  );
}
