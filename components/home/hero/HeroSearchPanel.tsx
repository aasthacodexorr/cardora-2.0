"use client";

import {
  useState,
  useEffect,
  Suspense,
  useCallback,
  useRef,
  useMemo,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAppConfig } from "@/app/providers";
import {
  ArrowRight,
  CarFront,
  CreditCard,
  Search,
  X,
} from "lucide-react";

const TradeArrowsIcon = ({ className = "" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    width={20}
    height={20}
    aria-hidden="true"
  >
    <path d="m17 4 4 4-4 4" />
    <path d="M21 8H7" />
    <path d="m7 20-4-4 4-4" />
    <path d="M3 16h14" />
  </svg>
);
import {
  getInventoryUrlByBodyType,
  getInventoryUrlByMake,
  getInventoryUrlByQuery,
} from "@/lib/inventoryUrls";
import { getInventoryRecordKey } from "@/lib/inventoryRecords";

type SuggestionKind = "vehicle";

type SearchSuggestion = {
  id: string;
  label: string;
  query: string;
  kind: SuggestionKind;
};

type SearchHit = {
  document?: {
    id?: string | number;
    inventory_id?: string | number;
    stock_no?: string | number;
    vin?: string;
    year?: string | number;
    year_search?: string | number;
    make?: string;
    model?: string;
    status?: string;
  };
};

type SearchResponse = {
  found?: number;
  hits?: SearchHit[];
};

const QUICK_LINKS = [
  { label: "Shop Cars", href: "/inventory", icon: CarFront },
  { label: "Sell or Trade", href: "/trade-in-my-car", icon: TradeArrowsIcon },
  { label: "Get Financing", href: "/financing", icon: CreditCard },
] as const;

const POPULAR_MAKES = ["Toyota", "Honda", "Ford", "Hyundai"];
const RECENT_SEARCHES_STORAGE_KEY = "cardora:recent-searches";
const RECENT_SEARCHES_CHANGE_EVENT = "cardora:recent-searches-change";
const MAX_RECENT_SEARCHES = 5;

const subscribeToRecentSearches = (onStoreChange: () => void) => {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(RECENT_SEARCHES_CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(RECENT_SEARCHES_CHANGE_EVENT, onStoreChange);
  };
};

const getRecentSearchesSnapshot = () => {
  try {
    return window.localStorage.getItem(RECENT_SEARCHES_STORAGE_KEY) || "[]";
  } catch (error) {
    console.error("Unable to read recent searches:", error);
    return "[]";
  }
};

const getServerRecentSearchesSnapshot = () => "[]";

const getSuggestions = (hits: SearchHit[]): SearchSuggestion[] => {
  const vehicles = new Map<string, SearchSuggestion>();
  const seenRecords = new Set<string>();

  hits.forEach(({ document }) => {
    if (!document) return;

    const make = document.make?.trim();
    const model = document.model?.trim();
    const year = String(document.year || document.year_search || "").trim();
    if (!make && !model) return;

    const recordKey = getInventoryRecordKey(document);
    if (recordKey && seenRecords.has(recordKey)) return;
    if (recordKey) seenRecords.add(recordKey);

    const label = [year, make, model].filter(Boolean).join(" ");
    if (!label) return;

    const id = `vehicle:${label.toLowerCase()}`;
    if (!vehicles.has(id)) {
      vehicles.set(id, { id, label, query: label, kind: "vehicle" });
    }
  });

  return Array.from(vehicles.values());
};

const HeroSearchPanelContent = () => {
  const appConfig = useAppConfig();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const recentSearchesSnapshot = useSyncExternalStore(
    subscribeToRecentSearches,
    getRecentSearchesSnapshot,
    getServerRecentSearchesSnapshot
  );
  const recentSearches = useMemo(() => {
    try {
      const parsedSearches: unknown = JSON.parse(recentSearchesSnapshot);
      if (!Array.isArray(parsedSearches)) {
        throw new Error("Recent searches storage must contain an array.");
      }

      return parsedSearches
        .filter((search): search is string => typeof search === "string")
        .map((search) => search.trim())
        .filter(Boolean)
        .slice(0, MAX_RECENT_SEARCHES);
    } catch (error) {
      console.error("Unable to parse recent searches:", error);
      return [];
    }
  }, [recentSearchesSnapshot]);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestControllerRef = useRef<AbortController | null>(null);

  const fetchSuggestions = useCallback(async (query: string) => {
    const normalizedQuery = query.trim();
    requestControllerRef.current?.abort();

    if (!normalizedQuery) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    requestControllerRef.current = controller;

    try {
      setIsLoading(true);
      const protocol = appConfig.site.typesense_protocol || "https";
      const host = appConfig.site.typesense_host;
      const port = Number(appConfig.site.typesense_port) || 443;
      const searchKey = appConfig.site.inventory_search_only_key;
      const collection = appConfig.site.collection;
      const perPage = 250;
      const baseSearchUrl =
        `${protocol}://${host}:${port}/collections/${collection}/documents/search` +
        `?q=${encodeURIComponent(normalizedQuery)}` +
        "&query_by=make,model,year_search,trim,vin,stock_no,exterior_color" +
        `&filter_by=status:=instock&per_page=${perPage}&num_typos=0` +
        "&include_fields=id,inventory_id,stock_no,vin,year,year_search,make,model,status";

      const response = await fetch(`${baseSearchUrl}&page=1`, {
        headers: { "X-TYPESENSE-API-KEY": searchKey },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Search suggestions failed: ${response.status} ${response.statusText}`);
      }

      const results = (await response.json()) as SearchResponse;
      let allHits = results.hits || [];

      const totalFound = Number(results.found) || allHits.length;
      const totalPages = Math.min(4, Math.ceil(totalFound / perPage));
      if (totalPages > 1) {
        const extraResponses = await Promise.all(
          Array.from({ length: totalPages - 1 }, (_, idx) =>
            fetch(`${baseSearchUrl}&page=${idx + 2}`, {
              headers: { "X-TYPESENSE-API-KEY": searchKey },
              signal: controller.signal,
            }).then((res) => (res.ok ? (res.json() as Promise<SearchResponse>) : null))
          )
        );
        extraResponses.forEach((extra) => {
          if (extra?.hits?.length) {
            allHits = allHits.concat(extra.hits);
          }
        });
      }

      if (!controller.signal.aborted) {
        setSuggestions(getSuggestions(allHits));
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      console.error("Error fetching vehicle suggestions:", error);
      setSuggestions([]);
    } finally {
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }, [appConfig]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setSearchQuery(value);
    setShowDropdown(true);
    setSuggestions([]);
    setIsLoading(Boolean(value.trim()));

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    requestControllerRef.current?.abort();

    debounceTimerRef.current = setTimeout(() => {
      void fetchSuggestions(value);
    }, 250);
  };

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      requestControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const handleOutsidePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !searchPanelRef.current?.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
    };
  }, []);

  const saveRecentSearches = (searches: string[]) => {
    try {
      window.localStorage.setItem(
        RECENT_SEARCHES_STORAGE_KEY,
        JSON.stringify(searches)
      );
      window.dispatchEvent(new Event(RECENT_SEARCHES_CHANGE_EVENT));
    } catch (error) {
      console.error("Unable to save recent searches:", error);
    }
  };

  const rememberRecentSearch = (search: string) => {
    const normalizedSearch = search.trim();
    if (!normalizedSearch) return;

    saveRecentSearches(
      [
        normalizedSearch,
        ...recentSearches.filter(
          (item) => item.toLowerCase() !== normalizedSearch.toLowerCase()
        ),
      ].slice(0, MAX_RECENT_SEARCHES)
    );
  };

  const handleSearch = (query = searchQuery) => {
    const normalizedQuery = query.trim();
    setShowDropdown(false);
    rememberRecentSearch(normalizedQuery);
    router.push(
      normalizedQuery
        ? getInventoryUrlByQuery(normalizedQuery, appConfig)
        : "/inventory"
    );
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setSearchQuery(suggestion.query);
    handleSearch(suggestion.query);
  };

  const handlePopularMakeClick = (make: string) => {
    rememberRecentSearch(make);
    router.push(getInventoryUrlByMake(make, appConfig));
  };

  const handlePopularBodyTypeClick = () => {
    rememberRecentSearch("SUVs");
    router.push(getInventoryUrlByBodyType("SUV", appConfig));
  };

  const handleRecentSearchClick = (search: string) => {
    const popularMake = POPULAR_MAKES.find(
      (make) => make.toLowerCase() === search.toLowerCase()
    );
    if (popularMake) {
      rememberRecentSearch(popularMake);
      router.push(getInventoryUrlByMake(popularMake, appConfig));
      return;
    }

    if (search.toLowerCase() === "suv" || search.toLowerCase() === "suvs") {
      rememberRecentSearch("SUVs");
      router.push(getInventoryUrlByBodyType("SUV", appConfig));
      return;
    }

    handleSearch(search);
  };

  const renderPopularSearches = () => (
    <>
      <p className="mb-2 px-1 text-md font-medium text-gray-400">Popular searches</p>
      <div className="flex flex-wrap gap-2">
        {POPULAR_MAKES.map((make) => (
          <button
            key={make}
            type="button"
            onClick={() => handlePopularMakeClick(make)}
            className="cursor-pointer rounded-full bg-gray-100 px-3.5 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-emerald-100 hover:text-emerald-800"
          >
            {make}
          </button>
        ))}
        <button
          type="button"
          onClick={handlePopularBodyTypeClick}
          className="cursor-pointer rounded-full bg-gray-100 px-3.5 py-2 text-xs font-medium text-gray-600 transition-colors hover:bg-emerald-100 hover:text-emerald-800"
        >
          SUVs
        </button>
      </div>
    </>
  );

  return (
    <div className="flex w-full flex-col items-stretch gap-3 lg:flex-row lg:items-center lg:gap-4">
      <div
        className={`relative w-full lg:w-[46%] xl:w-[45%] shrink-0 ${
          showDropdown ? "z-[60]" : "z-20"
        }`}
      >
        <div
          ref={searchPanelRef}
          className={`relative rounded-[28px] ${
            showDropdown
              ? "bg-white shadow-[0_20px_60px_rgba(0,0,0,0.16)]"
              : ""
          }`}
        >
          <form
            role="search"
            onSubmit={(event) => {
              event.preventDefault();
              handleSearch();
            }}
            className={`flex h-[56px] sm:h-[62px] items-center gap-3 bg-white pl-5 pr-1.5 transition-shadow focus-within:shadow-[0_0_0_3px_rgba(0,153,77,0.16)] ${
              showDropdown
                ? "rounded-t-[28px] rounded-b-none border border-gray-200 border-b-0"
                : "rounded-full border border-white shadow-[0_6px_24px_rgba(15,23,42,0.06)]"
            }`}
          >
            <Search aria-hidden="true" size={22} strokeWidth={2.2} className="shrink-0 text-[#111827]" />
            <input
              type="search"
              role="combobox"
              aria-label="Search available vehicles by make, model, or year"
              aria-expanded={showDropdown}
              aria-controls={
                !showDropdown
                  ? undefined
                  : searchQuery.trim()
                  ? "home-vehicle-suggestions"
                  : "home-search-dropdown"
              }
              placeholder="Search by make, model or year"
              value={searchQuery}
              onChange={handleInputChange}
              onFocus={() => setShowDropdown(true)}
              className="min-w-0 flex-1 bg-transparent py-2 text-[15px] text-gray-900 outline-none placeholder:text-gray-500 sm:text-[16px]"
            />
            <button
              type="submit"
              aria-label="Search cars"
              className="flex h-11 w-11 sm:h-[48px] sm:w-[48px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#00994D] text-white transition-colors hover:bg-[#008240]"
            >
              <ArrowRight size={20} strokeWidth={2.2} />
            </button>
          </form>

        {showDropdown && searchQuery.trim() && (
          <div
            id="home-vehicle-suggestions"
            role="listbox"
            aria-label="Available vehicle suggestions"
            className="absolute left-0 right-0 top-full z-[70] max-h-[340px] overflow-y-auto rounded-b-[24px] border border-gray-200 border-t-0 bg-white px-2 pb-4 pt-2 sm:px-3"
          >
            <p className="mb-1 px-3 text-xs font-medium text-gray-400">
              Suggestions
            </p>
            {isLoading && (
              <button
                type="button"
                role="option"
                aria-selected="false"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSearch()}
                className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-gray-900 transition-colors hover:bg-gray-100"
              >
                <Search size={16} aria-hidden="true" className="shrink-0 text-gray-500" />
                <span>Search for &quot;{searchQuery.trim()}&quot;</span>
              </button>
            )}
            {!isLoading && suggestions.length === 0 && (
              <p className="px-3 py-3 text-sm text-gray-500">
                No available vehicles found. Try another make or model.
              </p>
            )}
            {suggestions.map((suggestion) => (
              <button
                key={suggestion.id}
                type="button"
                role="option"
                aria-selected="false"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => handleSuggestionClick(suggestion)}
                className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[#00A651] transition-colors hover:bg-gray-100"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Search size={16} aria-hidden="true" className="shrink-0 text-[#00A651]" />
                  <span className="truncate">{suggestion.label}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {showDropdown && !searchQuery.trim() && (
          <div
            id="home-search-dropdown"
            aria-label="Search suggestions"
            className="absolute left-0 right-0 top-full z-[70] rounded-b-[24px] border border-gray-200 border-t-0 bg-white px-3 pb-4 pt-2 shadow-[0_20px_60px_rgba(0,0,0,0.12)] sm:px-4"
          >
            {recentSearches.length > 0 && (
              <div className="mb-4">
                <div className="mb-1 flex items-center justify-between px-1">
                  <p className="text-md font-medium text-gray-400">Recent searches</p>
                  <button
                    type="button"
                    onClick={() => saveRecentSearches([])}
                    className="cursor-pointer rounded px-2 py-1 text-xs text-gray-500 hover:bg-gray-100"
                  >
                    Clear
                  </button>
                </div>
                <ul>
                  {recentSearches.map((search) => (
                    <li
                      key={search}
                      className="flex items-center justify-between rounded-lg transition-colors hover:bg-gray-100"
                    >
                      <button
                        type="button"
                        onClick={() => handleRecentSearchClick(search)}
                        className="min-w-0 flex-1 cursor-pointer truncate px-2 py-2 text-left text-sm text-[#10213A]"
                      >
                        {search}
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${search} from recent searches`}
                        onClick={() =>
                          saveRecentSearches(
                            recentSearches.filter((item) => item !== search)
                          )
                        }
                        className="mr-1 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-200"
                      >
                        <X size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {renderPopularSearches()}
          </div>
        )}
        </div>
      </div>

      <nav
        aria-label="Quick links"
        className="flex flex-row gap-4 overflow-x-auto lg:overflow-hidden px-1 lg:gap-3 scrollbar-hide"
      >
        {QUICK_LINKS.map(({ label, href, icon: Icon }) => {
          return (
            <Link
              key={label}
              href={href}
              className="flex h-[46px] sm:h-[62px] items-center justify-center px-4 lg:px-7 gap-2.5 rounded-full border border-white bg-white text-[12px] lg:text-[18px] font-bold text-[#111827] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
            >
              <Icon strokeWidth={2} className="shrink-0 text-[#00994D]" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

const HeroSearchPanel = () => (
  <Suspense
    fallback={
      <div className="h-[62px] w-full animate-pulse rounded-full bg-white/80" />
    }
  >
    <HeroSearchPanelContent />
  </Suspense>
);

export default HeroSearchPanel;