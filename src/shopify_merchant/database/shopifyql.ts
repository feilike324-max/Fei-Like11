export interface SavedReport {
  id: string;
  title: string;
  query: string;
  createdAt: string;
}

export interface ShopifyQlResult {
  columns: string[];
  rows: any[];
}

export const INITIAL_REPORTS_DATA: SavedReport[] = [
  {
    id: "rep_1",
    title: "Monthly Sales Revenue Breakdown",
    query: "SHOW sum(gross_sales), sum(net_sales) FROM sales GROUP BY month ORDER BY month ASC",
    createdAt: new Date().toISOString()
  },
  {
    id: "rep_2",
    title: "Regional Customer Spending Density",
    query: "SHOW sum(total_sales) FROM customers GROUP BY billing_country ORDER BY sum(total_sales) DESC LIMIT 10",
    createdAt: new Date().toISOString()
  }
];
