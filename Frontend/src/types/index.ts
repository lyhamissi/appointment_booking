export interface Service {
  id: string;
  name: string;
  slug: string;
  description: string;
  duration: number;
  price: string | number;
  isActive: boolean;
}

export interface Customer { id: string; fullName: string; email: string; phone: string; appointmentCount?: number; createdAt: string; }

export interface Appointment {
  id: string;
  customerId: string;
  serviceId: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
  notes: string | null;
  customer?: Customer;
  service?: Service;
}

export interface Slot { start: string; end: string; available: boolean; }

export interface Enquiry { id: string; name: string; email: string; subject: string; message: string; status: string; createdAt: string; }

export interface ApiResponse<T> { success: boolean; message?: string; data: T; error?: { message: string; code?: string }; }
