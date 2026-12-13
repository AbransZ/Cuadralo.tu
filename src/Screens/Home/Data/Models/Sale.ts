// Modelos tipados de ventas / reportes (alineados al backend sales)

export interface SaleItemResponse {
  id: number;
  productId: number;
  nombreProducto: string;
  cantidad: number;
  precioUnitarioUSD: number;
  subtotalUSD: number;
  vendedorId: number | null;
  nombreVendedor: string;
  adminId: number | null;
  nombreAdmin: string;
}

export interface SaleResponse {
  id: number;
  clienteId: number;
  nombreCliente: string;
  totalUSD: number;
  totalBs: number;
  totalEUR: number;
  fecha: string;
  items: SaleItemResponse[];
}

export interface VendorSalesSummary {
  vendedorId: number;
  nombreVendedor: string;
  totalVentas: number;
  totalUSD: number;
  totalBs: number;
  totalEUR: number;
}

export interface AdminSalesReport {
  totalVentas: number;
  totalUSD: number;
  totalBs: number;
  totalEUR: number;
  ventas: SaleResponse[];
  porVendedor: VendorSalesSummary[];
}
