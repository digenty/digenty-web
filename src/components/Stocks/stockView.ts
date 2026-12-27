import { StockStatus } from "@/api/stock";
import { StockBranchEntry, StockDetailResponse } from "./StockDetails/type";

// The stock detail endpoint keeps quantity, price and branch per branch for some items and at the top level for others,
// so every screen reads them through these helpers instead of trusting one field.

export const extractStock = (resp: unknown): StockDetailResponse | null => {
  if (!resp || typeof resp !== "object") return null;
  const r = resp as { data?: StockDetailResponse } & StockDetailResponse;
  if (r.data && typeof r.data === "object" && "id" in r.data) return r.data as StockDetailResponse;
  if ("id" in r) return r as StockDetailResponse;
  return null;
};

export const getStockBranchEntries = (stock?: StockDetailResponse | null): StockBranchEntry[] => {
  const entries = stock?.branchStocks?.length ? stock.branchStocks : stock?.branches;
  return Array.isArray(entries) ? entries : [];
};

export const getStockQuantity = (stock?: StockDetailResponse | null): number => {
  if (!stock) return 0;
  const own = stock.totalQuantity ?? stock.quantity;
  if (own) return own;
  return getStockBranchEntries(stock).reduce((sum, entry) => sum + (entry.quantity ?? 0), 0);
};

const firstPositive = (...values: (number | null | undefined)[]) => values.find(value => !!value && Number(value) > 0);

export const getStockPrice = (stock?: StockDetailResponse | null): number =>
  Number(firstPositive(stock?.price, ...getStockBranchEntries(stock).map(entry => entry.price ?? entry.amount)) ?? 0);

export const getStockCostPrice = (stock?: StockDetailResponse | null): number =>
  Number(firstPositive(stock?.costPrice, ...getStockBranchEntries(stock).map(entry => entry.costPrice)) ?? 0);

export const getStockBranchIds = (stock?: StockDetailResponse | null): number[] => {
  const own = stock?.branchId ?? stock?.branch?.id;
  if (own) return [own];
  return [...new Set(getStockBranchEntries(stock).map(entry => entry.branchId ?? entry.branch?.id))].filter((id): id is number => !!id);
};

/** An item with nothing left is out of stock, whatever status it was saved with. */
export const resolveStockStatus = (status?: string | null, quantity?: number | null): StockStatus | string =>
  typeof quantity === "number" && quantity <= 0 ? "OUT_OF_STOCK" : status || "IN_STOCK";
