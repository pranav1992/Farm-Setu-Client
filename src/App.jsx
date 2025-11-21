import { useEffect, useState } from "react";
import { API } from "./api";
import ClimateTable from "./components/ClimateTable";
import Pagination from "./components/Pagination";

const COLUMN_ORDER = [
  "year",
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
  "annual",
  "win",
  "spr",
  "sum",
  "aut",
];

const API_PATH =
  import.meta.env.VITE_API_PATH || "/api/tmean/northern-ireland/";

function App() {
  const [data, setData] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [nextUrl, setNextUrl] = useState(null);
  const [prevUrl, setPrevUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  const normalizeUrl = (url) => {
    if (!url) return null;

    try {
      const base = new URL(API.defaults.baseURL);
      const target = new URL(url, API.defaults.baseURL);

      // Same origin: return path + search so axios uses base host but the right endpoint
      if (base.origin === target.origin) {
        return `${target.pathname}${target.search}${target.hash}`;
      }

      // Different origin: return absolute URL so axios uses it as-is
      return target.toString();
    } catch {
      // Fallback to original string
      return url;
    }
  };

  const getPageParamsFromUrl = (url) => {
    try {
      const target = new URL(url, API.defaults.baseURL);
      const page = Number(target.searchParams.get("page")) || 1;
      const pageSize = Number(target.searchParams.get("page_size")) || null;
      return { page, pageSize };
    } catch {
      return { page: 1, pageSize: null };
    }
  };

  const buildPageUrl = (page, pageSize) => {
    const target = new URL(API_PATH, API.defaults.baseURL);
    target.searchParams.set("page", page);
    if (pageSize) target.searchParams.set("page_size", pageSize);
    return `${target.pathname}${target.search}`;
  };

  const fetchData = async (url = API_PATH) => {
    try {
      setLoading(true);
      const res = await API.get(url);

      const results = res.data.results || [];
      const rawHeaders = results.length ? Object.keys(results[0]) : [];
      const orderedHeaders = [
        ...COLUMN_ORDER.filter((key) => rawHeaders.includes(key)),
        ...rawHeaders.filter((key) => !COLUMN_ORDER.includes(key)),
      ];

      const { page: requestPage, pageSize: requestedPageSize } =
        getPageParamsFromUrl(url || API.defaults.baseURL);

      const currentPage = res.data.page ?? requestPage ?? 1;
      const pageSize = res.data.page_size ?? requestedPageSize ?? null;
      const totalPages = res.data.total_pages ?? null;
      const computedNext =
        totalPages && currentPage < totalPages
          ? buildPageUrl(currentPage + 1, pageSize)
          : null;
      const computedPrev =
        currentPage > 1 ? buildPageUrl(currentPage - 1, pageSize) : null;

      setData(results);
      setHeaders(orderedHeaders);
      setNextUrl(normalizeUrl(res.data.next ?? computedNext));
      setPrevUrl(normalizeUrl(res.data.previous ?? computedPrev));
    } catch (err) {
      console.error("API fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(); // fetch fresh data on startup
  }, []);

  const handleNavigate = (url) => {
    if (!url) return;
    fetchData(url);
  };

  const hasData = data.length > 0;
  const showFullScreenLoader = loading && !hasData;

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">Northern Ireland - mean air temperature</h1>

      {showFullScreenLoader ? (
        <p className="mt-4 text-xl">Loading...</p>
      ) : hasData ? (
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center z-10">
              <div className="flex items-center gap-2 text-slate-700">
                <span className="h-5 w-5 border-2 border-slate-500 border-t-transparent rounded-full animate-spin" />
                <span>Loading page...</span>
              </div>
            </div>
          )}

          <ClimateTable data={data} headers={headers} />

          <Pagination
            next={nextUrl}
            previous={prevUrl}
            onNavigate={handleNavigate}
            disabled={loading}
          />
        </div>
      ) : (
        <p>No data found.</p>
      )}
    </div>
  );
}

export default App;
