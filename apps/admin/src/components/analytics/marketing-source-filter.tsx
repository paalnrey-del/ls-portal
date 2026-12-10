import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { fieldTriggerClass } from "@/components/ui/field-styles";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SearchInput } from "@/components/ui/search-input";
import { cn } from "@/lib/utils";

const normalize = (value: string) => value.toLocaleLowerCase("ru").replaceAll("ё", "е").trim();

export function MarketingSourceFilter({
  sources,
  value = [],
  onChange,
}: {
  sources: string[];
  value?: string[];
  onChange: (sources: string[] | undefined) => void;
}) {
  const [query, setQuery] = useState("");
  const selected = new Set(value);
  const options = [...new Set([...sources, ...value])].sort((a, b) => a.localeCompare(b, "ru"));
  const search = normalize(query);
  const visible = options.filter((source) => normalize(source).includes(search));

  function toggle(source: string) {
    const next = selected.has(source)
      ? value.filter((name) => name !== source)
      : [...value, source];
    onChange(next.length ? next : undefined);
  }

  return (
    <Popover
      onOpenChange={(open) => {
        if (!open) setQuery("");
      }}
    >
      <PopoverTrigger asChild>
        <button type="button" className={cn(fieldTriggerClass, "w-48")} disabled={!options.length}>
          <span className="truncate">
            {value.length ? `Источники (${value.length})` : "Все источники"}
          </span>
          <ChevronDown aria-hidden className="size-4 shrink-0 opacity-50" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="Источники"
        className="flex max-h-(--radix-popover-content-available-height) w-72 max-w-(--radix-popover-content-available-width) flex-col p-2"
      >
        <SearchInput
          aria-label="Поиск по источникам"
          placeholder="Найти источник"
          value={query}
          onChange={setQuery}
        />
        <div className="my-1 max-h-56 overflow-y-auto overscroll-contain">
          {visible.map((source) => (
            <label
              key={source}
              className="flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted"
            >
              <Checkbox checked={selected.has(source)} onCheckedChange={() => toggle(source)} />
              <span className="min-w-0 wrap-break-word">{source}</span>
            </label>
          ))}
          {!visible.length && (
            <p className="px-2 py-3 text-sm text-muted-foreground">Источники не найдены</p>
          )}
        </div>
        {value.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0 self-start"
            onClick={() => onChange(undefined)}
          >
            Сбросить выбор
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
