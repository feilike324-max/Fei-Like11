import { SavedReport, ShopifyQlResult, INITIAL_REPORTS_DATA } from '../database/shopifyql';

export class ShopifyQlService {
  static getSavedReports(): SavedReport[] {
    const saved = localStorage.getItem('shopify_local_shopifyql_reports');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return INITIAL_REPORTS_DATA;
  }

  static saveReports(reports: SavedReport[]): void {
    localStorage.setItem('shopify_local_shopifyql_reports', JSON.stringify(reports));
  }

  static executeQuery(query: string): ShopifyQlResult {
    const normalized = query.toUpperCase();
    if (normalized.includes('COUNT') || normalized.includes('CUSTOMER') || normalized.includes('COUNTRY')) {
      return {
        columns: ['Country / Region', 'Active Customers', 'Total Spent (EUR)', 'Orders Conversion'],
        rows: [
          ['Italy (IT)', 142, 9284.50, '3.2%'],
          ['France (FR)', 89, 4420.00, '2.8%'],
          ['Germany (DE)', 64, 3810.00, '2.1%'],
          ['China (CN)', 45, 5200.00, '4.5%'],
          ['United States (US)', 112, 11500.00, '3.1%']
        ]
      };
    }

    // Default to monthly sales trend result
    return {
      columns: ['Month', 'Gross Sales (EUR)', 'Net Sales (EUR)', 'Orders Placed', 'Refund Rate'],
      rows: [
        ['Jan 2026', 15000, 14200, 75, '0.8%'],
        ['Feb 2026', 18500, 17900, 92, '1.2%'],
        ['Mar 2026', 22100, 21500, 110, '0.5%'],
        ['Apr 2026', 29000, 27400, 145, '1.8%'],
        ['May 2026', 34200, 33100, 172, '0.9%'],
        ['Jun 2026', 42000, 40150, 210, '1.1%']
      ]
    };
  }
}
