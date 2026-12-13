import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { CatalogProduct } from "../Data/Models/Product";
import { CurrencyRates, useCartStore } from "../../../Store/CartStore";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export interface CheckoutItemRequest {
  productId: number;
  cantidad: number;
}

export interface CheckoutRequest {
  clienteId: number;
  items: CheckoutItemRequest[];
}

export interface SaleResponse {
  id: number;
  clienteId: number;
  nombreCliente: string;
  totalUSD: number;
  totalBs: number;
  totalEUR: number;
  fecha: string;
  items: Array<{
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
  }>;
}

// ViewModel del home de cliente: catálogo + filtros + checkout
export function useHomeClientViewModel() {
  const [productos, setProductos] = useState<CatalogProduct[]>([]);
  const [categorias, setCategorias] = useState<string[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState("");
  const [precioMin, setPrecioMin] = useState("0");
  const [precioMax, setPrecioMax] = useState("");
  const [cargandoCatalogo, setCargandoCatalogo] = useState(false);
  const [errorCatalogo, setErrorCatalogo] = useState<string | null>(null);
  const [pagando, setPagando] = useState(false);
  const [errorPago, setErrorPago] = useState<string | null>(null);

  // Evita que respuestas viejas pisen resultados nuevos al filtrar rápido
  const peticionActual = useRef(0);

  const cargarCategorias = useCallback(async () => {
    try {
      const respuesta = await axios.get<string[]>(`${API_URL}/products/categories`);
      setCategorias(respuesta.data ?? []);
    } catch (error) {
      console.log("[HomeClient] Error al cargar categorias:", error);
    }
  }, []);

  // Sincroniza tasas del backend con el carrito (misma fuente que checkout/reportes)
  const cargarTasas = useCallback(async () => {
    try {
      const respuesta = await axios.get<CurrencyRates>(`${API_URL}/sales/rates`);
      if (respuesta.data) {
        useCartStore.getState().setTasas(respuesta.data);
      }
    } catch (error) {
      // Si falla, el store mantiene el fallback local
      console.log("[HomeClient] Error al cargar tasas:", error);
    }
  }, []);

  const cargarCatalogo = useCallback(async () => {
    const idPeticion = ++peticionActual.current;
    setCargandoCatalogo(true);
    setErrorCatalogo(null);

    try {
      const params: Record<string, string | number> = {};
      const minimo = Number(precioMin);
      params.precioMin = Number.isFinite(minimo) && minimo >= 0 ? minimo : 0;

      if (categoriaSeleccionada.trim() !== "") {
        params.categoria = categoriaSeleccionada.trim();
      }

      if (precioMax.trim() !== "") {
        const maximo = Number(precioMax);
        if (Number.isFinite(maximo) && maximo >= 0) {
          params.precioMax = maximo;
        }
      }

      const respuesta = await axios.get<CatalogProduct[]>(
        `${API_URL}/products/catalog`,
        { params },
      );

      if (idPeticion === peticionActual.current) {
        setProductos(respuesta.data ?? []);
      }
    } catch (error: any) {
      if (idPeticion === peticionActual.current) {
        console.log("[HomeClient] Error al cargar catalogo:", error?.message);
        setErrorCatalogo("No se pudo cargar el catalogo");
        setProductos([]);
      }
    } finally {
      if (idPeticion === peticionActual.current) {
        setCargandoCatalogo(false);
      }
    }
  }, [categoriaSeleccionada, precioMin, precioMax]);

  // Envía el carrito completo al backend para crear la venta y bajar stock
  const pagarCarrito = useCallback(
    async (
      clienteId: number,
      items: CheckoutItemRequest[],
    ): Promise<SaleResponse | null> => {
      if (!clienteId || items.length === 0) {
        setErrorPago("El carrito esta vacio");
        return null;
      }

      setPagando(true);
      setErrorPago(null);

      try {
        const body: CheckoutRequest = { clienteId, items };
        const respuesta = await axios.post<SaleResponse>(
          `${API_URL}/sales/checkout`,
          body,
        );
        // Refresca catálogo para reflejar el stock nuevo
        await cargarCatalogo();
        await cargarCategorias();
        return respuesta.data;
      } catch (error: any) {
        const mensaje =
          error?.response?.data?.message ||
          error?.message ||
          "No se pudo completar el pago";
        console.log("[HomeClient] Error al pagar:", mensaje);
        setErrorPago(
          Array.isArray(mensaje) ? mensaje.join(", ") : String(mensaje),
        );
        return null;
      } finally {
        setPagando(false);
      }
    },
    [cargarCatalogo, cargarCategorias],
  );

  // Recarga el catálogo en tiempo real cuando cambian los filtros
  useEffect(() => {
    const temporizador = setTimeout(() => {
      cargarCatalogo();
    }, 250);
    return () => clearTimeout(temporizador);
  }, [cargarCatalogo]);

  return {
    productos,
    categorias,
    categoriaSeleccionada,
    precioMin,
    precioMax,
    cargandoCatalogo,
    errorCatalogo,
    pagando,
    errorPago,
    setCategoriaSeleccionada,
    setPrecioMin,
    setPrecioMax,
    setErrorPago,
    cargarCatalogo,
    cargarCategorias,
    cargarTasas,
    pagarCarrito,
  };
}
