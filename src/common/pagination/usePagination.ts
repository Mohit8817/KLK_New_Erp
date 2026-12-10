import { useCallback, useMemo, useRef, useState } from 'react';

export interface UsePaginationOptions<T> {
  data?: T[];
  initialPageSize?: number;
  initialPage?: number;
}

/**
 * Universal pagination hook identical to the logic in Grid.js table.
 * Supports both:
 *   usePagination({ data: items, initialPageSize: 10 })
 * and
 *   usePagination(items, { initialPageSize: 10 })
 */
export function usePagination<T>(
  optionsOrData: UsePaginationOptions<T> | T[] = [],
  legacyOpts?: { initialPageSize?: number; initialPage?: number }
) {
  let rawData: T[] = [];
  let defaultPageSize = 8;
  let defaultPage = 1;

  if (Array.isArray(optionsOrData)) {
    rawData = optionsOrData;
    if (legacyOpts?.initialPageSize) defaultPageSize = legacyOpts.initialPageSize;
    if (legacyOpts?.initialPage) defaultPage = legacyOpts.initialPage;
  } else if (optionsOrData && typeof optionsOrData === 'object') {
    rawData = Array.isArray(optionsOrData.data) ? optionsOrData.data : [];
    if (optionsOrData.initialPageSize) defaultPageSize = optionsOrData.initialPageSize;
    if (optionsOrData.initialPage) defaultPage = optionsOrData.initialPage;
  }

  const [page, setPage] = useState(defaultPage);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const data = Array.isArray(rawData) ? rawData : [];
  const totalItems = data.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const curPage = Math.max(1, Math.min(page, totalPages));

  const totalPagesRef = useRef(totalPages);
  totalPagesRef.current = totalPages;

  const start = (curPage - 1) * pageSize;
  const paged = useMemo(() => data.slice(start, start + pageSize), [data, start, pageSize]);
  const rangeStart = totalItems ? start + 1 : 0;
  const rangeEnd = Math.min(curPage * pageSize, totalItems);
  const pageList = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(Math.max(1, Math.min(newPage, totalPagesRef.current)));
  }, []);

  const handlePageSizeChange = useCallback((newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  }, []);

  const nextPage = useCallback(() => {
    setPage((prev) => Math.max(1, Math.min(prev + 1, totalPagesRef.current)));
  }, []);

  const prevPage = useCallback(() => {
    setPage((prev) => Math.max(1, Math.min(prev - 1, totalPagesRef.current)));
  }, []);

  return {
    // Exact Grid.js names
    paged,
    curPage,
    totalPages,
    rangeStart,
    rangeEnd,
    pageList,
    page: curPage,
    pageSize,
    totalItems,
    total: totalItems,
    totalRecords: totalItems,
    setPage: handlePageChange,
    setPageSize: handlePageSizeChange,
    nextPage,
    prevPage,
    canNext: curPage < totalPages,
    canPrev: curPage > 1,

    // Compatibility aliases
    pagedItems: paged,
    paginatedItems: paged,
    pageItems: paged,
    startIndex: start,
    paginatedData: paged,
    currentPage: curPage,
    setCurrentPage: handlePageChange,
    from: rangeStart,
    to: rangeEnd,
  };
}

export default usePagination;
