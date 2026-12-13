import { create } from "zustand";
import { CatalogProduct } from "../Screens/Home/Data/Models/Product";

// Fallback local si el backend no responde (debe coincidir con rates.ts del API)
export const TASA_USD_A_BS_DEFAULT = 36.5;
// Multiplicador EUR (promedio oficial), NO conversión FX USD→EUR
export const TASA_USD_A_EUR_DEFAULT = 1014.0;

// Alias de compatibilidad: preferir tasas del store (seleccionarTasa*)
export const TASA_USD_A_BS = TASA_USD_A_BS_DEFAULT;
export const TASA_USD_A_EUR = TASA_USD_A_EUR_DEFAULT;

export interface CurrencyRates {
  usdToBs: number;
  usdToEur: number;
  fuente: string;
  actualizadoEn: string;
}

export interface ItemCarrito {
  producto: CatalogProduct;
  cantidad: number;
}

interface CartState {
  items: ItemCarrito[];
  carritoAbierto: boolean;
  // Tasas alineadas al backend (GET /sales/rates); fallback a constantes
  tasaUsdABs: number;
  tasaUsdAEur: number;
  fuenteTasas: string;
  tasasActualizadasEn: string | null;
  abrirCarrito: () => void;
  cerrarCarrito: () => void;
  agregarAlCarrito: (producto: CatalogProduct) => void;
  quitarDelCarrito: (codigo: string) => void;
  vaciarCarrito: () => void;
  // Actualiza tasas desde el endpoint del backend
  setTasas: (tasas: CurrencyRates) => void;
  // Helpers de lectura (no suscribirse a estas funciones en componentes;
  // preferir selectores sobre items/tasas para re-render reactivo)
  totalUSD: () => number;
  totalBs: () => number;
  totalEUR: () => number;
  cantidadTotal: () => number;
  cantidadDeProducto: (codigo: string) => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  carritoAbierto: false,
  tasaUsdABs: TASA_USD_A_BS_DEFAULT,
  tasaUsdAEur: TASA_USD_A_EUR_DEFAULT,
  fuenteTasas: "constante",
  tasasActualizadasEn: null,

  abrirCarrito: () => set({ carritoAbierto: true }),
  cerrarCarrito: () => set({ carritoAbierto: false }),

  // Agrega 1 unidad; si ya está, incrementa hasta el stock disponible
  agregarAlCarrito: (producto) => {
    set((estado) => {
      const existente = estado.items.find(
        (item) => item.producto.codigo === producto.codigo,
      );
      if (existente) {
        if (existente.cantidad >= producto.stock) {
          return estado;
        }
        return {
          items: estado.items.map((item) =>
            item.producto.codigo === producto.codigo
              ? { ...item, cantidad: item.cantidad + 1, producto }
              : item,
          ),
        };
      }
      return {
        items: [...estado.items, { producto, cantidad: 1 }],
      };
    });
  },

  quitarDelCarrito: (codigo) => {
    set((estado) => ({
      items: estado.items.filter((item) => item.producto.codigo !== codigo),
    }));
  },

  vaciarCarrito: () => set({ items: [] }),

  // Sincroniza con GET /sales/rates para que carrito y checkout usen la misma fuente
  setTasas: (tasas) =>
    set({
      tasaUsdABs:
        Number.isFinite(tasas.usdToBs) && tasas.usdToBs > 0
          ? tasas.usdToBs
          : TASA_USD_A_BS_DEFAULT,
      tasaUsdAEur:
        Number.isFinite(tasas.usdToEur) && tasas.usdToEur > 0
          ? tasas.usdToEur
          : TASA_USD_A_EUR_DEFAULT,
      fuenteTasas: tasas.fuente || "constante",
      tasasActualizadasEn: tasas.actualizadoEn || null,
    }),

  totalUSD: () =>
    get().items.reduce(
      (suma, item) => suma + item.producto.precioUSD * item.cantidad,
      0,
    ),

  totalBs: () => get().totalUSD() * get().tasaUsdABs,

  totalEUR: () => get().totalUSD() * get().tasaUsdAEur,

  cantidadTotal: () =>
    get().items.reduce((suma, item) => suma + item.cantidad, 0),

  cantidadDeProducto: (codigo) => {
    const item = get().items.find((i) => i.producto.codigo === codigo);
    return item?.cantidad ?? 0;
  },
}));

// Selectores reactivos: Zustand re-renderiza cuando cambia el valor derivado
export const seleccionarCantidadItems = (estado: CartState): number =>
  estado.items.reduce((suma, item) => suma + item.cantidad, 0);

export const seleccionarTotalUSD = (estado: CartState): number =>
  estado.items.reduce(
    (suma, item) => suma + item.producto.precioUSD * item.cantidad,
    0,
  );

export const seleccionarTasaUsdABs = (estado: CartState): number =>
  estado.tasaUsdABs;

export const seleccionarTasaUsdAEur = (estado: CartState): number =>
  estado.tasaUsdAEur;

export const seleccionarCantidadProducto =
  (codigo: string) =>
  (estado: CartState): number => {
    const item = estado.items.find((i) => i.producto.codigo === codigo);
    return item?.cantidad ?? 0;
  };
