import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { SF_NEIGHBORHOODS } from "@/lib/neighborhoods";
import { STRINGS } from "@/lib/strings";
import { cn } from "@/lib/utils";

interface FiltersBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedNeighborhood: string;
  onNeighborhoodChange: (neighborhood: string) => void;
  sortBy: "trending" | "new";
  onSortChange: (sort: "trending" | "new") => void;
  className?: string;
}

export function FiltersBar({
  searchQuery,
  onSearchChange,
  selectedNeighborhood,
  onNeighborhoodChange,
  sortBy,
  onSortChange,
  className
}: FiltersBarProps) {
  return (
    <div className={cn("bg-card rounded-xl shadow-sm p-6 mb-8", className)}>
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center">
        {/* Search Input */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            type="text"
            placeholder={STRINGS.feed.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
            data-testid="input-search"
          />
        </div>

        {/* Neighborhood Filter */}
        <div className="w-full lg:w-64">
          <Select value={selectedNeighborhood} onValueChange={onNeighborhoodChange}>
            <SelectTrigger data-testid="select-neighborhood-filter">
              <SelectValue placeholder={STRINGS.feed.allNeighborhoods} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{STRINGS.feed.allNeighborhoods}</SelectItem>
              {SF_NEIGHBORHOODS.map((neighborhood) => (
                <SelectItem key={neighborhood} value={neighborhood.toLowerCase()}>
                  {neighborhood}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Sort Toggle */}
        <div className="flex bg-muted rounded-lg p-1">
          <Button
            variant={sortBy === "trending" ? "default" : "ghost"}
            size="sm"
            onClick={() => onSortChange("trending")}
            className="font-medium"
            data-testid="button-sort-trending"
          >
            {STRINGS.feed.trending}
          </Button>
          <Button
            variant={sortBy === "new" ? "default" : "ghost"}
            size="sm"
            onClick={() => onSortChange("new")}
            className="font-medium"
            data-testid="button-sort-new"
          >
            {STRINGS.feed.new}
          </Button>
        </div>
      </div>
    </div>
  );
}
