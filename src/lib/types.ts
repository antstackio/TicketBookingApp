export interface ParkingSession {
  id: string;
  vehicleNumber: string;
  vehicleType: "car" | "bike";
  entryTime: string;
  exitTime: string | null;
  location: string | null;
  duration: number | null;
  totalCost: number | null;
  ratePerHour: number;
  status: "active" | "completed" | "paid";
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalActive: number;
  activeCars: number;
  activeBikes: number;
  completedToday: number;
  todayRevenue: number;
  totalRevenue: number;
}
