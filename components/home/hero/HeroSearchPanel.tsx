"use client";

import { useState, useEffect, Suspense, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppConfig } from "@/app/providers";
import { Search } from "lucide-react";
import { getInventoryUrlByQuery } from "@/lib/inventoryUrls";


const HeroSearchPanelContent = () => {
  const appConfig = useAppConfig();
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q") || "";
    if (q) {
      setSearchQuery(q);
    }
  }, []);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 1) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const protocol = appConfig.site.typesense_protocol || "https";
      const host = appConfig.site.typesense_host;
      const port = Number(appConfig.site.typesense_port) || 443;
      const searchKey = appConfig.site.inventory_search_only_key;
      const collection = appConfig.site.collection;
      
      const searchUrl = `${protocol}://${host}:${port}/collections/${collection}/documents/search?q=${encodeURIComponent(query)}&query_by=make,model,year_search,trim,vin,stock_no,exterior_color&facet_by=make,model,year&limit=20&per_page=5&num_typos=0`;
      
      const response = await fetch(searchUrl, {
        headers: {
          "X-TYPESENSE-API-KEY": searchKey,
        },
      });

      if (!response.ok) {
        throw new Error(`Search failed: ${response.statusText}`);
      }

      const results = await response.json();

      // Extract unique makes, models, and years
      const uniqueSuggestions = new Set<string>();
      
      // From facet distributions
      if (results.facet_distributions) {
        if (results.facet_distributions.make) {
          Object.keys(results.facet_distributions.make).forEach(make => {
            if (make && make.trim()) uniqueSuggestions.add(make);
          });
        }
        if (results.facet_distributions.model) {
          Object.keys(results.facet_distributions.model).forEach(model => {
            if (model && model.trim()) uniqueSuggestions.add(model);
          });
        }
        if (results.facet_distributions.year) {
          Object.keys(results.facet_distributions.year).forEach(year => {
            if (year && year.trim()) uniqueSuggestions.add(year);
          });
        }
      }

      // From direct hits
      if (results.hits && Array.isArray(results.hits)) {
        results.hits.slice(0, 15).forEach((hit: any) => {
          if (hit.document) {
            if (hit.document.make) uniqueSuggestions.add(hit.document.make);
            if (hit.document.model) uniqueSuggestions.add(hit.document.model);
            if (hit.document.year) uniqueSuggestions.add(String(hit.document.year));
          }
        });
      }

      setSuggestions(Array.from(uniqueSuggestions).slice(0, 8));
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  }, [appConfig]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    setShowDropdown(true);
    setSuggestions([]);
    setIsLoading(Boolean(value.trim()));

    // Debounce the search request to prevent flickering
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);
  };

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      router.push(`/inventory/`);
      return;
    }

    setShowSuggestions(false);
    router.push(getInventoryUrlByQuery(searchQuery.trim(), appConfig));
  };

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    router.push(getInventoryUrlByQuery(suggestion.trim(), appConfig));
  };

  return (
    <div
      className={`relative w-full max-w-[820px] ${showDropdown ? "z-[60]" : "z-20"}`}
    >
      <div
        ref={searchPanelRef}
        className={`relative rounded-[24px] ${
          showDropdown
            ? "bg-white shadow-[0_20px_60px_rgba(0,0,0,0.2)]"
            : ""
        }`}
      >
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            handleSearch();
          }}
          className={`flex items-center gap-2 border border-gray-200 bg-white p-1.5 pl-4 transition-shadow focus-within:shadow-[0_0_0_3px_rgba(0,166,81,0.15)] sm:pl-5 ${
            showDropdown
              ? "rounded-t-[24px] rounded-b-none border-b-0"
              : "rounded-full"
          }`}
        >
          <Search aria-hidden="true" size={20} className="shrink-0 text-gray-500" />
          <input
            type="search"
            role="combobox"
            aria-label="Search available vehicles by year, make, or model"
            aria-expanded={showDropdown}
            aria-controls={
              !showDropdown
                ? undefined
                : searchQuery.trim()
                ? "home-vehicle-suggestions"
                : "home-search-dropdown"
            }
            placeholder="Search by year, make, or model"
            value={searchQuery}
            onChange={handleInputChange}
            onFocus={() => setShowDropdown(true)}
            className="min-w-0 flex-1 bg-transparent py-3 text-[15px] text-gray-900 outline-none placeholder:text-gray-400 sm:py-3.5 sm:text-base"
          />
          <button
            type="submit"
            aria-label="Search cars"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#00A651] bg-[#00A651] text-white transition-colors hover:bg-gray-200 hover:text-[#00A651] sm:h-12 sm:w-12"
          >
            <ArrowRight size={20} />
          </button>
        </form>

        {showDropdown && searchQuery.trim() && (
          <div
            id="home-vehicle-suggestions"
            role="listbox"
            aria-label="Available vehicle suggestions"
            className="absolute left-0 right-0 top-full z-[70] max-h-[340px] overflow-y-auto rounded-b-[24px] border border-gray-200 border-t-0 bg-white px-2 pb-4 pt-2 shadow-[0_20px_60px_rgba(0,0,0,0.12)] sm:px-3"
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
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left px-4 py-3 hover:bg-green-50 transition-colors text-base font-medium text-gray-800 border-b border-gray-200 last:border-b-0"
                  >
                    <div className="flex cursor-pointer items-center gap-3">
                      <Search size={16} className="text-green-600" />
                      <span>{suggestion}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={handleSearch}
            className="bg-brand-green cursor-pointer text-white px-6 font-medium hover:opacity-90 absolute right-2 h-[34px] flex justify-center items-center rounded-[5px] z-10"
          >
            Go
          </button>
        </div>

        {/* OR divider */}
        <div className="flex items-center gap-4 lg:my-5 my-4">
          <div className="h-px bg-black/20 flex-1" />
          <span className="text-md text-black">or</span>
          <div className="h-px bg-black/20 flex-1" />
        </div>

        {/* Browse all Cars button */}
        <Link
          href={`/inventory/`}
          className="block text-center text-white font-medium text-base w-full hover:opacity-90 transition-opacity rounded-[12px] py-3 px-[30px] bg-brand-btn-gradient"
        >
          Browse all Cars
        </Link>

        {/* Sell / valuation CTA */}
        <p className="text-center mt-2 mb-3 text-base text-black p-0 bg-transparent cursor-pointer">
          <Link
            href="/financing"
            className="cursor-pointer text-black bg-transparent p-2 text-[14.5px] transition-colors hover:text-brand-green"
          >
            Looking to sell your car? Get a valuation
          </Link>
        </p>
      </div>
    </div>
  );
};

const HeroSearchPanel = () => {
  return (
    <Suspense fallback={<div className="w-full max-w-[550px] h-[300px] rounded-[10px] bg-prequalify-blue" />}>
      <HeroSearchPanelContent />
    </Suspense>
  );
};

export default HeroSearchPanel;
