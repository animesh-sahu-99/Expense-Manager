export interface Expense {
    id: number;
    date: string;
    amount: number;
    vendorName: string;
    description: string;
    category: string;
    anomaly: boolean;
    createdAt: string;
}

export interface ExpenseRequest {
    date: string;
    amount: number;
    vendorName: string;
    description: string;
}

export interface VendorMapping {
    id: number;
    vendorName: string;
    category: string;
}

export interface VendorSpend {
    vendorName: string;
    totalSpend: number;
}

export interface DashboardData {
    monthlyTotalsByCategory: Record<string, number>;
    topVendors: VendorSpend[];
    anomalyCount: number;
    anomalies: Expense[];
}
