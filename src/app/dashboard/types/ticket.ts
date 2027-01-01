export type TicketStatus = 'valid' | 'used' | 'cancelled' | 'expired';

export interface TicketCategory {
  id: string;
  name: string;
  description: string | null;
  price: number;
  quantity: number;
  soldCount: number;
  availableCount?: number;
  revenue?: number;
  maxPerUser: number | null;
  saleStart: string | null;
  saleEnd: string | null;
  eventId: string;
  event?: {
    id: string;
    name: string;
    startDate: string | null;
    status: string;
  };
  createdAt?: string;
}

export interface TicketScanLog {
  success: boolean;
  reason: string | null;
  createdAt: string;
  scannedBy: string | null;
}

export interface Ticket {
  id: string;
  code: string;
  qrCodeData: string;
  status: TicketStatus;
  categoryId: string;
  eventId: string;
  paymentId: string | null;
  buyerName: string | null;
  buyerEmail: string | null;
  buyerPhone: string | null;
  scannedAt: string | null;
  scannedBy: string | null;
  createdAt: string;
  category: {
    id: string;
    name: string;
    price: number;
  };
  event: {
    id: string;
    name: string;
    startDate: string | null;
    location: string | null;
    image?: string | null;
    type?: string | null;
  };
  scans?: TicketScanLog[];
}

export interface TicketStats {
  byStatus: Record<string, number>;
  totalRevenue: number;
  byCategory: Array<{
    categoryId: string;
    categoryName: string;
    price: number;
    sold: number;
    revenue: number;
  }>;
}
