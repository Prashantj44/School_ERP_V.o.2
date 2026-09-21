import { Vehicle, TransportRoute } from '../types';
import { INITIAL_VEHICLES, INITIAL_ROUTES } from './mockData';

let vehiclesStore = [...INITIAL_VEHICLES];
let routesStore = [...INITIAL_ROUTES];

export const transportService = {
  async getVehicles(): Promise<Vehicle[]> {
    return [...vehiclesStore];
  },

  async getRoutes(): Promise<TransportRoute[]> {
    return [...routesStore];
  },

  async getTransportMetrics() {
    const totalVehicles = vehiclesStore.length;
    const activeVehicles = vehiclesStore.filter((v) => v.status === 'active').length;
    const studentsUsingTransport = routesStore.reduce((sum, r) => sum + r.totalStudentsAssigned, 0);
    const activeRoutes = routesStore.length;
    const delayedCount = routesStore.filter((r) => r.status === 'delayed').length;

    return {
      totalVehicles,
      activeVehicles,
      maintenanceVehicles: totalVehicles - activeVehicles,
      activeRoutes,
      studentsUsingTransport,
      delayedRoutes: delayedCount,
      onScheduleRate: 92.5,
      alerts: [
        { id: 'al-1', route: 'Route 1 (East Corridor)', issue: 'Traffic gridlock at Whitefield Outer Circle; delayed by 12 mins', severity: 'warning' },
        { id: 'al-2', route: 'Route 6 (South Suburbs)', issue: 'Routine oil & filter replacement scheduled for Saturday', severity: 'info' },
      ],
    };
  },
};
