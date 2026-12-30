"use client";

import Link from "next/link";

import { useState, useEffect, useLayoutEffect, useRef, useMemo } from "react";
import { Check, ChevronDown, ChevronUp, Search, Settings2, X, Car } from "lucide-react";
import { AIChatSidebar, AIResultsPanel, useAISearch } from "@/components/inventory/AISearch/AISearchPanel";


// Layout
import { Header, Footer } from "@/components/layout";

// Inventory components
import { HitCard, PopularFeatureSearchChips } from "@/components/inventory";
import { isFeatureMatch, getCanonicalFeatureName } from "@/constants/popularFeatures";

// Shared components
import { GetInTouch } from "@/components/common";

import { useSortBy } from "react-instantsearch";

// react-instantsearch
import {
  InstantSearch,
  SearchBox,
  RefinementList,
  Configure,
  useHits,
  useInfiniteHits,
  ClearRefinements,
  SortBy,
  useRange,
  useInstantSearch,
  useCurrentRefinements,
  useRefinementList,
} from "react-instantsearch";

import { getTypesenseClient } from "@/lib/typesense";

import {
  createInventoryRouter,
  createInventoryStateMapping,
  getModelMakeMap,
  setModelMakeMap,
  registerKnownModels,
  modelMakeAssociations,
  registerFacetValues,
  formatFacetLabel,
  getMakeForModel,
  registerRangeBounds,
} from "@/lib/inventoryRouting";
import { useAppConfig } from "@/app/providers";
import { getDynamicLocationHeading } from "@/lib/locationPages";
import { InventoryGridSkeleton, InventoryLoadMoreSkeleton } from "@/components/inventory/HitCardSkeleton";
import { AD_CARDS } from "@/components/inventory/AdCard";
import { useDrawer } from "@/context/DrawerContext";
import { CircleArrowUp } from "lucide-react";
import { dedupeInventoryRecords } from "@/lib/inventoryRecords";

const AD_BLOCK_CYCLE = 6 + 7 + 8;
const AD_SLOT_TO_INDEX: Record<number, number> = { 6: 0, 13: 1, 0: 2 };

const getUniqueHitCount = (
  results?: {
    nbHits?: number;
    hits?: Array<{
      inventory_id?: unknown;
      stock_no?: unknown;
      vin?: unknown;
      objectID?: unknown;
      id?: unknown;
    }>;
  } | null,
  loadedHits?: Array<{
    inventory_id?: unknown;
    stock_no?: unknown;
    vin?: unknown;
    objectID?: unknown;
    id?: unknown;
  }>,
  isLastPage?: boolean
) => {
  const sourceHits = Array.isArray(loadedHits) ? loadedHits : results?.hits;
  if (Array.isArray(sourceHits)) {
    const dedupedHits = dedupeInventoryRecords(sourceHits);
    if (isLastPage) {
      return dedupedHits.length;
    }
    const count = Number(results?.nbHits) || 0;
    return Math.max(
      dedupedHits.length,
      count - (sourceHits.length - dedupedHits.length)
    );
  }
  return Number(results?.nbHits) || 0;
};

type DisplayItem =
  | { kind: "hit"; hit: any }
  | { kind: "ad"; adIndex: number; key: string };

type PlainIndexUiState = Record<string, any>;

function buildDisplayItems(hits: any[]): DisplayItem[] {
  const items: DisplayItem[] = [];
  let realCount = 0;

  hits.forEach((hit) => {
    items.push({ kind: "hit", hit });
    realCount += 1;

    const cyclePosition = realCount % AD_BLOCK_CYCLE;
    const adIndex = AD_SLOT_TO_INDEX[cyclePosition];
    if (adIndex !== undefined) {
      items.push({ kind: "ad", adIndex, key: `ad-${realCount}` });
    }
  });

  return items;
}

const TabSwitchSortReset = ({ isAISearchActive, collectionName }: { isAISearchActive: boolean; collectionName: string }) => {
  const { setIndexUiState } = useInstantSearch();
  const previousModeRef = useRef(isAISearchActive);

  useEffect(() => {
    // When switching FROM AI search (true) TO default search (false)
    if (previousModeRef.current && !isAISearchActive) {
      // Explicitly set the sort to the default "Recently Added" sort which is status_rank:asc,created_at:desc
      // This ensures sold items appear at the bottom by forcing the correct sort order
      const defaultSort = `${collectionName}/sort/status_rank:asc,created_at:desc`;
      setIndexUiState((prevState) => {
        return {
          ...prevState,
          sortBy: defaultSort,
        };
      });
    }
    previousModeRef.current = isAISearchActive;
  }, [isAISearchActive, setIndexUiState, collectionName]);

  return null;
};

/* Shared class name configs for InstantSearch widgets */
const refinementListClassNames = {
  list: "space-y-2 pt-2 pb-4 p-0",

  label:
    "flex items-center gap-3 cursor-pointer text-[16px] text-gray-900 transition-colors",

  checkbox:
    "appearance-none h-[18px] w-[18px] shrink-0 rounded-[4px] border border-gray-800 bg-white cursor-pointer " +
    "checked:border-gray-800 checked:bg-white " +
    "checked:bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20viewBox%3D%220%200%2016%2016%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M3%208.5l3%203L13%204.5%22%20fill%3D%22none%22%20stroke%3D%22%2300AF66%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] " +
    "checked:bg-center checked:bg-no-repeat checked:bg-[length:14px_14px] " +
    "focus:outline-none focus:ring-0",

  labelText: "flex-1",

  count:
    "text-gray-900 font-bold px-[8px] py-[2px] rounded-md text-[11px] ml-auto",
};

/* Shared Sort Options array to match your visual requirement */
const getSortItems = (collectionName: string) => [
  {
    label: "Recently Added",
    value: `${collectionName}/sort/status_rank:asc,created_at:desc`,
  },
  {
    label: "Price (Low to High)",
    value: `${collectionName}/sort/status_rank:asc,selling_price:asc`,
  },
  {
    label: "Price (High to Low)",
    value: `${collectionName}/sort/status_rank:asc,selling_price:desc`,
  },
  {
    label: "Odometer (Low to High)",
    value: `${collectionName}/sort/status_rank:asc,odometer:asc`,
  },
  {
    label: "Odometer (High to Low)",
    value: `${collectionName}/sort/status_rank:asc,odometer:desc`,
  },
  {
    label: "Make (A - Z)",
    value: `${collectionName}/sort/status_rank:asc,make_rank:asc`,
  },
  {
    label: "Make (Z - A)",
    value: `${collectionName}/sort/status_rank:asc,make_rank:desc`,
  },
  {
    label: "Model (A - Z)",
    value: `${collectionName}/sort/status_rank:asc,model_rank:asc`,
  },
  {
    label: "Model (Z - A)",
    value: `${collectionName}/sort/status_rank:asc,model_rank:desc`,
  },
  {
    label: "Year (Low to High)",
    value: `${collectionName}/sort/status_rank:asc,year:desc`,
  },
  {
    label: "Year (High to Low)",
    value: `${collectionName}/sort/status_rank:asc,year:asc`,
  },
  {
    label: "Image Count (Low to High)",
    value: `${collectionName}/sort/status_rank:asc,image_count:asc`,
  },
  {
    label: "Image Count (High to Low)",
    value: `${collectionName}/sort/status_rank:asc,image_count:desc`,
  },
];

const selectClasses = "px-4 py-1 tracking-wide rounded-[12px] border border-gray-300 bg-white text-black text-[14px] font-bold outline-none cursor-pointer h-[42px] transition-colors appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%222.5%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M4%206h16M4%2012h14M4%2018h8%22%2F%3E%3C%2Fsvg%3E')] bg-[length:1.15em_1.15em] bg-[left_1.1rem_center] bg-no-repeat pl-10 pr-6 ";

type FilterGroupProps = {
  title: string;
  children: React.ReactNode;
  isOpen: boolean;
  onToggle: () => void;
};

const FilterGroup = ({ title, children, isOpen, onToggle }: FilterGroupProps) => {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const resetScroll = () => {
      if (contentRef.current) {
        const scrollables = contentRef.current.querySelectorAll<HTMLElement>(
          ".overflow-y-auto, ul, [class*='overflow-y']"
        );
        scrollables.forEach((el) => {
          el.scrollTop = 0;
          if (typeof el.scrollTo === "function") {
            el.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
          }
        });
        contentRef.current.scrollTop = 0;
      }
    };

    resetScroll();

    if (isOpen) {
      requestAnimationFrame(resetScroll);
      const timer = setTimeout(resetScroll, 310);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  return (
    <div className={`border-b border-border py-[7px] mb-0  transition-all duration-300 ${isOpen ? "pb-4" : ""}`}>
      <button onClick={onToggle} className="w-full cursor-pointer">
        <div className={`flex items-center justify-between rounded-[10px] px-[10px] py-[8px] transition-colors duration-200 hover:bg-gray-50 ${isOpen ? "bg-gray-100" : ""}`}>
          <span className="text-[16px] font-medium tracking-[0.5px] text-left normal-case">
            {title}
          </span>
          <ChevronDown
            className={`h-[20px] w-[20px] text-foreground/70 transition-transform duration-300 ease-in-out ${isOpen ? "rotate-180" : ""}`}
          />
        </div>
      </button>
      <div
        ref={contentRef}
        className={`grid transition-all duration-300 ease-in-out ${isOpen
          ? "grid-rows-[1fr] opacity-100 mt-3 px-[10px]"
          : "grid-rows-[0fr] opacity-0 mt-0 px-[10px]"
          }`}
      >
        <div className="overflow-hidden">
          <div className="space-y-2">{children}</div>
        </div>
      </div>
    </div>
  );
};

const useSearchLoadingState = () => {
  const { status } = useInstantSearch();
  const { results } = useHits();

  const lastNbHitsRef = useRef(0);
  if (typeof results?.nbHits === "number" && !results?.__isArtificial) {
    lastNbHitsRef.current = results.nbHits;
  }
  const hasHits = lastNbHitsRef.current > 0;

  const [isHydrated, setIsHydrated] = useState(false);
  useEffect(() => {
    if (!isHydrated && status === "idle" && results && !results.__isArtificial) {
      setIsHydrated(true);
    }
  }, [status, results, isHydrated]);

  return (!isHydrated || status === "stalled") && !hasHits;
};

const MobileControlsBar = ({
  onOpenFilters,
  sortItems,
}: {
  onOpenFilters: () => void;
  sortItems: { label: string; value: string }[];
}) => {
  const isLoading = useSearchLoadingState();

  return (
    <div
      className={`w-full lg:w-auto items-center justify-between sm:justify-end gap-2 mt-1 lg:mt-0 ${isLoading ? "hidden lg:flex" : "flex"
        }`}
    >
      <button
        type="button"
        onClick={onOpenFilters}
        className="flex lg:hidden items-center justify-center gap-2 h-[42px] px-4 rounded-[12px] bg-white text-black text-[14px] font-bold shadow-sm hover:bg-gray-50 transition-colors cursor-pointer shrink-0 border border-border-standard"
      >
        <Settings2 className="h-4 w-4" />
        <span>Filters</span>
      </button>

      <div className="flex items-start">
        <CustomSortBy sortItems={sortItems} />
      </div>
    </div>
  );
};

const SearchResultsWrapper = ({
  children,
  isLocationPage = false,
}: {
  children: React.ReactNode;
  isLocationPage?: boolean;
}) => {
  const { status } = useInstantSearch();
  const { results } = useHits();

  // Cache the last known non-null, REAL hit count so a transient
  // undefined/artificial result between refinements doesn't flicker.
  const lastNbHitsRef = useRef(0);
  if (typeof results?.nbHits === "number" && !results?.__isArtificial) {
    lastNbHitsRef.current = results.nbHits;
  }
  const hasHits = lastNbHitsRef.current > 0;

  // ── NEW: only flip this once we've received a genuine first response
  // (idle status + a non-artificial results object). Using state (not a
  // ref) guarantees React re-renders the moment this becomes true.
  const [isHydrated, setIsHydrated] = useState(false);
  useEffect(() => {
    if (!isHydrated && status === "idle" && results && !results.__isArtificial) {
      setIsHydrated(true);
    }
  }, [status, results, isHydrated]);

  const showSkeleton = (!isHydrated || status === "stalled") && !hasHits;

  if (showSkeleton) {
    return <InventoryGridSkeleton />;
  }

  return <>{children}</>;
};
const BottomSlotWrapper = ({
  children,
  isLocationPage = false,
}: {
  children: React.ReactNode;
  isLocationPage?: boolean;
}) => {
  const { status } = useInstantSearch();
  const { results } = useHits();

  const [isHydrated, setIsHydrated] = useState(false);
  useEffect(() => {
    if (!isHydrated && status === "idle" && results && !results.__isArtificial) {
      setIsHydrated(true);
    }
  }, [status, results, isHydrated]);

  // If this is a location page, only show bottomSlot once initial inventory has finished loading
  if (isLocationPage && !isHydrated) {
    return null;
  }

  return (
    <div className="w-full bg-light-gray">
      {children}
    </div>
  );
};


const CustomHitsCount = () => {
  const { hits, results, isLastPage } = useInfiniteHits();
  return (
    <span className="text-[13px] font-normal text-white leading-none uppercase p-0 tracking-tight">
      {getUniqueHitCount(results, hits, isLastPage)} Matching Vehicles Found
    </span>
  );
};

const ScrollToTopOnSearch = () => {
  const { indexUiState } = useInstantSearch();
  const firstLoad = useRef(true);
  const prevSignatureRef = useRef<string>("");

  useEffect(() => {
    // Ignore pagination-only updates (infinite scroll). Safari is especially
    // sensitive to scrollTo(0) while the user is mid-feed.
    const { page: _page, ...searchCriteria } = (indexUiState || {}) as PlainIndexUiState;
    const signature = JSON.stringify(searchCriteria);

    if (firstLoad.current) {
      firstLoad.current = false;
      prevSignatureRef.current = signature;
      return;
    }

    if (signature === prevSignatureRef.current) return;
    prevSignatureRef.current = signature;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [indexUiState]);

  return null;
};

const LocationInventoryFallbackDetector = ({
  isLocationPage,
  hasVehiclesInLocation,
  onFallback,
}: {
  isLocationPage?: boolean;
  hasVehiclesInLocation: boolean;
  onFallback: () => void;
}) => {
  const { results, status, indexUiState } = useInstantSearch();
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (!isLocationPage || !hasVehiclesInLocation || hasTriggeredRef.current) return;
    if (status !== "idle" || !results || results.__isArtificial) return;

    // Check if user has applied any refinements
    const uiState = indexUiState || {};
    const hasUserRefinements = Boolean(
      uiState.query ||
      (uiState.refinementList && Object.values(uiState.refinementList).some((arr: any) => Array.isArray(arr) && arr.length > 0)) ||
      (uiState.range && Object.keys(uiState.range).some((key) => (uiState.range as Record<string, any>)[key] !== undefined))
    );

    // If initial location query returns 0 hits with no user refinements, location has no vehicles:
    // fallback to default inventory
    if (results.nbHits === 0 && !hasUserRefinements) {
      hasTriggeredRef.current = true;
      onFallback();
    }
  }, [isLocationPage, hasVehiclesInLocation, results, status, indexUiState, onFallback]);

  return null;
};

interface NoResultsHandlerProps {
  children: React.ReactNode;
}

const NoResultsHandler = ({
  children,
}: NoResultsHandlerProps) => {
  const { results } = useInstantSearch();

  if (!results?.__isArtificial && results?.nbHits === 0) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 py-32 text-center w-full min-h-[350px]">
        <p className="mt-3 max-w-md text-gray-500 font-medium">
          Currently, there are no vehicles that match your criteria.
        </p>
      </div>
    );
  }

  return <>{children}</>;
};

const LOAD_MORE_SHIMMER_MIN_MS = 450;

const CustomInfiniteHits = ({ hitComponent: HitComponent }: any) => {
  const { status } = useInstantSearch();
  const { hits: rawHits, isLastPage, showMore } = useInfiniteHits();
  
  // Sort hits client-side to ensure sold vehicles appear at the end
  const sortHitsBySoldStatus = (hitsToSort: any[]) => {
    return [...hitsToSort].sort((a, b) => {
      const aIsSold = Boolean(a.status) && String(a.status).toLowerCase() !== "instock";
      const bIsSold = Boolean(b.status) && String(b.status).toLowerCase() !== "instock";
      
      // If statuses are different, active vehicles come first
      if (aIsSold !== bIsSold) {
        return aIsSold ? 1 : -1;
      }
      
      // Preserve the search engine's order within each status group so the
      // selected sort (for example, price low to high) remains effective.
      return 0;
    });
  };
  
  const hits = sortHitsBySoldStatus(dedupeInventoryRecords(rawHits));
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const loadingMoreRef = useRef(false);
  const preservedScrollYRef = useRef<number | null>(null);
  const cachedHitsRef = useRef(hits);
  const hitsLengthBeforeLoadRef = useRef(hits.length);
  const loadStartedAtRef = useRef(0);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // idle → loading (shimmer) → revealing (soft fade-in cards)
  const [loadPhase, setLoadPhase] = useState<"idle" | "loading" | "revealing">("idle");
  const [revealFromIndex, setRevealFromIndex] = useState<number | null>(null);

  if (hits.length > 0) {
    cachedHitsRef.current = hits;
  }
  const stableHits =
    hits.length > 0
      ? hits
      : loadPhase !== "idle"
        ? cachedHitsRef.current
        : hits;

  const settled = status === "idle";
  const showSkeleton = status === "stalled" && stableHits.length === 0;
  const hasAppendedPage = hits.length > hitsLengthBeforeLoadRef.current;
  // Keep shimmer mounted until min duration so Safari can paint the animation.
  const showLoadMoreShimmer = loadPhase === "loading";
  const isLoadMoreBusy = loadPhase !== "idle";

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (loadPhase !== "loading") return;
    if (!hasAppendedPage && !settled) return;

    const elapsed = Date.now() - loadStartedAtRef.current;
    const wait = Math.max(0, LOAD_MORE_SHIMMER_MIN_MS - elapsed);

    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    revealTimerRef.current = setTimeout(() => {
      // Soft handoff: swap shimmer → cards, then let opacity ease in.
      setLoadPhase("revealing");
      loadingMoreRef.current = false;
      hitsLengthBeforeLoadRef.current = hits.length;

      revealTimerRef.current = setTimeout(() => {
        setLoadPhase("idle");
        setRevealFromIndex(null);
        preservedScrollYRef.current = null;
      }, 480);
    }, wait);
  }, [loadPhase, hasAppendedPage, settled, hits.length]);

  // One-shot Safari guard: only fix a clear jump UP, never fight normal scroll.
  useLayoutEffect(() => {
    if (loadPhase !== "loading" && loadPhase !== "revealing") return;
    const y = preservedScrollYRef.current;
    if (y == null) return;
    if (window.scrollY < y - 80) {
      window.scrollTo(0, y);
    }
  }, [loadPhase, hasAppendedPage]);

  const handleShowMore = () => {
    if (loadingMoreRef.current || isLastPage || !settled || isLoadMoreBusy) return;
    loadingMoreRef.current = true;
    hitsLengthBeforeLoadRef.current = hits.length;
    loadStartedAtRef.current = Date.now();
    setRevealFromIndex(hits.length);
    preservedScrollYRef.current = window.scrollY;
    setLoadPhase("loading");
    showMore();
  };

  useEffect(() => {
    if (isLastPage || isLoadMoreBusy || !settled) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) handleShowMore();
      },
      { root: null, rootMargin: "350px" }
    );
    const current = loadMoreRef.current;
    if (current) observer.observe(current);
    return () => {
      if (current) observer.unobserve(current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLastPage, settled, stableHits.length, isLoadMoreBusy]);

  if (showSkeleton) {
    return <InventoryGridSkeleton />;
  }

  // Freeze previous page under shimmer; reveal full list only after data arrives.
  const visibleHits = showLoadMoreShimmer
    ? stableHits.slice(0, hitsLengthBeforeLoadRef.current || stableHits.length)
    : stableHits;
  const displayItems = buildDisplayItems(visibleHits);
  let hitOrdinal = -1;

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 lg:gap-0 lg:gap-y-[1px]">
        {displayItems.map((item) => {
          if (item.kind === "hit") {
            hitOrdinal += 1;
            const isNew = revealFromIndex != null && hitOrdinal >= revealFromIndex;
            return (
              <div
                key={item.hit.objectID}
                className={[
                  "flex flex-col h-full px-0 lg:px-[9px] py-[9px]",
                  isNew && loadPhase === "revealing" ? "animate-inventory-card-in" : "",
                ].join(" ")}
              >
                <HitComponent hit={item.hit} />
              </div>
            );
          }

          const AdComponent = AD_CARDS[item.adIndex];
          return (
            <div
              key={item.key}
              className="flex flex-col h-full px-0 lg:px-[9px] py-[9px]"
            >
              <AdComponent />
            </div>
          );
        })}

        {showLoadMoreShimmer && <InventoryLoadMoreSkeleton />}
      </div>

      {!isLastPage && !isLoadMoreBusy && (
        <div ref={loadMoreRef} aria-hidden style={{ height: 1 }} />
      )}
    </div>
  );
};



const LocationDynamicHeading = ({ locationCity }: { locationCity?: string }) => {
  const { indexUiState } = useInstantSearch();
  const refinementList = (indexUiState?.refinementList || {}) as Record<string, string[] | undefined>;
  const headingText = getDynamicLocationHeading(refinementList, locationCity);

  return (
    <h1 className="text-md text-gray-700 font-medium tracking-tight">
      {headingText}
    </h1>
  );
};

const LocationResultsCount = () => {
  const { hits, results, isLastPage } = useInfiniteHits();
  const { status } = useInstantSearch();
  if (!results || results.__isArtificial || status === "loading") {
    return <span className="text-gray-400">· &nbsp; results</span>;
  }
  const count = getUniqueHitCount(results, hits, isLastPage);
  return <span>· {count.toLocaleString()} results</span>;
};

const ClearFiltersButton = ({ mobile = false }: { mobile?: boolean }) => {
  const { items } = useCurrentRefinements();
  if (items.length === 0) return null;

  return (
    <ClearRefinements
      classNames={{
        button: mobile
          ? "w-full py-2 text-[12px] border border-gray-300 rounded-xl cursor-pointer font-bold text-black disabled:cursor-not-allowed text-center block bg-gray-50"
          : "text-[12px] mb-[15px] cursor-pointer font-bold text-black disabled:cursor-not-allowed",
      }}
      translations={{ resetButtonText: mobile ? "Clear Active Filters" : "Clear Filters" }}
    />
  );
};

const GroupedCurrentRefinements = () => {
  const { items, refine } = useCurrentRefinements();
  const { setIndexUiState } = useInstantSearch();

  // Exclude popular_features so selecting a key feature only highlights the chip above without creating a separate filter field below
  const visibleItems = items.filter((item) => item.attribute !== "popular_features");

  if (visibleItems.length === 0) return null;

  // Keep refinement chips in a predictable order.
  // This is especially important when a user selects a MODEL first:
  // the automatically selected MAKE should still appear before MODEL.
  const refinementPriority: Record<string, number> = {
    make: 0,
    model: 1,
  };

  const orderedItems = [...visibleItems].sort((a, b) => {
    const priorityA = refinementPriority[a.attribute] ?? 2;
    const priorityB = refinementPriority[b.attribute] ?? 2;

    return priorityA - priorityB;
  });

  const handleRemoveRefinement = (
    category: (typeof items)[number],
    refinement: (typeof category.refinements)[number]
  ) => {
    if (category.attribute === "make") {
      const makeToRemove = String(refinement.value);
      setIndexUiState((prevIndexUiState) => {
        const currentRefinementList = prevIndexUiState.refinementList || {};
        const currentMakes = (currentRefinementList.make || []).map(String);
        const currentModels = (currentRefinementList.model || []).map(String);

        const nextMakes = currentMakes.filter(
          (m) => m !== makeToRemove && m.toLowerCase() !== makeToRemove.toLowerCase()
        );

        const nextModels = currentModels.filter((modelVal) => {
          const modelMake = getMakeForModel(modelVal);
          if (modelMake && modelMake.toLowerCase() === makeToRemove.toLowerCase()) return false;
          if (nextMakes.length === 0) return false;
          if (modelMake && !nextMakes.some((m) => m.toLowerCase() === modelMake.toLowerCase())) return false;
          return true;
        });

        const nextRefinementList: Record<string, string[]> = {
          ...currentRefinementList,
        };
        if (nextMakes.length > 0) {
          nextRefinementList.make = nextMakes;
        } else {
          delete nextRefinementList.make;
        }
        if (nextModels.length > 0) {
          nextRefinementList.model = nextModels;
        } else {
          delete nextRefinementList.model;
        }

        return {
          ...prevIndexUiState,
          page: 1,
          refinementList: nextRefinementList,
        };
      });
      return;
    }

    if (category.attribute === "model") {
      const targetNorm = formatFacetLabel(refinement.label).toLowerCase().replace(/[^a-z0-9]/g, "");
      setIndexUiState((prevIndexUiState) => {
        const currentRefinementList = prevIndexUiState.refinementList || {};
        const currentModels = (currentRefinementList.model || []).map(String);
        const nextModels = currentModels.filter((m) => {
          const mNorm = formatFacetLabel(m).toLowerCase().replace(/[^a-z0-9]/g, "");
          return mNorm !== targetNorm && m !== String(refinement.value);
        });

        const nextRefinementList: Record<string, string[]> = {
          ...currentRefinementList,
        };
        if (nextModels.length > 0) {
          nextRefinementList.model = nextModels;
        } else {
          delete nextRefinementList.model;
        }

        return {
          ...prevIndexUiState,
          page: 1,
          refinementList: nextRefinementList,
        };
      });
      return;
    }

    if (category.attribute === "popular_features") {
      setIndexUiState((prevIndexUiState) => {
        const currentRefinementList = prevIndexUiState.refinementList || {};
        const currentFeatures = (currentRefinementList.popular_features || []).map(String);
        const nextFeatures = currentFeatures.filter(
          (f) =>
            !isFeatureMatch(f, refinement.label) &&
            !isFeatureMatch(f, String(refinement.value))
        );

        const nextRefinementList: Record<string, string[]> = {
          ...currentRefinementList,
        };
        if (nextFeatures.length > 0) {
          nextRefinementList.popular_features = nextFeatures;
        } else {
          delete nextRefinementList.popular_features;
        }

        return {
          ...prevIndexUiState,
          page: 1,
          refinementList: nextRefinementList,
        };
      });
      return;
    }

    const targetNorm = (category.attribute === "year" ? refinement.label : formatFacetLabel(refinement.label))
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    setIndexUiState((prevIndexUiState) => {
      const currentRefinementList = prevIndexUiState.refinementList || {};
      const currentValues = (currentRefinementList[category.attribute] || []).map(String);
      const nextValues = currentValues.filter((v) => {
        const vNorm = (category.attribute === "year" ? v : formatFacetLabel(v))
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        return (
          vNorm !== targetNorm &&
          v !== String(refinement.value) &&
          v.toLowerCase() !== refinement.label.toLowerCase()
        );
      });

      const nextRefinementList: Record<string, string[]> = {
        ...currentRefinementList,
      };
      if (nextValues.length > 0) {
        nextRefinementList[category.attribute] = nextValues;
      } else {
        delete nextRefinementList[category.attribute];
      }

      return {
        ...prevIndexUiState,
        page: 1,
        refinementList: nextRefinementList,
      };
    });
  };

  return (
    <div className="w-full flex flex-wrap gap-y-2 gap-x-2 pt-1 pb-1">
      {orderedItems.map((category) => {
        const seenNorms = new Set<string>();
        const uniqueRefinements = category.refinements.filter((refinement) => {
          const norm = formatFacetLabel(refinement.label).toLowerCase().replace(/[^a-z0-9]/g, "");
          if (seenNorms.has(norm)) return false;
          seenNorms.add(norm);
          return true;
        });

        return (
          <div key={category.attribute} className="flex flex-wrap items-center gap-[0.5px] bg-transparent">
            {uniqueRefinements.map((refinement) => (
              <div
                key={refinement.label}
                className="flex items-center bg-white rounded-lg px-[12px] py-[6px] border border-gray-200 text-[14px] text-gray-600 font-light shadow-sm"
              >
                <span className="cursor-pointer tracking-wider font-light">
                  {category.attribute === "popular_features"
                    ? (getCanonicalFeatureName(refinement.label) || refinement.label)
                    : formatFacetLabel(refinement.label)}
                </span>
                <button
                  onClick={() => handleRemoveRefinement(category, refinement)}
                  className="ml-2 hover:text-gray-950 focus:outline-none flex items-center justify-center cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

// A RefinementList that keeps all previously-seen options visible even when
// other filters (e.g. price range) narrow the hit set and Typesense stops
// returning some facet values. Options that drop to 0 are shown greyed out
// so the user can still interact with them.
type RefinementItem = {
  label: string;
  value: string;
  count: number;
  isRefined: boolean;
};

type StableItem = {
  label: string;
  value: string;
  count: number;
  isRefined: boolean;
  allValues: string[];
};

const StableRefinementList = ({
  attribute,
  sortBy,
  limit = 200,
}: {
  attribute: string;
  sortBy?: readonly string[];
  limit?: number;
}) => {
  const { items } = useRefinementList({
    attribute,
    limit,
    sortBy: sortBy as any,
  });
  const { items: currentRefinements } = useCurrentRefinements();
  const { setIndexUiState } = useInstantSearch();

  // Cache every item we've ever seen so they don't vanish when a price
  // filter narrows the result set.
  const seenItemsRef = useRef<Map<string, RefinementItem>>(new Map());

  // Merge latest items into the cache.
  items.forEach((item) => {
    const key = String(item.value);
    const existing = seenItemsRef.current.get(key);
    seenItemsRef.current.set(key, {
      label: item.label,
      value: key,
      count: item.count > 0 ? item.count : (existing?.count ?? 0),
      isRefined: item.isRefined,
    });
  });

  const refinedValues = useMemo(() => {
    const attrCategory = currentRefinements.find(
      (category) => category.attribute === attribute
    );
    return new Set(
      attrCategory?.refinements.map((refinement) => String(refinement.value)) ?? []
    );
  }, [currentRefinements, attribute]);

  const liveValues = new Map(items.map((i) => [String(i.value), i]));

  // Deduplicate by normalised label so variants like "Black"/"BLACK" or
  // "Pickup Truck"/"Pickup-Truck" collapse into one row.
  const normalizedMap = new Map<string, StableItem>();
  Array.from(seenItemsRef.current.values()).forEach((cached) => {
    const live = liveValues.get(cached.value);
    const resolved = live
      ? {
        label: live.label,
        value: String(live.value),
        count: live.count > 0 ? live.count : cached.count,
        isRefined: live.isRefined,
      }
      : { ...cached, isRefined: false };

    const formattedLabel = attribute === "year" ? resolved.label : formatFacetLabel(resolved.label);
    const normKey = formattedLabel.trim().toLowerCase().replace(/[^a-z0-9]/g, "");

    const isCurrentlyRefined =
      Array.from(refinedValues).some((ref) => {
        const refNorm = (attribute === "year" ? ref : formatFacetLabel(ref))
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "");
        return (
          refNorm === normKey ||
          ref === resolved.value ||
          ref.toLowerCase() === resolved.label.toLowerCase()
        );
      }) || resolved.isRefined;

    const existing = normalizedMap.get(normKey);
    if (!existing) {
      normalizedMap.set(normKey, {
        label: formattedLabel,
        value: resolved.value,
        count: resolved.count,
        isRefined: isCurrentlyRefined,
        allValues: [resolved.value],
      });
    } else {
      normalizedMap.set(normKey, {
        label: existing.label,
        value: resolved.count >= existing.count ? resolved.value : existing.value,
        count: existing.count + resolved.count,
        isRefined: existing.isRefined || isCurrentlyRefined,
        allValues: Array.from(new Set([...existing.allValues, resolved.value])),
      });
    }
  });

  const visibleItems = Array.from(normalizedMap.values()).sort((a, b) => {
    if (sortBy?.includes("name:desc")) return b.label.localeCompare(a.label);
    return a.label.localeCompare(b.label);
  });

  const handleToggle = (item: StableItem) => {
    const isCurrentlyRefined = item.isRefined;
    const targetNorm = (attribute === "year" ? item.label : formatFacetLabel(item.label))
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const toRemove = new Set([item.value, item.label, ...item.allValues]);

    setIndexUiState((prevIndexUiState) => {
      const currentRefinementList = prevIndexUiState.refinementList || {};
      const currentValues = (currentRefinementList[attribute] || []).map(String);

      let nextValues: string[];
      if (isCurrentlyRefined) {
        nextValues = currentValues.filter((v) => {
          const vNorm = (attribute === "year" ? v : formatFacetLabel(v))
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
          return (
            vNorm !== targetNorm &&
            !toRemove.has(v) &&
            v.toLowerCase() !== item.label.toLowerCase()
          );
        });
      } else {
        const filtered = currentValues.filter((v) => {
          const vNorm = (attribute === "year" ? v : formatFacetLabel(v))
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
          return vNorm !== targetNorm;
        });
        const preferredVal = attribute === "year" ? item.label : formatFacetLabel(item.label);
        nextValues = [...filtered, preferredVal];
      }

      const nextRefinementList: Record<string, string[]> = {
        ...currentRefinementList,
      };
      if (nextValues.length > 0) {
        nextRefinementList[attribute] = nextValues;
      } else {
        delete nextRefinementList[attribute];
      }

      return {
        ...prevIndexUiState,
        page: 1,
        refinementList: nextRefinementList,
      };
    });
  };

  return (
    <ul className={refinementListClassNames.list}>
      {visibleItems.map((item) => (
        <li key={item.label}>
          <label className={refinementListClassNames.label}>
            <input
              type="checkbox"
              checked={item.isRefined}
              onChange={() => handleToggle(item)}
              className={refinementListClassNames.checkbox}
            />
            <span className={refinementListClassNames.labelText}>
              {item.label}
            </span>
            <span className={refinementListClassNames.count}>{item.count}</span>
          </label>
        </li>
      ))}
    </ul>
  );
};

const MakeRefinementList = () => {
  const { items: currentRefinements } = useCurrentRefinements();
  const { setIndexUiState } = useInstantSearch();

  const {
    items: makeItems,
  } = useRefinementList({
    attribute: "make",
    limit: 500,
    sortBy: ["name:asc"],
  });

  const [allMakes, setAllMakes] = useState<typeof makeItems>([]);
  const config = useAppConfig();
  const [globalMakesFetched, setGlobalMakesFetched] = useState(false);

  useEffect(() => {
    if (globalMakesFetched) return;
    const fetchGlobalMakes = async () => {
      try {
        const client = getTypesenseClient(config).searchClient;
        const res = await client.search([{
          indexName: config.site.collection,
          params: {
            facets: ["make"],
            hitsPerPage: 0,
            maxValuesPerFacet: 250,
          }
        }]);
        
        const facetsObj = (res as any).results?.[0]?.facets?.make || {};
        const initialMakes = Object.entries(facetsObj).map(([value, count]) => ({
          value,
          label: value,
          count: count as number,
          isRefined: false,
        }));
        
        registerFacetValues("make", initialMakes.map((m) => String(m.value)));

        setAllMakes((previous) => {
          const merged = new Map<string, typeof makeItems[number]>();
          initialMakes.forEach((item) => merged.set(String(item.value), item as any));
          previous.forEach((item) => merged.set(String(item.value), item));
          return Array.from(merged.values());
        });
      } catch (err) {
        console.error("Failed to fetch global makes", err);
      } finally {
        setGlobalMakesFetched(true);
      }
    };
    fetchGlobalMakes();
  }, [config, globalMakesFetched]);

  useEffect(() => {
    if (!makeItems.length) return;

    setAllMakes((previous) => {
      const merged = new Map<string, typeof makeItems[number]>();

      previous.forEach((item) => merged.set(String(item.value), item));
      makeItems.forEach((item) => merged.set(String(item.value), item));

      const next = Array.from(merged.values()).sort((a, b) =>
        String(a.label).localeCompare(String(b.label))
      );

      // Avoid a state update when InstantSearch gives us an equivalent array
      // reference on another render.
      if (
        previous.length === next.length &&
        previous.every((item, index) => {
          const nextItem = next[index];
          return (
            String(item.value) === String(nextItem.value) &&
            String(item.label) === String(nextItem.label) &&
            item.count === nextItem.count
          );
        })
      ) {
        return previous;
      }

      return next;
    });
  }, [makeItems]);

  const refinedMakeValues = useMemo(() => {
    const makeCategory = currentRefinements.find(
      (category) => category.attribute === "make"
    );

    return new Set(
      makeCategory?.refinements.map((refinement) => String(refinement.value)) ?? []
    );
  }, [currentRefinements]);

  const visibleMakeItems = useMemo(() => {
    const merged = new Map<string, typeof makeItems[number]>();

    allMakes.forEach((item) => merged.set(String(item.value), item));
    makeItems.forEach((item) => merged.set(String(item.value), item));

    return Array.from(merged.values())
      .map((item) => ({
        ...item,
        isRefined: refinedMakeValues.has(String(item.value)),
      }))
      .sort((a, b) => String(a.label).localeCompare(String(b.label)));
  }, [allMakes, makeItems, refinedMakeValues]);

  const handleToggle = (item: typeof makeItems[number]) => {
    const make = item.value as string;
    const isCurrentlyRefined = refinedMakeValues.has(make);

    if (isCurrentlyRefined) {
      setIndexUiState((prevIndexUiState) => {
        const currentRefinementList = prevIndexUiState.refinementList || {};
        const currentMakes = (currentRefinementList.make || []).map(String);
        const currentModels = (currentRefinementList.model || []).map(String);

        const nextMakes = currentMakes.filter(
          (m) => m !== make && m.toLowerCase() !== make.toLowerCase()
        );

        const nextModels = currentModels.filter((modelVal) => {
          const modelMake = getMakeForModel(modelVal);
          if (modelMake && modelMake.toLowerCase() === make.toLowerCase()) return false;
          if (nextMakes.length === 0) return false;
          if (modelMake && !nextMakes.some((m) => m.toLowerCase() === modelMake.toLowerCase())) return false;
          return true;
        });

        const nextRefinementList: Record<string, string[]> = {
          ...currentRefinementList,
        };
        if (nextMakes.length > 0) {
          nextRefinementList.make = nextMakes;
        } else {
          delete nextRefinementList.make;
        }
        if (nextModels.length > 0) {
          nextRefinementList.model = nextModels;
        } else {
          delete nextRefinementList.model;
        }

        return {
          ...prevIndexUiState,
          page: 1,
          refinementList: nextRefinementList,
        };
      });
      return;
    }

    // Add this make without clearing any previously selected makes.
    setIndexUiState((prevIndexUiState) => {
      const currentRefinementList = prevIndexUiState.refinementList || {};
      const currentMakes = (currentRefinementList.make || []).map(String);
      const nextMakes = currentMakes.some((m) => m.toLowerCase() === make.toLowerCase())
        ? currentMakes
        : [...currentMakes, make];

      return {
        ...prevIndexUiState,
        page: 1,
        refinementList: {
          ...currentRefinementList,
          make: nextMakes,
        },
      };
    });
  };

  return (
    <ul
      className={[
        refinementListClassNames.list,
        "max-h-[300px]",
        "overflow-y-auto",
        "pr-2",
        "[&::-webkit-scrollbar]:w-[5px]",
        "[&::-webkit-scrollbar-track]:bg-transparent",
        "[&::-webkit-scrollbar-thumb]:bg-gray-300",
        "[&::-webkit-scrollbar-thumb]:rounded-full",
        "lg:[scrollbar-width:thin]",
      ].join(" ")}
    >
      {visibleMakeItems.map((item) => (
        <li key={item.value}>
          <label className={refinementListClassNames.label}>
            <input
              type="checkbox"
              checked={item.isRefined}
              onChange={() => handleToggle(item)}
              className={refinementListClassNames.checkbox}
            />

            <span className={refinementListClassNames.labelText}>
              {formatFacetLabel(item.label)}
            </span>

            <span className={refinementListClassNames.count}>
              {item.count}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
};

const ModelRefinementList = () => {
  const { items: currentRefinements } = useCurrentRefinements();
  const { setIndexUiState } = useInstantSearch();

  const {
    items: modelItems,
    refine: refineModel,
  } = useRefinementList({
    attribute: "model",
    limit: 200,
    sortBy: ["name:asc"],
  });

  const {
    refine: refineMake,
  } = useRefinementList({
    attribute: "make",
    limit: 200,
    sortBy: ["name:asc"],
  });

  const { hits } = useHits();

  const selectedMakeValues = useMemo(() => {
    const makeCategory = currentRefinements.find(
      (category) => category.attribute === "make"
    );

    return new Set(
      makeCategory?.refinements.map((refinement) => String(refinement.value)) ?? []
    );
  }, [currentRefinements]);

  const selectedModelValues = useMemo(() => {
    const modelCategory = currentRefinements.find(
      (category) => category.attribute === "model"
    );

    return new Set(
      modelCategory?.refinements.map((refinement) => String(refinement.value)) ?? []
    );
  }, [currentRefinements]);

  const [globalModelMakeMap, setGlobalModelMakeMap] = useState<Map<string, string>>(new Map());
  const config = useAppConfig();

  useEffect(() => {
    let active = true;
    const fetchGlobalMap = async () => {
      try {
        const url = `${config.site.typesense_protocol}://${config.site.typesense_host}:${config.site.typesense_port || 443}/collections/${config.site.collection}/documents/search?q=*&group_by=model&group_limit=1&per_page=250`;
        const res = await fetch(url, {
          headers: { "X-TYPESENSE-API-KEY": config.site.inventory_search_only_key }
        });
        const data = await res.json();
        if (!active) return;
        const newMap = new Map<string, string>();
        data.grouped_hits?.forEach((group: any) => {
          const hit = group.hits?.[0]?.document;
          if (hit?.model && hit?.make) {
            newMap.set(String(hit.model), String(hit.make));
          }
        });
        setGlobalModelMakeMap(newMap);
        setModelMakeMap(newMap.entries());
        registerKnownModels(newMap.keys());
        registerFacetValues("model", newMap.keys());
        registerFacetValues("make", newMap.values());
      } catch (err) {
        console.error("Failed to fetch global model map", err);
      }
    };
    fetchGlobalMap();
    return () => { active = false; };
  }, [config]);

  const combinedModelMakeMap = useMemo(() => {
    const merged = new Map(globalModelMakeMap);
    // Overlay local dynamic hits and URL map just in case
    getModelMakeMap().forEach((make, model) => merged.set(model, make));
    hits.forEach((hit: any) => {
      if (hit?.model && hit?.make) {
        merged.set(String(hit.model), String(hit.make));
      }
    });
    return merged;
  }, [globalModelMakeMap, hits]);

  const visibleModelItems = useMemo(() => {
    if (selectedMakeValues.size === 0) {
      return modelItems;
    }

    return modelItems.filter((item) => {
      const model = String(item.value);
      const make = combinedModelMakeMap.get(model);

      return (
        selectedModelValues.has(model) ||
        (make ? selectedMakeValues.has(make) : false)
      );
    });
  }, [modelItems, selectedMakeValues, selectedModelValues, combinedModelMakeMap]);

  type DedupedModelItem = {
    label: string;
    value: string;
    count: number;
    isRefined: boolean;
    allValues: string[];
  };

  const normalizedModelItems = useMemo<DedupedModelItem[]>(() => {
    const map = new Map<string, DedupedModelItem>();

    visibleModelItems.forEach((item) => {
      // Normalise key: lowercase alphanumeric only (e.g. "3 Series" and "3-Series" both become "3series")
      const normKey = item.label.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
      const existing = map.get(normKey);
      const isItemRefined = item.isRefined || selectedModelValues.has(String(item.value));

      if (!existing) {
        map.set(normKey, {
          label: item.label,
          value: String(item.value),
          count: item.count,
          isRefined: isItemRefined,
          allValues: [String(item.value)],
        });
      } else {
        // Prefer hyphenated or higher count variant as canonical
        const preferExisting = existing.count >= item.count;
        const preferredLabel = preferExisting ? existing.label : item.label;
        const preferredValue = preferExisting ? existing.value : String(item.value);

        map.set(normKey, {
          label: preferredLabel,
          value: preferredValue,
          count: existing.count + item.count,
          isRefined: existing.isRefined || isItemRefined,
          allValues: Array.from(new Set([...existing.allValues, String(item.value)])),
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [visibleModelItems, selectedModelValues]);

  const handleToggle = (item: DedupedModelItem) => {
    const model = item.value;
    const make = combinedModelMakeMap.get(model) || getMakeForModel(model);

    if (!item.isRefined) {
      // Selecting a model automatically selects its make.
      // Existing makes stay selected.
      setIndexUiState((prevIndexUiState) => {
        const currentRefinementList = prevIndexUiState.refinementList || {};
        const currentMakes = (currentRefinementList.make || []).map(String);
        const currentModels = (currentRefinementList.model || []).map(String);

        const nextMakes =
          make && !currentMakes.some((m) => m.toLowerCase() === make.toLowerCase())
            ? [...currentMakes, make]
            : currentMakes;
        const nextModels = currentModels.includes(model) ? currentModels : [...currentModels, model];

        return {
          ...prevIndexUiState,
          page: 1,
          refinementList: {
            ...currentRefinementList,
            make: nextMakes,
            model: nextModels,
          },
        };
      });
      return;
    }

    // Deselecting a model: unrefine any variant that was refined
    setIndexUiState((prevIndexUiState) => {
      const currentRefinementList = prevIndexUiState.refinementList || {};
      const currentModels = (currentRefinementList.model || []).map(String);
      const toRemove = new Set([model, ...item.allValues]);
      const nextModels = currentModels.filter((m) => !toRemove.has(m));

      const nextRefinementList: Record<string, string[]> = {
        ...currentRefinementList,
      };
      if (nextModels.length > 0) {
        nextRefinementList.model = nextModels;
      } else {
        delete nextRefinementList.model;
      }

      return {
        ...prevIndexUiState,
        page: 1,
        refinementList: nextRefinementList,
      };
    });
  };

  return (
    <ul
      className={[
        refinementListClassNames.list,
        "max-h-[300px]",
        "overflow-y-auto",
        "pr-2",
        "[&::-webkit-scrollbar]:w-[5px]",
        "[&::-webkit-scrollbar-track]:bg-transparent",
        "[&::-webkit-scrollbar-thumb]:bg-gray-300",
        "[&::-webkit-scrollbar-thumb]:rounded-full",
        "lg:[scrollbar-width:thin]",
      ].join(" ")}
    >
      {normalizedModelItems.map((item) => (
        <li key={item.value}>
          <label className={refinementListClassNames.label}>
            <input
              type="checkbox"
              checked={item.isRefined}
              onChange={() => handleToggle(item)}
              className={refinementListClassNames.checkbox}
            />

            <span className={refinementListClassNames.labelText}>
              {formatFacetLabel(item.label)}
            </span>

            <span className={refinementListClassNames.count}>
              {item.count}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
};

const CustomSortBy = ({ sortItems }: { sortItems: { label: string, value: string }[] }) => {
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { currentRefinement, refine } = useSortBy({
    items: sortItems,
  });
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  useEffect(() => {
    const handleScroll = () => {
      setOpen(false);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);


  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={selectClasses}
      >
        Sort
      </button>

      {open && (
        <div className="absolute top-full max-h-[450px] overflow-y-auto overscroll-contain right-0 mt-2 w-60 rounded-lg bg-white border border-slate-200 shadow-lg z-50">
          {sortItems?.map((item) => (
            <button
              key={item.value}
              onClick={() => {
                refine(item.value);
                setOpen(false);
              }}
              className={`flex w-full items-start cursor-pointer text-black/70 justify-between px-2 py-3 hover:bg-gray-100 border-b border-slate-200 ${currentRefinement === item.value
                ? "font-semibold"
                : ""
                }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};


const PriceRangeFilter = () => {
  const { start, range, refine } = useRange({ attribute: "price" });
  const { hits } = useHits();

  // Cache price calculations so they don't block the UI threads
  const currentPrices = useMemo(() => {
    return hits
      .map((hit: any) => Number(hit.price))
      .filter((price) => !isNaN(price) && price > 0)
      .sort((a, b) => a - b);
  }, [hits]);

  const dynamicMin = range.min ?? 0;
  const dynamicMax = range.max ?? 100000;

  const [minInput, setMinInput] = useState("");
  const [maxInput, setMaxInput] = useState("");
  const [selectedMin, setSelectedMin] = useState(dynamicMin);
  const [selectedMax, setSelectedMax] = useState(dynamicMax);

  // ── Track if the user is actively dragging a slider track ──
  const isDragging = useRef(false);
  // ── Track the previous committed start values to detect real changes ──
  const prevStartRef = useRef<readonly [number | undefined, number | undefined]>([undefined, undefined]);

  // Sync server-side committed range (start) to local state.
  // We deliberately do NOT include dynamicMin/dynamicMax in the deps so that
  // adding a second filter (which narrows the hit set and shifts range.min/max)
  // does NOT overwrite a price the user already applied.
  useEffect(() => {
    if (isDragging.current) return;

    const prevStart = prevStartRef.current;
    const startMin = typeof start?.[0] === "number" && Number.isFinite(start[0]) ? start[0] : undefined;
    const startMax = typeof start?.[1] === "number" && Number.isFinite(start[1]) ? start[1] : undefined;

    // Only update local state when the committed range actually changed
    // (e.g. user cleared the price filter via the chip, or on initial load).
    if (startMin === prevStart[0] && startMax === prevStart[1]) return;

    prevStartRef.current = [startMin, startMax];

    const min = startMin ?? dynamicMin;
    const max = startMax ?? dynamicMax;

    setSelectedMin(min);
    setSelectedMax(max);
    setMinInput(String(min));
    setMaxInput(String(max));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  const handleApply = () => {
    const minValue = minInput !== "" ? Math.max(Number(minInput), dynamicMin) : dynamicMin;
    const maxValue = maxInput !== "" ? Math.min(Number(maxInput), dynamicMax) : dynamicMax;

    refine([
      minValue > dynamicMin ? minValue : undefined,
      maxValue < dynamicMax ? maxValue : undefined,
    ]);
  };

  const handleInputChange = (type: "min" | "max", value: string) => {
    if (type === "min") setMinInput(value);
    else setMaxInput(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleApply();
  };

  const safeSelectedMin = Number.isFinite(selectedMin) ? selectedMin : dynamicMin;
  const safeSelectedMax = Number.isFinite(selectedMax) ? selectedMax : dynamicMax;

  const minPercent =
    dynamicMax > dynamicMin ? ((safeSelectedMin - dynamicMin) / (dynamicMax - dynamicMin)) * 100 : 0;
  const maxPercent =
    dynamicMax > dynamicMin ? ((safeSelectedMax - dynamicMin) / (dynamicMax - dynamicMin)) * 100 : 100;

  // Shared completion function when releasing handles
  const handleCommitChange = (currentMin: number, currentMax: number) => {
    isDragging.current = false;
    refine([
      currentMin > dynamicMin ? currentMin : undefined,
      currentMax < dynamicMax ? currentMax : undefined,
    ]);
  };

  return (
    <div className="pt-2 pb-4 ">
      {/* Input Boxes */}
      <div className="flex items-center gap-2 mb-4">
        <input
          type="number"
          value={minInput}
          placeholder={String(dynamicMin)}
          min={dynamicMin}
          max={dynamicMax}
          onChange={(e) => handleInputChange("min", e.target.value)}
          onBlur={handleApply}
          onKeyDown={handleKeyDown}
          className="w-full h-[40px] px-3 border border-border-lightGray rounded-[6px] text-[16px] lg:text-[14px] font-medium outline-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
        <span className="text-gray-400 font-medium">—</span>
        <input
          type="number"
          value={maxInput}
          placeholder={String(dynamicMax)}
          min={dynamicMin}
          max={dynamicMax}
          onChange={(e) => handleInputChange("max", e.target.value)}
          onBlur={handleApply}
          onKeyDown={handleKeyDown}
          className="w-full h-[40px] px-3 border border-border-lightGray rounded-[6px] text-[14px] font-medium outline-none text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button
          type="button"
          onClick={handleApply}
          className="h-[40px] px-4 shrink-0 text-white rounded-[6px] cursor-pointer bg-brand text-[14px] font-bold"
        >
          Go
        </button>
      </div>

      {/* Slider Bars Track */}
      <div className="relative w-full h-7 flex items-center mt-2">
        <div className="absolute left-0 right-0 h-[3px] bg-gray-200 rounded-full" />
        <div
          className="absolute h-[3px] bg-black rounded-full"
          style={{
            left: `${Math.max(0, Math.min(minPercent, 100))}%`,
            right: `${100 - Math.max(0, Math.min(maxPercent, 100))}%`,
          }}
        />

        {/* Minimum Slider Handle */}
        <input
          type="range"
          min={dynamicMin}
          max={dynamicMax}
          value={selectedMin}
          onMouseDown={() => { isDragging.current = true; }}
          onTouchStart={() => { isDragging.current = true; }}
          onChange={(e) => {
            const val = Number(e.target.value);
            const value = Math.max(dynamicMin, Math.min(val, selectedMax));
            setSelectedMin(value);
            setMinInput(String(value));
          }}
          onMouseUp={() => handleCommitChange(selectedMin, selectedMax)}
          onTouchEnd={() => handleCommitChange(selectedMin, selectedMax)}
          className="absolute pointer-events-none appearance-none w-full h-1 bg-transparent active:z-30 focus:outline-none
            [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-black [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer
            [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-black [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:cursor-pointer"
        />

        {/* Maximum Slider Handle */}
        <input
          type="range"
          min={dynamicMin}
          max={dynamicMax}
          value={selectedMax}
          onMouseDown={() => { isDragging.current = true; }}
          onTouchStart={() => { isDragging.current = true; }}
          onChange={(e) => {
            const val = Number(e.target.value);
            const value = Math.min(dynamicMax, Math.max(val, selectedMin));
            setSelectedMax(value);
            setMaxInput(String(value));
          }}
          onMouseUp={() => handleCommitChange(selectedMin, selectedMax)}
          onTouchEnd={() => handleCommitChange(selectedMin, selectedMax)}
          className="absolute pointer-events-none appearance-none w-full h-1 bg-transparent active:z-30 focus:outline-none
            [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-[18px] [&::-webkit-slider-thumb]:h-[18px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-black [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:cursor-pointer
            [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-[18px] [&::-moz-range-thumb]:h-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-black [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:cursor-pointer"
        />
      </div>
    </div>
  );
};

const OdometerRangeFilter = () => {
  const { start, range, refine } = useRange({ attribute: "odometer" });
  const [error, setError] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const prevStartRef = useRef<readonly [number | undefined, number | undefined]>([undefined, undefined]);

  const toFiniteNumber = (value: unknown, fallback: number): number =>
    typeof value === "number" && Number.isFinite(value) ? value : fallback;

  const dynamicMin = toFiniteNumber(range.min, 0);
  const dynamicMax = toFiniteNumber(range.max, Infinity);

  useEffect(() => {
    if (range.min !== undefined || range.max !== undefined) {
      registerRangeBounds("odometer", Number.isFinite(range.min) ? range.min : 0, Number.isFinite(range.max) ? range.max : undefined);
    }
  }, [range.min, range.max]);

  // Sync local fields to a real, committed InstantSearch refinement.
  useEffect(() => {
    const startMin = typeof start?.[0] === "number" && Number.isFinite(start[0]) ? start[0] : undefined;
    const startMax = typeof start?.[1] === "number" && Number.isFinite(start[1]) ? start[1] : undefined;

    const prevStart = prevStartRef.current;
    if (startMin === prevStart[0] && startMax === prevStart[1]) return;
    prevStartRef.current = [startMin, startMax];

    setMin(startMin === undefined ? "" : String(startMin));
    setMax(startMax === undefined ? "" : String(startMax));
  }, [start]);



  const handleApply = () => {
    setError("");

    const hasMinInput = min !== "";
    const hasMaxInput = max !== "";

    if (!hasMinInput && !hasMaxInput) {
      prevStartRef.current = [undefined, undefined];
      refine([undefined, undefined]);
      return;
    }

    const minValue = hasMinInput ? Math.max(Number(min), dynamicMin) : undefined;
    const maxValue = hasMaxInput ? Math.min(Number(max), dynamicMax) : undefined;

    if (minValue !== undefined && maxValue !== undefined && minValue > maxValue) {
      setError("Minimum odometer cannot be greater than maximum odometer");
      return;
    }

    prevStartRef.current = [minValue, maxValue];
    refine([minValue, maxValue]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleApply();
  };

  return (
    <div className="pt-2 pb-4 relative">
      <div className="flex items-center gap-2">
        <input type="number" min={dynamicMin} value={min} onChange={(e) => setMin(e.target.value)}
          onKeyDown={handleKeyDown} placeholder={String(dynamicMin)}
          className={`w-full h-[36px] px-3 border rounded-[3px] text-[16px] lg:text-[14px] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${error ? 'border-red-500' : 'border-border-lightGray'}`} />
        <span className="text-[16px] text-gray-700">To</span>
        <input type="number" min={dynamicMin} value={max} onChange={(e) => setMax(e.target.value)}
          onKeyDown={handleKeyDown} placeholder={Number.isFinite(dynamicMax) ? String(dynamicMax) : "Max"}
          className={`w-full h-[36px] px-3 border rounded-[3px] text-[16px] lg:text-[14px] outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${error ? 'border-red-500' : 'border-border-lightGray'}`} />
        <button type="button" onClick={handleApply}
          className="h-[36px] px-4 text-white rounded-[4px] cursor-pointer bg-brand">
          Go
        </button>
      </div>
      {error && (
        <div className="mt-1 z-10 rounded px-2 py-1 text-[12px] text-black shadow-md">{error}</div>
      )}
    </div>
  );
};
// ── CHANGED: measure the Header height dynamically so the two-column layout
// fills exactly the remaining viewport without hardcoding a pixel offset.
function useHeaderHeight() {
  const [height, setHeight] = useState(96);
  useEffect(() => {
    const update = () => {
      const headers = document.querySelectorAll("header");
      const visible = Array.from(headers).find((h) => h.getBoundingClientRect().height > 0);
      if (visible) setHeight(visible.getBoundingClientRect().height);
    };
    update();

    const ro = new ResizeObserver(update);
    document.querySelectorAll("header").forEach((h) => ro.observe(h));
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  return height;
}

// 1. Create a tiny layout wrapper component that sits inside the InstantSearch context
const MainLayoutWrapper = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { results } = useInstantSearch();
  const hasNoResults = !results?.__isArtificial && results?.nbHits === 0;
  const hasFewResults = !results?.__isArtificial && results?.nbHits && results.nbHits <= 3;

  return (
    <main
      className="bg-background w-full"
    >
      {children}
    </main>
  );
};



const SyncModelMakeMap = () => {
  const { hits } = useHits();
  const { refresh } = useInstantSearch();

  useEffect(() => {
    const existing = getModelMakeMap();
    const merged = new Map(existing);
    let changed = false;

    hits.forEach((hit: any) => {
      if (hit.model && hit.make) {
        const model = hit.model as string;
        const make = hit.make as string;
        if (merged.get(model) !== make) {
          merged.set(model, make);
          changed = true;
        }
      }
    });

    if (changed) {
      setModelMakeMap(Array.from(merged.entries()));
      registerKnownModels(merged.keys());
      registerFacetValues("model", merged.keys());
      registerFacetValues("make", merged.values());
      refresh();
    }
  }, [hits, refresh]);

  return null;
};

// Sync component to remove orphaned models when a make is deselected,
// and to fill in a model's make once the model -> make mapping becomes known.
//
// IMPORTANT: "this model's make isn't currently selected" is NOT the same as
// "this model's make was just removed". A model selected before its make is
// known (e.g. a model that hasn't appeared in loaded hits yet) will briefly
// have no matching selected make — that's expected, not an orphan. We only
// treat a model as orphaned when a make it belonged to transitions from
// selected -> not selected (i.e. was actually removed, e.g. via the "X" on
// a make chip). Conflating the two caused models to unselect themselves
// right after being selected, requiring a second click to "stick".
const SyncOrphanedModels = () => {
  const { items: currentRefinements } = useCurrentRefinements();
  const { setIndexUiState } = useInstantSearch();

  const previousSelectedMakesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const makeCategory = currentRefinements.find(
      (category) => category.attribute === "make"
    );
    const modelCategory = currentRefinements.find(
      (category) => category.attribute === "model"
    );

    const selectedMakes = new Set(
      makeCategory?.refinements.map((refinement) => String(refinement.value).toLowerCase()) ?? []
    );

    const previousSelectedMakes = previousSelectedMakesRef.current;

    // A make counts as "removed" if it was selected on the previous run and is no longer selected now.
    const removedMakes = new Set(
      Array.from(previousSelectedMakes).filter((make) => !selectedMakes.has(make))
    );

    if (removedMakes.size > 0 || (previousSelectedMakes.size > 0 && selectedMakes.size === 0)) {
      if (modelCategory?.refinements.length) {
        const orphanedModels = new Set<string>();
        modelCategory.refinements.forEach((modelRefinement) => {
          const modelVal = String(modelRefinement.value);
          const make = getMakeForModel(modelVal);

          if (selectedMakes.size === 0 || (make && removedMakes.has(make.toLowerCase()))) {
            orphanedModels.add(modelVal);
          }
        });

        if (orphanedModels.size > 0) {
          setIndexUiState((prevState) => {
            const currentRefinementList = prevState.refinementList || {};
            const currentModels = (currentRefinementList.model || []).map(String);
            const nextModels = currentModels.filter((m) => !orphanedModels.has(m));
            if (nextModels.length === currentModels.length) return prevState;

            const nextRefinements: Record<string, string[]> = {
              ...currentRefinementList,
            };
            if (nextModels.length > 0) {
              nextRefinements.model = nextModels;
            } else {
              delete nextRefinements.model;
            }

            return {
              ...prevState,
              page: 1,
              refinementList: nextRefinements,
            };
          });
        }
      }
    }

    previousSelectedMakesRef.current = selectedMakes;
  }, [currentRefinements, setIndexUiState]);

  return null;
};


export interface InventoryViewProps {
  isLocationPage?: boolean;
  locationCity?: string;
  locationHeading?: string;
  hasLocationVehicles?: boolean;
  bottomSlot?: React.ReactNode;
}

const InventoryContent = ({
  isLocationPage = false,
  locationCity,
  locationHeading,
  hasLocationVehicles,
  bottomSlot,
}: InventoryViewProps) => {

  const config = useAppConfig();
  const { isWishlistDrawerOpen } = useDrawer();
  const { searchClient, TYPESENSE_COLLECTION_NAME } = useMemo(() => getTypesenseClient(config), [config]);
  const locationSlug = isLocationPage && locationCity ? `used-cars-${locationCity.toLowerCase()}` : undefined;
  const router = useMemo(() => createInventoryRouter(config, locationSlug), [config, locationSlug]);
  const stateMapping = useMemo(() => createInventoryStateMapping(config), [config]);

  const [hasVehiclesInLocation, setHasVehiclesInLocation] = useState<boolean>(
    hasLocationVehicles ?? true
  );

  useEffect(() => {
    if (typeof hasLocationVehicles === "boolean") {
      setHasVehiclesInLocation(hasLocationVehicles);
    }
  }, [hasLocationVehicles]);

  const isLocationFilterActive = isLocationPage && Boolean(locationCity) && hasVehiclesInLocation;

  const [openFilter, setOpenFilter] = useState<string | null>("");
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isAISearchActive, setIsAISearchActive] = useState(false);
  const headerHeight = useHeaderHeight();

  const handleSearchModeChange = (isAI: boolean) => {
    setIsAISearchActive(isAI);
  };

  const ai = useAISearch();

  useLayoutEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });

    // Run again after the Search/AI DOM has finished updating.
    requestAnimationFrame(() => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "auto",
      });
    });
  }, [isAISearchActive]);

  useEffect(() => {
    if (!ai.loading && ai.hasSearched && ai.results.length === 0) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [ai.loading, ai.hasSearched, ai.results.length]);

  const sidebarTop = headerHeight + 20;
  const sidebarMaxHeight = `calc(100vh - ${headerHeight + 50}px)`;

  // ── Scroll Management State ──
  const [showScrollTop, setShowScrollTop] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      const previous = lastScrollY.current;

      if (current <= 0) {
        // At the very top, nothing to scroll back to
        setShowScrollTop(false);
      } else if (current < previous) {
        // Scrolling up → show button
        setShowScrollTop(true);
      } else if (current > previous) {
        // Scrolling down → hide button
        setShowScrollTop(false);
      }

      lastScrollY.current = current;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // set correct state on mount too
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };


  // Blur search input when drawer opens
  useEffect(() => {
    const searchInput = document.querySelector('.ais-SearchBox-input') as HTMLInputElement;
    if (isWishlistDrawerOpen && searchInput === document.activeElement) {
      searchInput?.blur();
    }
  }, [isWishlistDrawerOpen]);

  // Apply CSS variables to RefinementList count badges and SearchBox
  useEffect(() => {
    const countBadges = document.querySelectorAll('.ais-RefinementList-count');
    countBadges.forEach((badge) => {
      (badge as HTMLElement).style.backgroundColor = "var(--color-background-green-card)";
    });

    // Apply styles to SearchBox input
    const searchInput = document.querySelector('.ais-SearchBox-input') as HTMLInputElement;
    if (searchInput) {
      searchInput.style.borderColor = "var(--color-border-standard)";
      searchInput.style.color = "var(--color-text-primary)";
    }
  }, []);


  // ── Scroll Lock (iOS-safe) ──
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023.98px)");
    let lockedScrollY = 0;

    const lock = () => {
      lockedScrollY = window.scrollY;
      document.body.style.position = "fixed";
      document.body.style.top = `-${lockedScrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
      document.body.style.overflow = "hidden";
    };

    const unlock = () => {
      const top = document.body.style.top;
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      document.body.style.overflow = "";
      if (top) {
        window.scrollTo(0, parseInt(top || "0", 10) * -1);
      }
    };

    const applyLock = () => {
      const isMobileViewport = mq.matches;
      const shouldLockScroll = isMobileViewport && (isMobileFilterOpen || isAISearchActive);
      const isLocked = document.body.style.position === "fixed";

      if (shouldLockScroll && !isLocked) {
        lock();
      } else if (!shouldLockScroll && isLocked) {
        unlock();
      }
    };

    applyLock();
    mq.addEventListener("change", applyLock);

    return () => {
      mq.removeEventListener("change", applyLock);
      if (document.body.style.position === "fixed") {
        unlock();
      }
    };
  }, [isMobileFilterOpen, isAISearchActive]);

  const renderFilterGroups = () => (
    <div className="space-y-[18px]">
      <FilterGroup title="LOCATION" isOpen={openFilter === "LOCATION"} onToggle={() => setOpenFilter(openFilter === "LOCATION" ? null : "LOCATION")}>
        <StableRefinementList attribute="location" />
      </FilterGroup>
      <FilterGroup title="VEHICLE TYPE" isOpen={openFilter === "VEHICLE TYPE"} onToggle={() => setOpenFilter(openFilter === "VEHICLE TYPE" ? null : "VEHICLE TYPE")}>
        <StableRefinementList attribute="vehicle_type" />
      </FilterGroup>
      <FilterGroup title="PRICE" isOpen={openFilter === "PRICE"} onToggle={() => setOpenFilter(openFilter === "PRICE" ? null : "PRICE")}>
        <PriceRangeFilter />
      </FilterGroup>
      <FilterGroup title="YEAR" isOpen={openFilter === "YEAR"} onToggle={() => setOpenFilter(openFilter === "YEAR" ? null : "YEAR")}>
        <StableRefinementList attribute="year" sortBy={["name:desc"]} />
      </FilterGroup>
      <FilterGroup title="MAKE" isOpen={openFilter === "MAKE"} onToggle={() => setOpenFilter(openFilter === "MAKE" ? null : "MAKE")}>
        <MakeRefinementList />
      </FilterGroup>
      <FilterGroup title="MODEL" isOpen={openFilter === "MODEL"} onToggle={() => setOpenFilter(openFilter === "MODEL" ? null : "MODEL")}>
        <ModelRefinementList />
      </FilterGroup>
      <FilterGroup title="ODOMETER" isOpen={openFilter === "ODOMETER"} onToggle={() => setOpenFilter(openFilter === "ODOMETER" ? null : "ODOMETER")}>
        <OdometerRangeFilter />
      </FilterGroup>
      <FilterGroup title="EXTERIOR COLOR" isOpen={openFilter === "EXTERIOR COLOR"} onToggle={() => setOpenFilter(openFilter === "EXTERIOR COLOR" ? null : "EXTERIOR COLOR")}>
        <StableRefinementList attribute="exterior_color" />
      </FilterGroup>
      <FilterGroup title="BODY TYPE" isOpen={openFilter === "BODY TYPE"} onToggle={() => setOpenFilter(openFilter === "BODY TYPE" ? null : "BODY TYPE")}>
        <StableRefinementList attribute="body_type" />
      </FilterGroup>
      <FilterGroup title="TRANSMISSION" isOpen={openFilter === "TRANSMISSION"} onToggle={() => setOpenFilter(openFilter === "TRANSMISSION" ? null : "TRANSMISSION")}>
        <StableRefinementList attribute="transmission" />
      </FilterGroup>
      <FilterGroup title="FUEL TYPE" isOpen={openFilter === "FUEL TYPE"} onToggle={() => setOpenFilter(openFilter === "FUEL TYPE" ? null : "FUEL TYPE")}>
        <StableRefinementList attribute="fuel_type" />
      </FilterGroup>
    </div>
  );

  return (
    <InstantSearch
      searchClient={searchClient}
      indexName={TYPESENSE_COLLECTION_NAME}
      routing={{ router, stateMapping }}
      stalledSearchDelay={300}
    >
      <SyncModelMakeMap />
      <SyncOrphanedModels />
      <ScrollToTopOnSearch />
      <TabSwitchSortReset isAISearchActive={isAISearchActive} collectionName={TYPESENSE_COLLECTION_NAME} />
      <LocationInventoryFallbackDetector
        isLocationPage={isLocationPage}
        hasVehiclesInLocation={hasVehiclesInLocation}
        onFallback={() => setHasVehiclesInLocation(false)}
      />
      <Configure 
        hitsPerPage={21}
        filters={isLocationFilterActive ? `location:${locationCity}` : undefined}
        sortBy={`${TYPESENSE_COLLECTION_NAME}/sort/status_rank:asc,created_at:desc`}
      />

      {/* Put the layout wrapper here, safe inside InstantSearch context! */}
      <MainLayoutWrapper>
        {/* ── Header ── */}
        <div className="w-full bg-hero-bg">
          {/* <Header /> */}
          <div className="hidden lg:block" style={{ height: headerHeight }} aria-hidden />
        </div>

        {/* ── Two-column layout ── */}
        <div className="bg-light-gray lg:px-14 px-3 py-[20px] overflow-visible">


          {/* Mobile-only Search / AI Search toggle & conditional Clear button */}
          <div className="flex lg:hidden items-center gap-1.5 max-w-[1550px] mx-auto mb-3 p-[6px]">
            <div className="flex w-full rounded-[12px] bg-white border border-border-standard shadow-sm">
              <button
              type="button"
              onClick={() => handleSearchModeChange(false)}
              className={[
                "cursor-pointer flex-1 flex items-center justify-center gap-1.5 py-[8px] px-3 rounded-[9px] text-[13px] font-semibold transition-all",
                !isAISearchActive
                  ? "bg-white shadow-sm text-black border border-gray-200"
                  : "text-gray-500",
              ].join(" ")}
            >
              <Search className="w-3.5 h-3.5" />
              Search
            </button>

            <button
              type="button"
              onClick={() => handleSearchModeChange(true)}
              className={[
                "cursor-pointer flex-1 flex items-center justify-center gap-1.5 py-[8px] px-3 rounded-[9px] text-[13px] font-semibold transition-all",
                isAISearchActive
                  ? "bg-brand text-white shadow-sm"
                  : "text-gray-500",
              ].join(" ")}
            >
              <span className="text-[11px]">✦</span>
              AI Search
            </button>
            </div>

            {/* Mobile Clear Button: Only shows when on AI Search tab AND a search has been made */}
            {isAISearchActive && ai.hasSearched && (
              <button
                type="button"
                onClick={ai.reset}
                className="cursor-pointer inline-flex items-center gap-1 py-[8px] px-3 rounded-[9px] border border-gray-300 bg-white text-[13px] font-semibold text-gray-700 hover:border-brand hover:text-brand transition-all shrink-0"
              >
                <X className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-col lg:flex-row items-start max-w-[1550px] mx-auto gap-5 overflow-visible">

            {/* ── Sidebar ── */}
            <aside
              className={[
                "hidden",
                "lg:flex lg:flex-col lg:shrink-0 lg:w-[320px]",
                "2xl:w-[360px]",
                "lg:sticky lg:self-start lg:z-30",
              ].join(" ")}
              style={{ top: sidebarTop, maxHeight: sidebarMaxHeight, contain: "layout paint" }}
            >
              <div
                className="flex flex-col bg-white rounded-[15px] border border-border-standard overflow-hidden w-full"
                style={{ height: sidebarMaxHeight }}
              >
                {/* ── Search / AI Search Tab Toggle — hidden on desktop when AI mode is active ── */}
                <div className="flex shrink-0 items-center gap-1 p-[10px] border-b border-gray-100 bg-gray-50/60">
                  <button
                    onClick={() => handleSearchModeChange(false)}
                    className={[
                      "cursor-pointer flex-1 flex items-center justify-center gap-1.5 py-[7px] px-3 rounded-[9px] text-[13px] font-semibold transition-all",
                      !isAISearchActive
                        ? "bg-white shadow-sm text-black border border-gray-200"
                        : "text-gray-500 hover:bg-white/60",
                    ].join(" ")}
                  >
                    <Search className="w-3.5 h-3.5" />
                    Search
                  </button>
                  <button
                    onClick={() => handleSearchModeChange(true)}
                    className={[
                      "cursor-pointer flex-1 flex items-center justify-center gap-1.5 py-[7px] px-3 rounded-[9px] text-[13px] font-semibold transition-all",
                      isAISearchActive
                        ? "bg-brand text-white shadow-sm"
                        : "text-gray-500 hover:bg-white/60",
                    ].join(" ")}
                  >
                    <span className="text-[11px]">✦</span>
                    AI Search
                  </button>
                </div>

                <AIChatSidebar
                  messages={ai.messages}
                  input={ai.input}
                  loading={ai.loading}
                  loadingMore={ai.loadingMore}
                  hasSearched={ai.hasSearched}
                  activeMessageId={ai.activeMessageId}
                  onInputChange={ai.setInput}
                  onSubmit={ai.handleSubmit}
                  onViewMessage={ai.viewMessage}
                  onSuggestionClick={ai.handleSuggestion}
                  onLoadMore={ai.loadMore}
                  className={isAISearchActive ? "flex" : "hidden"}
                  onReset={ai.reset}
                />
                <div
                  className={[
                    isAISearchActive ? "hidden" : "flex-1 min-h-0 overflow-y-auto overscroll-contain",
                    "px-[15px] pt-[15px] pb-[15px]",
                    // visible thin scrollbar instead of the hidden one
                    "[&::-webkit-scrollbar]:w-[6px]",
                    "[&::-webkit-scrollbar-track]:bg-transparent",
                    "[&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full",
                    "lg:[scrollbar-width:thin]",
                  ].join(" ")}
                >
                  <div className="flex flex-col items-center gap-4 pb-0">
                    <div className="text-white text-center py-3 px-4 rounded-xl font-bold text-[14px] w-full shadow-sm bg-brand">
                      <CustomHitsCount />
                    </div>
                    <div className="w-full border-b border-border text-center">
                      <ClearFiltersButton />
                    </div>
                  </div>

                  {renderFilterGroups()}
                </div>
              </div>
            </aside>

            {/* ── Results Column ── */}
            <div id="results-column" className="w-full flex-1 -mt-2 min-w-0">

              {/* Scroll to top */}
              <div className="fixed inset-x-0 z-50 pointer-events-none" style={{ top: sidebarTop + 26 }}>
                <div className="max-w-[1550px] mx-auto px-3 lg:px-14">
                  <div className="flex justify-center lg:pl-[340px] 2xl:pl-[380px]">
                    <button
                      onClick={scrollToTop}
                      className={[
                        "pointer-events-auto cursor-pointer flex items-center gap-2 bg-[#222] hover:bg-black text-white text-[13px] font-bold px-5 py-2.5 rounded-full shadow-lg active:scale-95 transition-all duration-200",
                        "-translate-y-7 lg:translate-y-0",
                        showScrollTop
                          ? "opacity-100 scale-100 visible"
                          : "opacity-0 scale-95 invisible",
                      ].join(" ")}
                    >
                      <ChevronUp className="h-4 w-4" />
                      <span>Back to top</span>
                    </button>
                  </div>
                </div>
              </div>

              {isAISearchActive ? (
                /* ── AI Search results area ── */
                <>
                  {/* Mobile: chat + results merged into a single scrollable card — fixed modal overlay */}
                  <div className="fixed inset-x-0 bottom-0 top-[215px] flex h-[calc(100dvh-218px)] lg:hidden flex-col overflow-hidden bg-white mx-3 rounded-xl lg:mx-0 shadow-sm pb-[env(safe-area-inset-bottom)]">
                    <AIChatSidebar
                      messages={ai.messages}
                      input={ai.input}
                      loading={ai.loading}
                      loadingMore={ai.loadingMore}
                      hasSearched={ai.hasSearched}
                      activeMessageId={ai.activeMessageId}
                      onInputChange={ai.setInput}
                      onSubmit={ai.handleSubmit}
                      onViewMessage={ai.viewMessage}
                      onSuggestionClick={ai.handleSuggestion}
                      onLoadMore={ai.loadMore}
                      onReset={ai.reset}
                    />
                  </div>

                  {/* Desktop: results grid to the right of the sidebar chat */}
                  <div className="hidden lg:block">
                    <AIResultsPanel
                      results={ai.results}
                      filters={ai.filters}
                      hasSearched={ai.hasSearched}
                      loading={ai.loading}
                      hasMore={ai.hasMore}
                      loadingMore={ai.loadingMore}
                      total={ai.total}
                      onSuggestionClick={ai.handleSuggestion}
                      onRemoveFilter={ai.removeFilter}
                      onLoadMore={ai.loadMore}
                    />
                  </div>
                </>
              ) : (
                /* ── Normal search results ── */
                <>
                  {/* Search + Sort bar */}
                  <div className="sticky z-40 lg:px-3 lg:pt-2 bg-light-gray">
                    <div className="flex flex-col lg:flex-row lg:items-center items-end justify-between gap-2">
                      <div className="relative w-full lg:max-w-[440px]">
                        <SearchBox
                          classNames={{
                            root: "w-full",
                            form: "relative flex items-center",
                            input: "w-full pl-[36px] tracking-wide pr-4 py-[10px] rounded-[12px] shadow-none bg-white text-[16px] lg:text-[14px] outline-none transition-all focus:border-gray-400",
                            submitIcon: "hidden",
                            resetIcon: "hidden",
                            loadingIcon: "hidden",
                          }}
                          placeholder="Search for Anything"
                          autoFocus={false}
                        />
                        <Search className="h-[20px] w-[18px] absolute left-2 top-1/2 -translate-y-1/2 text-black pointer-events-none" />
                      </div>
                      <MobileControlsBar
                        onOpenFilters={() => setIsMobileFilterOpen(true)}
                        sortItems={getSortItems(TYPESENSE_COLLECTION_NAME)}
                      />
                    </div>

                    {/* Popular Vehicle Feature Chips */}
                    <PopularFeatureSearchChips />
                  </div>

                  
                  {/* Location Page Dynamic Heading */}
                  {isLocationPage && (
                    <div className="lg:px-3 pt-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <LocationDynamicHeading locationCity={locationCity} />
                          <span className="text-sm sm:text-base font-normal text-gray-500">
                            <LocationResultsCount />
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="lg:px-3">
                    <GroupedCurrentRefinements />
                  </div>

                  <div className="mb-4">
                    <SearchResultsWrapper isLocationPage={isLocationPage}>
                      <NoResultsHandler>
                        <CustomInfiniteHits hitComponent={HitCard} />
                      </NoResultsHandler>
                    </SearchResultsWrapper>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {bottomSlot && (
          <BottomSlotWrapper isLocationPage={isLocationPage}>
            {bottomSlot}
          </BottomSlotWrapper>
        )}

        {/* ── Mobile filter slide-in overlay ── */}
        <div className={`fixed inset-0 z-50 flex lg:hidden transition-opacity duration-300 ${isMobileFilterOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
          <div className="fixed inset-0 bg-black/50" onClick={() => setIsMobileFilterOpen(false)} />
          <div className={`relative flex w-full max-w-xs flex-col bg-white h-full shadow-xl ml-auto p-4 overflow-y-auto overscroll-contain transition-transform duration-300 ease-in-out ${isMobileFilterOpen ? "translate-x-0" : "translate-x-full"}`}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
              <h2 className="text-lg font-bold text-black tracking-wider">Filters</h2>
              <button onClick={() => setIsMobileFilterOpen(false)} className="p-1 rounded-full text-gray-500 hover:bg-gray-100">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="mb-4">
              <div className="text-white text-center py-2.5 px-4 rounded-xl font-bold text-[13px] w-full shadow-sm mb-3 bg-brand">
                <CustomHitsCount />
              </div>
              <ClearFiltersButton mobile />
            </div>
            <div className="flex-1">{renderFilterGroups()}</div>
          </div>
        </div>
      </MainLayoutWrapper>
    </InstantSearch>
  );
};

export const InventoryView = InventoryContent;
export default InventoryView;
