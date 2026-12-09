'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAppConfig } from '@/app/providers';
import {
  POPULAR_MAKES,
  POPULAR_CAR_TYPES,
  getMakeUrl,
  getInventoryUrlByRefinement
} from '@/lib/inventoryUrls';
import { getBlogDomain } from '@/lib/wordpress';

interface SitemapUrl {
  loc: string;
  lastmod: string;
}

interface SitemapLink {
  label: string;
  url: string;
  lastmod?: string;
}

function extractVehicleTitle(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const match = pathname.match(/^\/inventory\/([^/]+)/);

    if (!match) return '';

    const slug = match[1];
    const parts = slug.split('-').filter(Boolean);
    // Remove leading numeric inventory ID while preserving the vehicle year and model numbers
    let titleParts = parts;
    if (parts.length > 1 && /^\d+$/.test(parts[0])) {
      const leadingNumber = Number(parts[0]);
      if (leadingNumber < 1900 || leadingNumber > 2100 || /^\d{4}$/.test(parts[1])) {
        titleParts = parts.slice(1);
      }
    }

    if (!titleParts.length) return '';

    return titleParts
      .map(
        (part) =>
          part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
      )
      .join(' ');
  } catch {
    return '';
  }
}

interface VehicleMeta {
  id?: string | number;
  inventory_id?: string | number;
  year?: string | number;
  make?: string;
  model?: string;
  trim?: string;
}

async function fetchInventoryTrimMap(
  appConfig: ReturnType<typeof useAppConfig>
): Promise<Map<string, VehicleMeta>> {
  const map = new Map<string, VehicleMeta>();
  const host = appConfig?.site?.typesense_host;
  const searchKey = appConfig?.site?.inventory_search_only_key;
  const collection = appConfig?.site?.collection;
  if (!host || !searchKey || !collection) return map;

  const protocol = appConfig.site.typesense_protocol || 'https';
  const port = Number(appConfig.site.typesense_port) || 443;
  const perPage = 250;
  const baseUrl =
    `${protocol}://${host}:${port}/collections/${collection}/documents/search` +
    `?q=*&per_page=${perPage}&include_fields=id,inventory_id,year,make,model,trim`;

  const addDocs = (hits?: Array<{ document?: VehicleMeta }>) => {
    hits?.forEach(({ document }) => {
      if (!document) return;
      if (document.inventory_id != null) {
        map.set(String(document.inventory_id).trim(), document);
      }
      if (document.id != null) {
        map.set(String(document.id).trim(), document);
      }
    });
  };

  try {
    const firstRes = await fetch(`${baseUrl}&page=1`, {
      headers: { 'X-TYPESENSE-API-KEY': searchKey },
    });
    if (!firstRes.ok) return map;
    const firstData = (await firstRes.json()) as {
      found?: number;
      hits?: Array<{ document?: VehicleMeta }>;
    };
    addDocs(firstData.hits);

    const totalFound = Number(firstData.found) || 0;
    const totalPages = Math.min(10, Math.ceil(totalFound / perPage));
    if (totalPages > 1) {
      const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, i) =>
          fetch(`${baseUrl}&page=${i + 2}`, {
            headers: { 'X-TYPESENSE-API-KEY': searchKey },
          }).then((res) =>
            res.ok
              ? (res.json() as Promise<{ hits?: Array<{ document?: VehicleMeta }> }>)
              : null
          )
        )
      );
      rest.forEach((pageData) => addDocs(pageData?.hits));
    }
  } catch (err) {
    console.error('Failed to load vehicle trims for sitemap:', err);
  }

  return map;
}

function extractInventoryId(url: string): string | null {
  try {
    const pathname = new URL(url).pathname;
    const match = pathname.match(/^\/inventory\/([^/]+)/);
    if (!match) return null;
    const parts = match[1].split('-').filter(Boolean);
    if (parts.length > 1 && /^\d+$/.test(parts[0])) {
      const leadingNumber = Number(parts[0]);
      if (leadingNumber < 1900 || leadingNumber > 2100 || /^\d{4}$/.test(parts[1])) {
        return parts[0];
      }
    }
    return null;
  } catch {
    return null;
  }
}

function getInventoryListings(
  urls: SitemapUrl[],
  vehicleMap: Map<string, VehicleMeta>
): SitemapLink[] {
  return urls
    .filter(({ loc }) => {
      try {
        const pathname = new URL(loc).pathname;

        return (
          pathname.startsWith('/inventory/') &&
          pathname !== '/inventory/' &&
          !loc.includes('?')
        );
      } catch {
        return false;
      }
    })
    .map(({ loc, lastmod }) => {
      const inventoryId = extractInventoryId(loc);
      const vehicle = inventoryId ? vehicleMap.get(inventoryId) : undefined;
      const fullTitle = vehicle
        ? [vehicle.year, vehicle.make, vehicle.model, vehicle.trim]
            .map((part) => (part != null ? String(part).trim() : ''))
            .filter(Boolean)
            .join(' ')
        : '';

      return {
        label: fullTitle || extractVehicleTitle(loc),
        url: loc,
        lastmod,
      };
    })
    .filter((item) => item.label)
    .sort((a, b) => a.label.localeCompare(b.label));
}

export default function SitemapPage() {
  const appConfig = useAppConfig();
  const [inventoryListings, setInventoryListings] = useState<SitemapLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [blogDomain, setBlogDomain] = useState('https://blog.cardora.ca');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setBlogDomain(getBlogDomain(window.location.host));
    }
  }, []);

  useEffect(() => {
    const fetchSitemap = async () => {
      try {
        const [response, vehicleMap] = await Promise.all([
          fetch('/api/sitemap', { cache: 'no-store' }),
          fetchInventoryTrimMap(appConfig),
        ]);

        if (!response.ok) {
          throw new Error('Failed to fetch sitemap');
        }

        const data = await response.json();
        const xmlText = data.xml;

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'application/xml');

        if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
          throw new Error('Failed to parse XML');
        }

        const urls: SitemapUrl[] = [];
        const urlElements = xmlDoc.getElementsByTagName('url');

        for (let i = 0; i < urlElements.length; i++) {
          const locElement = urlElements[i].getElementsByTagName('loc')[0];
          const lastmodElement = urlElements[i].getElementsByTagName('lastmod')[0];

          if (locElement?.textContent) {
            urls.push({
              loc: locElement.textContent.trim(),
              lastmod: lastmodElement?.textContent?.trim() || '',
            });
          }
        }

        setInventoryListings(getInventoryListings(urls, vehicleMap));
      } catch (err) {
        console.error('Sitemap error:', err);
        setError(
          err instanceof Error ? err.message : 'Failed to load sitemap'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSitemap();
  }, [appConfig]);

  return (
    <>
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-[1240px] mx-auto px-4 lg:px-0 py-10 md:py-14 lg:mt-18">

          {/* Main H1 Page Heading */}
          <div className="mb-4">
            <h1 className="text-[28px] font-bold text-gray-900">
              Sitemap
            </h1>
          </div>

          <div className="space-y-12">

            {/* Top Inventory Links Section */}
            <section>
              <div className="flex flex-col space-y-3">
                <Link
                  href="/"
                  className="w-fit transition-colors hover:text-gray-600"
                >
                  <h2 className="text-[20px] font-semibold text-gray-900">Home</h2>
                </Link>

                <Link
                  href="/inventory"
                  className="w-fit transition-colors hover:text-gray-600"
                >
                  <h2 className="text-[20px] font-semibold text-gray-900">
                    Find Your Car
                  </h2>
                </Link>

                <Link
                  href="/trade-in-my-car"
                  className="w-fit transition-colors hover:text-gray-600"
                >
                  <h2 className="text-[20px] font-semibold text-gray-900">
                    Sell or Trade In
                  </h2>
                </Link>

                <Link
                  href="/financing"
                  className="w-fit transition-colors hover:text-gray-600"
                >
                  <h2 className="text-[20px] font-semibold text-gray-900">
                    Car Finance
                  </h2>
                </Link>

                <Link
                  href="/payment-calculator"
                  className="w-fit transition-colors hover:text-gray-600"
                >
                  <h2 className="text-[20px] font-semibold text-gray-900">
                    Payment Calculator
                  </h2>
                </Link>

                <Link
                  href="/skip-the-dealership"
                  className="w-fit transition-colors hover:text-gray-600"
                >
                  <h2 className="text-[20px] font-semibold text-gray-900">
                    Skip the Dealership
                  </h2>
                </Link>

                <Link
                  href="/about-us"
                  className="w-fit transition-colors hover:text-gray-600"
                >
                  <h2 className="text-[20px] font-semibold text-gray-900">About Us</h2>
                </Link>

                <a
                  href={blogDomain}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-fit transition-colors hover:text-gray-600"
                >
                  <h2 className="text-[20px] font-semibold text-gray-900">Blog</h2>
                </a>

                <Link
                  href="/contact-us"
                  className="w-fit transition-colors hover:text-gray-600"
                >
                  <h2 className="text-[20px] font-semibold text-gray-900">
                    Contact Us
                  </h2>
                </Link>
              </div>
            </section>

            {/* Shop By Make */}
            <section>
              <h2 className="text-[20px] font-semibold text-gray-900 mb-6">
                Shop by Make
              </h2>

              <div className="flex flex-col space-y-3">
                {POPULAR_MAKES.map((item) => (
                  <Link
                    key={item.make}
                    href={getMakeUrl(item.make, appConfig)}
                    className="text-lg text-brand-green hover:text-green-800 transition-colors w-fit"
                  >
                    <h3 className="font-normal text-lg">{item.label}</h3>
                  </Link>
                ))}
              </div>
            </section>

            {/* Shop By Car Type */}
            <section>
              <h2 className=" text-[20px] font-semibold text-gray-900 mb-6">
                Shop by Car Type
              </h2>

              <div className="flex flex-col space-y-3">
                {POPULAR_CAR_TYPES.map((item) => (
                  <Link
                    key={item.label}
                    href={getInventoryUrlByRefinement('body_type', item.bodyType, appConfig)}
                    className="text-lg text-brand-green hover:text-green-800 transition-colors w-fit"
                  >
                    <h3 className="font-normal text-lg">{item.label}</h3>
                  </Link>
                ))}
              </div>
            </section>

            {/* Shop By Inventory (Formerly Inventory Listings) */}
            <section>
              <h2 className="text-[20px] font-semibold text-gray-900 mb-6">
                Shop by Inventory
              </h2>

              {loading && (
                <p className="text-lg text-gray-600">
                  Loading inventory...
                </p>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 max-w-xl">
                  <p>{error}</p>
                </div>
              )}

              {!loading && !error && inventoryListings.length > 0 && (
                <div className="flex flex-col space-y-3">
                  {inventoryListings.map((item, index) => (
                    <Link
                      key={`${item.url}-${index}`}
                      href={item.url}
                      className="text-lg text-brand-green hover:text-green-800 transition-colors w-fit"
                      title={
                        item.lastmod
                          ? `Updated: ${new Date(item.lastmod).toLocaleDateString()}`
                          : undefined
                      }
                    >
                      <h3 className="font-normal text-lg">{item.label}</h3>
                    </Link>
                  ))}
                </div>
              )}

              {!loading && !error && inventoryListings.length === 0 && (
                <p className="text-lg text-gray-600">
                  No inventory listings found.
                </p>
              )}
            </section>

          </div>
        </div>
      </main>
    </>
  );
}