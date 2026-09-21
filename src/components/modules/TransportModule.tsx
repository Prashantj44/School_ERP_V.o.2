import React, { useState, useEffect } from 'react';
import { transportService } from '../../services/transport';
import { Vehicle, TransportRoute } from '../../types';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { PageHeader } from '../common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import {
  Bus,
  MapPin,
  Phone,
  Radio,
  Clock,
  Navigation,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const TransportModule: React.FC = () => {
  const { addToast } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [activeTab, setActiveTab] = useState<'vehicles' | 'routes'>('vehicles');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [vList, rList] = await Promise.all([
      transportService.getVehicles(),
      transportService.getRoutes(),
    ]);
    setVehicles(vList);
    setRoutes(rList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const vehicleColumns: Column<Vehicle>[] = [
    {
      key: 'registration',
      header: 'Vehicle Reg #',
      accessor: (v) => v.registrationNumber,
      className: 'font-mono font-bold text-slate-900 dark:text-white',
    },
    {
      key: 'type',
      header: 'Type & Fuel',
      accessor: (v) => `${v.vehicleType} • ${v.fuelType}`,
      render: (v) => (
        <span className="text-xs text-slate-600 dark:text-slate-300">
          {v.vehicleType} ({v.fuelType})
        </span>
      ),
    },
    {
      key: 'driver',
      header: 'Assigned Driver & Attendant',
      accessor: (v) => v.driverName,
      render: (v) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">
            {v.driverName}
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            {v.driverPhone} (Attendant: {v.assistantName})
          </span>
        </div>
      ),
    },
    {
      key: 'route',
      header: 'Active Route',
      accessor: (v) => v.routeName,
      render: (v) => (
        <span className="font-medium text-blue-600 dark:text-blue-400">
          {v.routeName}
        </span>
      ),
    },
    {
      key: 'capacity',
      header: 'Seating Capacity',
      accessor: (v) => v.capacity,
      render: (v) => (
        <span className="font-bold text-slate-800 dark:text-slate-200">
          {v.capacity} Seats
        </span>
      ),
    },
    {
      key: 'location',
      header: 'Telematics Location',
      accessor: (v) => v.lastUpdatedLocation,
      render: (v) => (
        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span>{v.lastUpdatedLocation}</span>
          {v.currentSpeed !== undefined && (
            <span className="font-mono text-[11px] text-emerald-600 font-bold ml-1">
              ({v.currentSpeed} km/h)
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'GPS Status',
      accessor: (v) => v.status,
      render: (v) => <StatusBadge status={v.status} />,
    },
  ];

  const routeColumns: Column<TransportRoute>[] = [
    {
      key: 'code',
      header: 'Route Code',
      accessor: (r) => r.code,
      className: 'font-mono font-bold text-slate-900 dark:text-white',
    },
    {
      key: 'name',
      header: 'Route Description',
      accessor: (r) => r.name,
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{r.name}</span>
          <span className="text-[11px] text-slate-400">
            {r.startPoint} ➔ {r.endPoint}
          </span>
        </div>
      ),
    },
    {
      key: 'stops',
      header: 'Stops',
      accessor: (r) => r.stopsCount,
      render: (r) => (
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          {r.stopsCount} Stops
        </span>
      ),
    },
    {
      key: 'students',
      header: 'Ridership',
      accessor: (r) => r.totalStudentsAssigned,
      render: (r) => (
        <span className="font-bold text-slate-900 dark:text-white font-mono">
          {r.totalStudentsAssigned} Students
        </span>
      ),
    },
    {
      key: 'schedule',
      header: 'Schedule (Pickup/Drop)',
      accessor: (r) => r.morningPickupTime,
      render: (r) => (
        <span className="text-xs text-slate-600 dark:text-slate-300 font-mono">
          {r.morningPickupTime} / {r.eveningDropTime}
        </span>
      ),
    },
    {
      key: 'bus',
      header: 'Assigned Vehicle',
      accessor: (r) => r.vehicleReg,
      className: 'font-mono text-xs text-blue-600 dark:text-blue-400 font-semibold',
    },
    {
      key: 'status',
      header: 'Schedule Status',
      accessor: (r) => r.status,
      render: (r) => <StatusBadge status={r.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fleet & Transit Logistics"
        subtitle="GPS telematics, student bus manifests, emergency delays, and fleet maintenance."
        breadcrumbs={[
          { label: 'Operations', view: 'transport' },
          { label: 'Fleet Logistics' },
        ]}
        actions={
          <button
            onClick={() => addToast('GPS Refresh', 'Polled live telematics coordinates across all 18 active vehicles.', 'info')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <Radio className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
            <span>Poll GPS Nodes</span>
          </button>
        }
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs sm:text-sm">
        <button
          onClick={() => setActiveTab('vehicles')}
          className={`flex items-center gap-2 px-4 py-2.5 font-semibold border-b-2 transition-colors -mb-px ${
            activeTab === 'vehicles'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Bus className="w-4 h-4" />
          <span>Vehicles & Drivers ({vehicles.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('routes')}
          className={`flex items-center gap-2 px-4 py-2.5 font-semibold border-b-2 transition-colors -mb-px ${
            activeTab === 'routes'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Navigation className="w-4 h-4" />
          <span>Transit Routes ({routes.length})</span>
        </button>
      </div>

      {activeTab === 'vehicles' ? (
        <DataTable
          data={vehicles}
          columns={vehicleColumns}
          keyExtractor={(v) => v.id}
          searchPlaceholder="Search vehicles by registration, driver name, or route..."
          searchKeys={['registrationNumber', 'driverName', 'routeName']}
        />
      ) : (
        <DataTable
          data={routes}
          columns={routeColumns}
          keyExtractor={(r) => r.id}
          searchPlaceholder="Search routes by code or destination..."
          searchKeys={['code', 'name', 'startPoint', 'endPoint']}
        />
      )}
    </div>
  );
};
