/* =========================
   Typesense Search Client
   ...
========================= */

import TypesenseInstantSearchAdapter from "typesense-instantsearch-adapter";
import { AppConfig } from "@/lib/appConfig";
import {
  DEFAULT_POPULAR_FEATURE_TAGS,
  getFeatureQueryVariants,
  isFeatureMatch,
} from "@/constants/popularFeatures";
import type { PopularFeatureTag } from "@/types/vehicle";
import { dedupeInventoryRecords } from "@/lib/inventoryRecords";
import {
  parseMakeModelSelections,
  readRouteState,
  modelMakeAssociations,
  getModelMakeMap,
  getModelVariants,
  formatFacetLabel,
} from "@/lib/inventoryRouting";

/* =========================
   Make/Model filter rewriting
   -------------------------
   react-instantsearch (via the typesense adapter) always ANDs different
   refinementList attributes together: `make:=[BMW,Audi] && model:=[X5]`.
   That means "model=X5" incorrectly restricts every selected make, not
   just BMW.

   We want the equivalent Typesense expression without parentheses because
   this Typesense configuration parses a leading `(make` or `(model` as a
   field name:
     make:=BMW && model:=[X5] || make:=Audi

   i.e. a model only restricts the make it belongs to; any other selected
   make with no model selected still returns all of its vehicles.
========================= */

type FacetFilterEntry = string | string[];

const ATTR_PREFIX = (attribute: string) => `${attribute}:`;

function extractFacetAttribute(facetFilters: FacetFilterEntry[], attribute: string) {
  const prefix = ATTR_PREFIX(attribute);
  const values: string[] = [];
  const remaining: FacetFilterEntry[] = [];

  facetFilters.forEach((entry) => {
    const group = Array.isArray(entry) ? entry : [entry];
    const matching = group.filter(
      (value) => typeof value === "string" && value.startsWith(prefix)
    );

    if (matching.length > 0) {
      matching.forEach((value) => values.push(value.slice(prefix.length)));

      const unrelated = group.filter(
        (value) => typeof value !== "string" || !value.startsWith(prefix)
      );
      if (unrelated.length > 0) {
        remaining.push(Array.isArray(entry) ? unrelated : unrelated[0]);
      }
      return;
    }

    remaining.push(entry);
  });

  return { values, remaining };
}

const isNumericValue = (value: string) => value !== "" && !Number.isNaN(Number(value));
const escapeFilterValue = (value: string) =>
  isNumericValue(value) ? value : `\`${value.replace(/`/g, "'")}\``;

function normalizeFacetValue(value: string) {
  return value.replace(/^=\[?/, "").replace(/\]?$/, "");
}

function buildMakeModelFilter(
  selectedMakes: string[],
  selections: ReturnType<typeof parseMakeModelSelections>,
  availableModels: string[],
) {
  const canonicalMakes = new Map(selectedMakes.map((make) => [make.toLowerCase(), make]));
  const canonicalModels = new Map<string, string>();
  availableModels.forEach((model) => {
    canonicalModels.set(model.toLowerCase(), model);
    const slug = model.toLowerCase().replace(/\s+/g, "-");
    if (!canonicalModels.has(slug)) {
      canonicalModels.set(slug, model);
    }
    const spaced = model.toLowerCase().replace(/-/g, " ");
    if (!canonicalModels.has(spaced)) {
      canonicalModels.set(spaced, model);
    }
  });
  const grouped = new Map<string, string[]>();

  selections.forEach(({ make, model }) => {
    const canonicalMake = canonicalMakes.get(make.toLowerCase());
    if (!canonicalMake) return;
    const canonicalModel =
      canonicalModels.get(model.toLowerCase()) ||
      canonicalModels.get(model.toLowerCase().replace(/\s+/g, "-")) ||
      canonicalModels.get(model.toLowerCase().replace(/-/g, " ")) ||
      model;
    const variants = getModelVariants(canonicalModel);
    grouped.set(canonicalMake, [...(grouped.get(canonicalMake) || []), ...variants]);
  });

  return selectedMakes.map((make) => {
    const models = grouped.get(make);
    const makeFilter = `make:=[${escapeFilterValue(make)}]`;
    if (!models?.length) return makeFilter;
    const uniqueModels = Array.from(new Set(models));
    return `${makeFilter} && model:[${uniqueModels.map((m) => `=${escapeFilterValue(m)}`).join(",")}]`;
  });
}

function getUrlMakeModelSelections() {
  if (typeof window === "undefined") return [];
  const fromModels = parseMakeModelSelections(new URLSearchParams(window.location.search).get("models") || "");
  if (fromModels.length > 0) return fromModels;

  const route = readRouteState();
  const routeModels: string[] = route.refinementList?.model || [];
  const routeMakes: string[] = route.refinementList?.make || [];
  if (routeModels.length === 0) return [];

  const modelMakeMap = getModelMakeMap();
  return routeModels.map((model) => {
    const make = modelMakeAssociations.get(model) || modelMakeMap.get(model) || routeMakes[0] || "";
    return { make, model };
  }).filter((entry) => Boolean(entry.make && entry.model));
}

function getMakeModelBranches(request: any) {
  const params = request.params || {};
  const facetFilters: FacetFilterEntry[] | undefined = params.facetFilters;
  if (!facetFilters || facetFilters.length === 0) return null;

  const { values: rawMakes, remaining: withoutMake } = extractFacetAttribute(facetFilters, "make");
  const { values: rawModels, remaining: withoutMakeOrModel } = extractFacetAttribute(withoutMake, "model");
  const makes = rawMakes.map(normalizeFacetValue);
  const models = rawModels.map(normalizeFacetValue);
  const selections = getUrlMakeModelSelections();

  // Typesense in this deployment does not evaluate cross-field `||` filters.
  // Send one valid filter per make instead, then merge those responses below.
  if (makes.length <= 1 || models.length === 0 || selections.length === 0) return null;

  const page = Number(params.page) || 0;
  const perPage = Number(params.hitsPerPage || params.perPage) || 20;
  const branchFilters = buildMakeModelFilter(makes, selections, models);

  return branchFilters.map((branchFilter) => ({
    ...request,
    params: {
      ...params,
      facetFilters: withoutMakeOrModel,
      filters: [params.filters, branchFilter].filter(Boolean).join(" && "),
      page: 0,
      perPage: Math.max(perPage, 1) * (page + 1),
    },
  }));
}

function mergeSearchResults(results: any[], request: any, branchCount: number) {
  if (branchCount === 1) {
    const single = results[0];
    if (!single || !Array.isArray(single.hits)) return single;
    const dedupedHits = dedupeInventoryRecords(single.hits);
    const duplicateHits = single.hits.length - dedupedHits.length;
    if (duplicateHits === 0) return single;
    const nbHits = Math.max(0, (Number(single.nbHits) || 0) - duplicateHits);
    const perPage = Number(single.hitsPerPage || request?.params?.hitsPerPage || request?.params?.perPage) || 20;
    return {
      ...single,
      hits: dedupedHits,
      nbHits,
      nbPages: Math.ceil(nbHits / perPage),
    };
  }

  const params = request.params || {};
  const page = Number(params.page) || 0;
  const perPage = Number(params.hitsPerPage || params.perPage) || 20;
  const allHits = results.flatMap((result) => result.hits || []);
  const hits = dedupeInventoryRecords(allHits);
  const duplicateHits = allHits.length - hits.length;
  const nbHits = Math.max(
    0,
    results.reduce((total, result) => total + (result.nbHits || 0), 0) -
      duplicateHits
  );

  const facets = new Map<string, Record<string, number>>();
  results.forEach((result) => {
    Object.entries(result.facets || {}).forEach(([field, values]) => {
      const merged = facets.get(field) || {};
      Object.entries(values as Record<string, number>).forEach(([value, count]) => {
        merged[value] = (merged[value] || 0) + count;
      });
      facets.set(field, merged);
    });
  });

  return {
    ...results[0],
    nbHits,
    hits: hits.slice(page * perPage, (page + 1) * perPage),
    page,
    nbPages: Math.ceil(nbHits / perPage),
    hitsPerPage: perPage,
    facets: Object.fromEntries(facets),
  };
}

function getFacetCasingVariants(attribute: string, value: string): string[] {
  const set = new Set<string>();
  set.add(value);
  if (attribute !== "year") {
    set.add(formatFacetLabel(value));
    set.add(value.toUpperCase());
    set.add(value.toLowerCase());
  }
  return Array.from(set).filter(Boolean);
}

function buildPopularFeatureFilter(
  selectedValues: string[],
  configuredFeatureValues: string[]
): string | undefined {
  const selectedFeatures = Array.from(new Set(selectedValues.map(normalizeFacetValue)));
  if (selectedFeatures.length === 0) return undefined;

  return selectedFeatures
    .map((selectedValue) => {
      const featureValues = new Set([
        ...getFeatureQueryVariants(selectedValue),
        ...configuredFeatureValues.filter((configuredValue) =>
          isFeatureMatch(selectedValue, configuredValue)
        ),
      ]);
      const prefixes = new Set(
        Array.from(featureValues).flatMap((value) => {
          const prefix = value.trim().split(/\s+/)[0];
          return getFacetCasingVariants("popular_features", prefix);
        })
      );
      return `popular_features:[${Array.from(prefixes).map(escapeFilterValue).join(",")}]`;
    })
    .join(" && ");
}

function expandFacetFiltersWithModelVariants(
  facetFilters: FacetFilterEntry[] | undefined
): FacetFilterEntry[] | undefined {
  if (!facetFilters || !Array.isArray(facetFilters)) return facetFilters;
  return facetFilters.map((entry) => {
    if (typeof entry === "string") {
      const colonIdx = entry.indexOf(":");
      if (colonIdx > 0) {
        const attr = entry.slice(0, colonIdx);
        const rawVal = normalizeFacetValue(entry.slice(colonIdx + 1));
        if (attr === "model") {
          const variants = getModelVariants(rawVal);
          if (variants.length > 1) {
            return variants.map((v) => `model:${v}`);
          }
        } else if (
          attr === "exterior_color" ||
          attr === "body_type" ||
          attr === "transmission" ||
          attr === "fuel_type" ||
          attr === "vehicle_type" ||
          attr === "location"
        ) {
          const variants = getFacetCasingVariants(attr, rawVal);
          if (variants.length > 1) {
            return variants.map((v) => `${attr}:${v}`);
          }
        }
      }
      return entry;
    }
    if (Array.isArray(entry)) {
      const expanded: string[] = [];
      let modified = false;
      entry.forEach((item) => {
        if (typeof item === "string") {
          const colonIdx = item.indexOf(":");
          if (colonIdx > 0) {
            const attr = item.slice(0, colonIdx);
            const rawVal = normalizeFacetValue(item.slice(colonIdx + 1));
            if (attr === "model") {
              modified = true;
              const variants = getModelVariants(rawVal);
              variants.forEach((v) => {
                const f = `model:${v}`;
                if (!expanded.includes(f)) expanded.push(f);
              });
              return;
            } else if (
              attr === "exterior_color" ||
              attr === "body_type" ||
              attr === "transmission" ||
              attr === "fuel_type" ||
              attr === "vehicle_type" ||
              attr === "location"
            ) {
              modified = true;
              const variants = getFacetCasingVariants(attr, rawVal);
              variants.forEach((v) => {
                const f = `${attr}:${v}`;
                if (!expanded.includes(f)) expanded.push(f);
              });
              return;
            }
          }
        }
        expanded.push(item);
      });
      return modified ? expanded : entry;
    }
    return entry;
  });
}

function addPopularFeatureAndFilter(
  request: any,
  selectedValues: string[],
  configuredFeatureValues: string[]
) {
  const facetFilters: FacetFilterEntry[] = request?.params?.facetFilters || [];
  const { remaining } = extractFacetAttribute(
    facetFilters,
    "popular_features"
  );
  const featureFilter = buildPopularFeatureFilter(
    selectedValues,
    configuredFeatureValues
  );
  const filters = [request.params?.filters, featureFilter]
    .filter(Boolean)
    .join(" && ");

  return {
    ...request,
    params: {
      ...request.params,
      filters: filters || undefined,
      facetFilters:
        facetFilters.length > 0
          ? expandFacetFiltersWithModelVariants(remaining)
          : request.params?.facetFilters,
    },
  };
}

function wrapSearchClientWithMakeModelFilter(
  searchClient: any,
  configuredFeatureValues: string[]
) {
  const originalSearch = searchClient.search.bind(searchClient);

  searchClient.search = (requests: any[]) => {
    const expandedRequests: any[] = [];
    const groups: Array<{ request: any; start: number; count: number }> = [];

    const selectedFeatureValues = Array.from(
      new Set(
        requests.flatMap((request) => {
          const { values } = extractFacetAttribute(
            request?.params?.facetFilters || [],
            "popular_features"
          );
          return values.map(normalizeFacetValue);
        })
      )
    );
    const processedRequests = requests.map((req) =>
      addPopularFeatureAndFilter(
        req,
        selectedFeatureValues,
        configuredFeatureValues
      )
    );

    processedRequests.forEach((request) => {
      try {
        const branches = getMakeModelBranches(request);
        if (!branches) {
          groups.push({ request, start: expandedRequests.length, count: 1 });
          expandedRequests.push(request);
          return;
        }

        groups.push({ request, start: expandedRequests.length, count: branches.length });
        expandedRequests.push(...branches);
      } catch (error) {
        console.error("[make/model filter] falling back to the original request:", error);
        groups.push({ request, start: expandedRequests.length, count: 1 });
        expandedRequests.push(request);
      }
    });

    return originalSearch(expandedRequests).then((response: any) => {
      const responseResults = Array.isArray(response)
        ? response
        : Array.isArray(response?.results)
          ? response.results
          : [];

      const normalizedResult = {
        ...(Array.isArray(response) ? {} : response),
        results: groups.map((group) =>
          mergeSearchResults(
            responseResults.slice(group.start, group.start + group.count),
            group.request,
            group.count,
          )
        ),
      };

      const hasPopularFeatureRefinement = processedRequests.some((request) =>
        request?.params?.filters?.includes("popular_features:")
      );

      if (process.env.NODE_ENV !== "production" && hasPopularFeatureRefinement) {
        console.debug(
          "[Typesense popular_features facet]",
          JSON.stringify(processedRequests.map((request, index) => ({
            facets: request?.params?.facets,
            facetFilters: request?.params?.facetFilters || [],
            numericFilters: request?.params?.numericFilters || [],
            filters: request?.params?.filters,
            valuesAndCounts:
              normalizedResult.results[index]?.facets?.popular_features || {},
          })))
        );
      }

      return normalizedResult;
    });
  };

  return searchClient;
}

export function getTypesenseClient(config: AppConfig) {
  const typesenseServerConfig = {
    apiKey: config.site.inventory_search_only_key,
    nodes: [{
      host: config.site.typesense_host,
      port: Number(config.site.typesense_port) || 443,
      protocol: config.site.typesense_protocol || "https",
    }],
    connectionTimeoutSeconds: 5,
  };

  const typesenseAdapter = new TypesenseInstantSearchAdapter({
    server: typesenseServerConfig,
    additionalSearchParameters: {
      query_by: "make,model,year_search,trim,vin,stock_no,exterior_color,body_type,vehicle_type,transmission,fuel_type,popular_features",
      num_typos: "0",
      facet_by: "year,make,model,exterior_color,body_type,vehicle_type,transmission,fuel_type,location,price,odometer,popular_features",
      max_facet_values: 100,
      sort_by: "_text_match:desc,created_at:desc",
    },
  });

  const configuredFeatureTags: PopularFeatureTag[] =
    Array.isArray(config.vehicle_default_popular_tags) &&
    config.vehicle_default_popular_tags.length > 0
      ? config.vehicle_default_popular_tags
      : DEFAULT_POPULAR_FEATURE_TAGS;
  const configuredFeatureValues = configuredFeatureTags
    .flatMap((tag) => [tag.value, tag.label])
    .filter((value) => value.length > 0);

  return {
    searchClient: wrapSearchClientWithMakeModelFilter(
      typesenseAdapter.searchClient,
      configuredFeatureValues
    ),
    TYPESENSE_COLLECTION_NAME: config.site.collection,
  };
}