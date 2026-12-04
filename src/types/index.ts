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

export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  image: string;
  role: "customer" | "technician" | "admin";
  createdAt: string;
};

export type AdminStats = {
  totalUsers: number;
  totalTechnicians: number;
  pendingServices: number;
};
