import { InventoryItem } from '../types';
import { INITIAL_INVENTORY } from './mockData';

let inventoryStore = [...INITIAL_INVENTORY];

export const inventoryService = {
  async getItems(category?: string, search?: string): Promise<InventoryItem[]> {
    let list = [...inventoryStore];
    if (category && category !== 'All') {
      list = list.filter((i) => i.category === category);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((i) => i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q));
    }
    return list;
  },

  async updateStock(id: string, delta: number): Promise<InventoryItem | null> {
    const item = inventoryStore.find((i) => i.id === id);
    if (!item) return null;
    item.currentStock = Math.max(0, item.currentStock + delta);
    if (item.currentStock === 0) item.status = 'out_of_stock';
    else if (item.currentStock <= item.reorderLevel) item.status = 'low_stock';
    else item.status = 'in_stock';
    return item;
  },

  async getInventoryMetrics() {
    const totalItems = inventoryStore.length;
    const lowStockCount = inventoryStore.filter((i) => i.status === 'low_stock' || i.status === 'out_of_stock').length;
    const totalValuation = inventoryStore.reduce((sum, i) => sum + i.currentStock * i.unitPrice, 0);

    return {
      totalItems,
      lowStockCount,
      totalValuation,
      pendingPurchaseOrders: 3,
      recentVendorsCount: 14,
    };
  },
};
