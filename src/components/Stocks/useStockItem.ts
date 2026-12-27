import { StockInvoiceItem } from "@/api/stock";
import { useGetStockById, useSearchStocks } from "@/hooks/queryHooks/useStock";
import { useMemo } from "react";
import { extractStock, getStockBranchIds, getStockPrice } from "./stockView";

/**
 * One stock item for its page and edit form. The detail endpoint can answer with a price of 0 for an item the stock list has a
 * price for, so when that happens the price comes from the list.
 */
export const useStockItem = (stockId?: number) => {
  const { data, isLoading } = useGetStockById(stockId);
  const detail = useMemo(() => extractStock(data), [data]);
  const priceMissing = !!detail && getStockPrice(detail) === 0;

  const { data: list, isLoading: loadingList } = useSearchStocks(
    { branchId: getStockBranchIds(detail)[0], search: detail?.name ?? detail?.itemName ?? "", page: 0, size: 50 },
    priceMissing,
  );

  const stock = useMemo(() => {
    if (!detail || !priceMissing) return detail;
    const listed = (list as { content?: StockInvoiceItem[]; data?: { content?: StockInvoiceItem[] } } | undefined) ?? {};
    const match = (listed.content ?? listed.data?.content ?? []).find(item => item.id === detail.id);
    return match?.price ? { ...detail, price: match.price } : detail;
  }, [detail, priceMissing, list]);

  return { stock, isLoading: isLoading || (priceMissing && loadingList) };
};
