"use client";

import { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SERVICE_CATEGORIES,
  SERVICE_MODES,
  SERVICE_SORT_OPTIONS,
} from "@/lib/constants";

type ServiceFiltersProps = {
  search?: string;
  category?: string;
  serviceMode?: string;
  sort?: string;
};

// The selects need a real value, so "all" is used when a filter is empty.
const ALL_VALUE = "all";

export default function ServiceFilters({
  search = "",
  category = "",
  serviceMode = "",
  sort = "",
}: ServiceFiltersProps) {
  const router = useRouter();

  // Every change writes the filters into the URL. The page reads them on the
  // server, which keeps the filters after a reload and makes them shareable.
  function updateFilters(nextValues: Partial<ServiceFiltersProps>) {
    const nextFilters = { search, category, serviceMode, sort, ...nextValues };
    const params = new URLSearchParams();

    if (nextFilters.search?.trim()) params.set("search", nextFilters.search.trim());
    if (nextFilters.category) params.set("category", nextFilters.category);
    if (nextFilters.serviceMode) params.set("serviceMode", nextFilters.serviceMode);
    if (nextFilters.sort) params.set("sort", nextFilters.sort);

    const query = params.toString();
    router.replace(query ? `/services?${query}` : "/services");
  }

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateFilters({ search: String(formData.get("search") ?? "") });
  }

  const hasActiveFilters = Boolean(search || category || serviceMode || sort);

  return (
    <section
      aria-label="Filter services"
      className="mt-10 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto] lg:items-end">
        <form
          // The key makes the input pick up a new URL value after navigation.
          key={search}
          onSubmit={handleSearchSubmit}
          className="flex gap-2"
          role="search"
        >
          <label htmlFor="service-search" className="sr-only">
            Search by service title or category
          </label>
          <Input
            id="service-search"
            name="search"
            type="search"
            defaultValue={search}
            placeholder="Search by title or category"
            className="h-10 bg-white"
          />
          <Button type="submit" className="h-10 bg-teal-800 hover:bg-teal-700">
            <Search className="size-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Search</span>
          </Button>
        </form>

        <div className="flex flex-col gap-1">
          <label htmlFor="service-category" className="text-xs font-medium text-slate-500">
            Category
          </label>
          <Select
            value={category || ALL_VALUE}
            onValueChange={(value) =>
              updateFilters({ category: !value || value === ALL_VALUE ? "" : value })
            }
          >
            <SelectTrigger id="service-category" className="h-10 w-full bg-white lg:w-44">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>All categories</SelectItem>
              {SERVICE_CATEGORIES.map((serviceCategory) => (
                <SelectItem key={serviceCategory} value={serviceCategory}>
                  {serviceCategory}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="service-mode" className="text-xs font-medium text-slate-500">
            Service mode
          </label>
          <Select
            value={serviceMode || ALL_VALUE}
            onValueChange={(value) =>
              updateFilters({ serviceMode: !value || value === ALL_VALUE ? "" : value })
            }
          >
            <SelectTrigger id="service-mode" className="h-10 w-full bg-white lg:w-44">
              <SelectValue placeholder="All modes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>All modes</SelectItem>
              {SERVICE_MODES.map((mode) => (
                <SelectItem key={mode} value={mode}>
                  {mode}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="service-sort" className="text-xs font-medium text-slate-500">
            Sort by
          </label>
          <Select
            value={sort || "newest"}
            onValueChange={(value) => updateFilters({ sort: value ?? "newest" })}
          >
            <SelectTrigger id="service-sort" className="h-10 w-full bg-white lg:w-48">
              <SelectValue placeholder="Newest" />
            </SelectTrigger>
            <SelectContent>
              {SERVICE_SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-10"
          disabled={!hasActiveFilters}
          onClick={() => router.replace("/services")}
        >
          <X className="size-4" aria-hidden="true" />
          Clear filters
        </Button>
      </div>
    </section>
  );
}
