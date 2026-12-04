"use client";

import { FormEvent, useState, useSyncExternalStore } from "react";
import Button from "@/components/ui/Button";
import { propertyTypeOptions } from "@/lib/propertyTypes";
import { ChevronDown, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import styles from "./PropertyFilter.module.css";

const subscribeToUrl = (callback: () => void) => {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
};
const operationFromUrl = () => new URLSearchParams(window.location.search).get("operation") ?? "";
const typeFromUrl = () => new URLSearchParams(window.location.search).get("type") ?? "";

type PropertyFilterProps = {
  overlay?: boolean;
  autoSearch?: boolean;
  onSearch?: (filters: { type?: string; operation?: string }) => void;
};

export default function PropertyFilter({
  overlay = false,
  autoSearch = false,
  onSearch,
}: PropertyFilterProps) {
  const router = useRouter();
  const urlType = useSyncExternalStore(subscribeToUrl, typeFromUrl, () => "");
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const propertyType = selectedType ?? urlType;
  const urlOperation = useSyncExternalStore(subscribeToUrl, operationFromUrl, () => "");
  const [selectedOperation, setSelectedOperation] = useState<string | null>(null);
  const operation = selectedOperation ?? urlOperation;
  const searchIcon = <Search aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={1.8} />;
  const selectClass = `${styles.select} ${overlay ? "h-12" : "h-11"} min-w-0 w-full cursor-pointer touch-manipulation rounded-xl border border-[#858585] bg-white pl-3 text-base font-medium transition-colors hover:border-[#B71C1C] focus-visible:border-[#B71C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B71C1C] lg:text-sm`;
  const chevronClass = "pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B71C1C] forced-colors:hidden";
  const clearClass = "absolute right-8 top-1/2 flex h-8 w-8 -translate-y-1/2 touch-manipulation items-center justify-center rounded-md text-[#595959] transition-colors hover:bg-[#B71C1C]/10 hover:text-[#B71C1C] focus-visible:outline-2 focus-visible:outline-[#B71C1C]";

  function searchAutomatically(filters: { type?: string; operation?: string }) {
    if (!autoSearch) return;
    if (onSearch) {
      onSearch(filters);
      return;
    }
    const params = new URLSearchParams();
    if (filters.type) params.set("type", filters.type);
    if (filters.operation) params.set("operation", filters.operation);
    const query = params.toString();
    router.push(`/propiedades${query ? `?${query}` : ""}#listado-propiedades`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!onSearch && !autoSearch) return;
    event.preventDefault();
    if (autoSearch) return;
    const formData = new FormData(event.currentTarget);
    onSearch?.({
      type: String(formData.get("type") ?? "") || undefined,
      operation: String(formData.get("operation") ?? "") || undefined,
    });
  }

  function changeType(value: string) {
    if (value === propertyType) return;
    setSelectedType(value);
    searchAutomatically({ type: value || undefined, operation: operation || undefined });
  }

  function changeOperation(value: string) {
    if (value === operation) return;
    setSelectedOperation(value);
    searchAutomatically({ type: propertyType || undefined, operation: value || undefined });
  }

  return (
    <section
      className={
        overlay
          ? "mx-0 w-full max-w-7xl sm:w-17/20"
          : "rounded-xl border border-black/10 bg-white p-1.5 shadow-[0_4px_14px_-12px_rgba(0,0,0,0.18)] sm:p-2 md:p-1.5 lg:p-2"
      }
      aria-label="Filtros de propiedades"
    >
      <form
        action="/propiedades#listado-propiedades"
        method="get"
        onSubmit={handleSubmit}
        className={
          overlay
            ? autoSearch
              ? "grid grid-cols-1 gap-3 md:grid-cols-2 md:items-center md:gap-3"
              : "grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center md:gap-3"
            : autoSearch
              ? "grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-2 lg:items-center lg:gap-1"
              : "grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-center lg:gap-1"
        }
      >
        <div className="relative min-w-0">
          <select
            name="type" aria-label="Tipo de propiedad" value={propertyType}
            className={`${selectClass} ${propertyType ? "text-[#171717]" : "text-[#575757]"} ${autoSearch && propertyType ? "pr-16" : "pr-10"}`}
            onChange={event => changeType(event.target.value)}
          >
            <option value="">Tipo de propiedad</option>
            {propertyTypeOptions.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
          {autoSearch && propertyType && (
            <button type="button" aria-label="Limpiar tipo de propiedad" className={clearClass} onClick={() => changeType("")}>
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          )}
          <ChevronDown aria-hidden="true" className={chevronClass} />
        </div>
        <div className="relative min-w-0">
          <select
            name="operation" aria-label="Tipo de operación" value={operation}
            className={`${selectClass} ${operation ? "text-[#171717]" : "text-[#575757]"} ${autoSearch && operation ? "pr-16" : "pr-10"}`}
            onChange={event => changeOperation(event.target.value)}
          >
            <option value="">Tipo de operación</option>
            <option value="Venta">Venta</option>
            <option value="Alquiler">Alquiler</option>
          </select>
          {autoSearch && operation && (
            <button type="button" aria-label="Limpiar tipo de operación" className={clearClass} onClick={() => changeOperation("")}>
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          )}
          <ChevronDown aria-hidden="true" className={chevronClass} />
        </div>
        {overlay && !autoSearch ? (
          <Button
            type="submit"
            size="lg"
            aria-label="Buscar propiedades"
            className="h-12 w-full touch-manipulation shadow-sm md:col-span-1 md:w-auto md:justify-self-auto lg:w-12 lg:px-0"
          >
            {searchIcon}
            <span className="lg:hidden">Buscar</span>
          </Button>
        ) : !autoSearch ? (
          <Button
            type="submit"
            className="w-full touch-manipulation md:col-span-2 md:w-auto md:justify-self-end lg:col-span-1 lg:w-auto lg:min-w-28"
          >
            {searchIcon}
            <span>Buscar</span>
          </Button>
        ) : null}
      </form>
    </section>
  );
}
