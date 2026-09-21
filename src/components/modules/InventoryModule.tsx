import React, { useState } from 'react';
import { PageHeader } from '../common/PageHeader';
import { StatusBadge } from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import {
  Boxes,
  Plus,
  AlertTriangle,
  FileCheck2,
  TrendingDown,
  ShoppingBag,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  stockInHand: number;
  minThreshold: number;
  unitPrice: number;
  vendor: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

const INVENTORY_DATA: InventoryItem[] = [
  { id: '1', sku: 'SKU-SCI-01', name: 'Laboratory Test Tubes (Pack of 50)', category: 'Science Lab', stockInHand: 42, minThreshold: 15, unitPrice: 28, vendor: 'Borosil Glassworks', status: 'in_stock' },
  { id: '2', sku: 'SKU-SCI-02', name: 'Hydrochloric Acid 37% Reagent (5L)', category: 'Science Lab', stockInHand: 3, minThreshold: 5, unitPrice: 65, vendor: 'Merck Chemicals', status: 'low_stock' },
  { id: '3', sku: 'SKU-STA-01', name: 'A4 Printing Paper Cartons (75 GSM)', category: 'Stationery', stockInHand: 18, minThreshold: 20, unitPrice: 34, vendor: 'JK Copier Corp', status: 'low_stock' },
  { id: '4', sku: 'SKU-SPO-01', name: 'FIFA Approved Soccer Balls (Size 5)', category: 'Sports', stockInHand: 24, minThreshold: 10, unitPrice: 42, vendor: 'Cosco Athletics', status: 'in_stock' },
  { id: '5', sku: 'SKU-IT-01', name: 'Cat6 Ethernet Patch Cables (2m)', category: 'IT & Infrastructure', stockInHand: 85, minThreshold: 30, unitPrice: 6, vendor: 'D-Link Networks', status: 'in_stock' },
  { id: '6', sku: 'SKU-MED-01', name: 'Infirmary Antiseptic Liquid (500ml)', category: 'Medical & Infirmary', stockInHand: 14, minThreshold: 8, unitPrice: 12, vendor: 'Dettol Healthcare', status: 'in_stock' },
];

export const InventoryModule: React.FC = () => {
  const { addToast } = useAuth();
  const [items, setItems] = useState<InventoryItem[]>(INVENTORY_DATA);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Campus Inventory & Asset Management"
        subtitle="Manage department inventory, purchase orders, reorder thresholds, and vendor relations."
        breadcrumbs={[
          { label: 'Operations', view: 'inventory' },
          { label: 'Stock Inventory' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => addToast('Purchase Order', 'Automated PO generated for low-stock chemical reagents.', 'success')}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs hover:bg-slate-50 transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-blue-500" />
              <span>Generate PO</span>
            </button>
            <button
              onClick={() => addToast('Stock Entry', 'Cataloged new item into IT supplies repository.', 'info')}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Stock Item</span>
            </button>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Total Tracked SKUs</span>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">186 SKUs</p>
          <p className="text-xs text-slate-400 mt-1">Valuation: $42,850</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <span className="text-[11px] font-bold text-amber-600 uppercase">Low Stock Alerts</span>
          <p className="text-xl sm:text-2xl font-bold text-amber-600 mt-1">2 Items</p>
          <p className="text-xs text-amber-600/80 mt-1">Replenishment recommended</p>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <span className="text-[11px] font-bold text-emerald-600 uppercase">Active Vendors</span>
          <p className="text-xl sm:text-2xl font-bold text-emerald-600 mt-1">14 Vendors</p>
          <p className="text-xs text-slate-400 mt-1">Pre-approved procurement agreements</p>
        </div>
      </div>

      {/* Inventory Container */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Asset Stock Catalog
          </h3>
          <span className="text-xs text-slate-500">{items.length} entries shown</span>
        </div>

        {/* MOBILE CARDS (<sm) */}
        <div className="sm:hidden divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((item) => (
            <div key={item.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                    {item.name}
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400">{item.sku} • {item.category}</span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    item.status === 'in_stock'
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {item.status.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60 text-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">IN HAND</span>
                  <span className={`font-bold font-mono ${item.stockInHand <= item.minThreshold ? 'text-rose-600' : 'text-slate-900 dark:text-white'}`}>
                    {item.stockInHand}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">MIN THRESHOLD</span>
                  <span className="font-mono text-slate-500">{item.minThreshold}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">UNIT PRICE</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono">${item.unitPrice}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                <span>Vendor: <strong className="text-slate-700 dark:text-slate-300">{item.vendor}</strong></span>
                {item.stockInHand <= item.minThreshold && (
                  <button
                    onClick={() => addToast('PO Created', `Reorder triggered for ${item.name}`, 'success')}
                    className="min-h-[36px] inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-bold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Quick Reorder</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* DESKTOP TABLE (sm+) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Item Description</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">In Hand</th>
                <th className="px-4 py-3">Min Threshold</th>
                <th className="px-4 py-3">Unit Price</th>
                <th className="px-4 py-3">Approved Vendor</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono font-bold text-slate-500 text-xs">{item.sku}</td>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{item.name}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {item.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{item.stockInHand}</td>
                  <td className="px-4 py-3 text-slate-500 font-mono">{item.minThreshold}</td>
                  <td className="px-4 py-3 font-medium">${item.unitPrice}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{item.vendor}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.status === 'in_stock'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
