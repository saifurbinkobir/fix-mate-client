export type ServiceCategory =
  | "Smartphone"
  | "Laptop & PC"
  | "AC"
  | "Refrigerator"
  | "TV"
  | "Washing Machine"
  | "Electrical";

export type ServiceMode = "Home Visit" | "Shop Drop-off";

export type Service = {
  _id: string;
  title: string;
  category: ServiceCategory;
  description: string;
  image: string;
  basePrice: number;
  estimatedDuration: string;
  serviceMode: ServiceMode;
  serviceArea: string;
  technicianName: string;
  technicianEmail: string;
  approvalStatus: "pending" | "approved" | "rejected";
  isAvailable: boolean;
  createdAt: string;
};

export type TechnicianSummary = {
  name: string;
  image: string;
  area: string;
  bio: string;
};

export type ServiceDetails = Service & {
  technician: TechnicianSummary;
};

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
};

export type BookingStatus =
  | "requested"
  | "accepted"
  | "rejected"
  | "in-progress"
  | "completed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid";

export type Booking = {
  _id: string;
  serviceId: string;
  serviceTitle: string;
  serviceImage: string;
  category: ServiceCategory;
  basePrice: number;
  technicianName: string;
  technicianEmail: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
  status: BookingStatus;
  finalAmount: number;
  paymentStatus: PaymentStatus;
};

export type CreateBookingInput = {
  serviceId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: string;
  preferredDate: string;
  problemDescription: string;
};

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  image: string;
  role: "customer" | "technician" | "admin";
  createdAt: string;
};

// One bar in a dashboard chart: the label under the bar and how many items it has.
export type ChartDataPoint = {
  label: string;
  count: number;
};

export type AdminStats = {
  totalUsers: number;
  totalTechnicians: number;
  pendingServices: number;
  usersByRole: ChartDataPoint[];
  servicesByApproval: ChartDataPoint[];
  bookingsByStatus: ChartDataPoint[];
};
