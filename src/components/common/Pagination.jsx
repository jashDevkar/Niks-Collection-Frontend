import ReactPaginateModule from "react-paginate";
import { ChevronLeft, ChevronRight } from "lucide-react";

// react-paginate is published only as CommonJS: the dev server hands over the component,
// the production build hands over { default: component }. Take whichever arrived.
const ReactPaginate = ReactPaginateModule.default ?? ReactPaginateModule;

const PAGE_SIZES = [10, 20, 50];

const cell = "grid h-8 min-w-8 cursor-pointer place-items-center rounded-full px-2 text-sm tabular-nums transition-colors select-none";

// The bar under a list: "Showing 21–40 of 63 products", rows per page (when onLimitChange is given), and page numbers.
// `pagination` is the server's { page, limit, total, totalPages }. Pages are counted from 1.
export default function Pagination({ pagination, onPageChange, onLimitChange, noun = ["item", "items"], busy = false, className = "mt-4" }) {
  const { page, limit, total, totalPages } = pagination;
  const from = total ? (page - 1) * limit + 1 : 0;
  const to = Math.min(total, page * limit);
  const sizes = PAGE_SIZES.includes(limit) ? PAGE_SIZES : [...PAGE_SIZES, limit].sort((a, b) => a - b);

  return (
    <nav
      aria-label={`${noun[1][0].toUpperCase()}${noun[1].slice(1)} pages`}
      className={`${className} flex flex-col gap-2 rounded-2xl border border-line bg-white px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:px-5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-ink-soft sm:justify-start">
        <p aria-live="polite">
          <span className="hidden sm:inline">Showing </span>
          <span className="font-medium text-ink tabular-nums">{from}–{to}</span> of{" "}
          <span className="font-medium text-ink tabular-nums">{total}</span> {total === 1 ? noun[0] : noun[1]}
        </p>
        {onLimitChange && (
          <label className="flex items-center gap-2">
            <span className="sm:hidden">Per page</span>
            <span className="hidden sm:inline">Rows per page</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="h-8 rounded-full border border-line bg-white pl-3 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
            >
              {sizes.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <ReactPaginate
        pageCount={totalPages}
        forcePage={Math.min(page, totalPages) - 1}
        onPageChange={({ selected }) => selected + 1 !== page && onPageChange(selected + 1)}
        pageRangeDisplayed={3}
        marginPagesDisplayed={1}
        breakLabel="…"
        previousLabel={<ChevronLeft className="h-4 w-4" aria-hidden="true" />}
        nextLabel={<ChevronRight className="h-4 w-4" aria-hidden="true" />}
        previousAriaLabel="Previous page"
        nextAriaLabel="Next page"
        ariaLabelBuilder={(n, selected) => (selected ? `Page ${n}, current page` : `Page ${n}`)}
        className={`flex items-center justify-center gap-1 ${busy ? "opacity-70" : ""}`}
        pageLinkClassName={`${cell} text-ink hover:bg-surface`}
        activeLinkClassName="!bg-ink !text-white hover:!bg-ink"
        previousLinkClassName={`${cell} border border-line text-ink hover:bg-surface`}
        nextLinkClassName={`${cell} border border-line text-ink hover:bg-surface`}
        disabledLinkClassName="!cursor-default opacity-35 hover:!bg-transparent"
        breakLinkClassName={`${cell} text-ink-soft hover:bg-surface`}
      />
    </nav>
  );
}
