import axios from 'axios';
import { Expense, ExpenseRequest, DashboardData, VendorMapping } from '../types';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

export const expenseApi = {
    getAll: () => api.get<Expense[]>('/expenses').then(res => res.data),

    create: (data: ExpenseRequest) =>
        api.post<Expense>('/expenses', data).then(res => res.data),

    uploadCsv: (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return api
            .post<Expense[]>('/expenses/upload-csv', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
            .then(res => res.data);
    },

    getAnomalies: () =>
        api.get<Expense[]>('/expenses/anomalies').then(res => res.data),

    getDashboard: (month: number, year: number) =>
        api
            .get<DashboardData>('/dashboard', { params: { month, year } })
            .then(res => res.data),
};

export const vendorApi = {
    getAll: () =>
        api.get<VendorMapping[]>('/vendor-mappings').then(res => res.data),

    create: (data: { vendorName: string; category: string }) =>
        api.post<VendorMapping>('/vendor-mappings', data).then(res => res.data),

    delete: (id: number) =>
        api.delete(`/vendor-mappings/${id}`).then(res => res.data),
};
