import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { Product } from "../Data/Models/Product";
import { SaleResponse } from "../Data/Models/Sale";
import { useAuthStore } from "../../../Store/AuthStore";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

interface InfoAdmin {
  nombre: string;
  correo: string;
  usuario: string;
}

export interface ProductoPersistible {
  nombre: string;
  descripcion: string;
  categoria: string;
  stock: number;
  precioUSD: number;
}

export function useHomeUserViewModel() {
  const usuarioActual = useAuthStore((authState) => authState.user);
  const [activeSection, setActiveSection] = useState<"dashboard" | "products">("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [infoAdmin, setInfoAdmin] = useState<InfoAdmin | null>(null);
  const [cargandoProductos, setCargandoProductos] = useState(false);
  const [guardandoProducto, setGuardandoProducto] = useState(false);
  const [errorProductos, setErrorProductos] = useState<string | null>(null);
  const [mensajeProducto, setMensajeProducto] = useState<string | null>(null);
  // Historial de ventas del vendedor (Fase 5)
  const [misVentas, setMisVentas] = useState<SaleResponse[]>([]);
  const [cargandoVentas, setCargandoVentas] = useState(false);
  const [errorVentas, setErrorVentas] = useState<string | null>(null);

  const cargarInfoAdmin = useCallback(async () => {
    if (!usuarioActual?.id) return;
    try {
      const respuestaInfoAdmin = await axios.get<InfoAdmin>(
        `${API_URL}/auth/users/${usuarioActual.id}/admin-info`
      );
      setInfoAdmin(respuestaInfoAdmin.data);
    } catch (errorCargaAdmin) {
      console.log("[HomeUser] No se pudo cargar info del admin:", errorCargaAdmin);
    }
  }, [usuarioActual?.id]);

  const cargarProductos = useCallback(async () => {
    if (!usuarioActual?.id) return;
    try {
      setCargandoProductos(true);
      setErrorProductos(null);
      const respuestaProductos = await axios.get<Product[]>(
        `${API_URL}/products/user/${usuarioActual.id}`
      );
      setProducts(respuestaProductos.data);
    } catch (errorCargaProductos: any) {
      console.log("[HomeUser] Error al cargar productos:", errorCargaProductos.message);
      setErrorProductos("No se pudieron cargar los productos");
    } finally {
      setCargandoProductos(false);
    }
  }, [usuarioActual?.id]);

  useEffect(() => {
    cargarInfoAdmin();
    cargarProductos();
  }, [cargarInfoAdmin, cargarProductos]);

  const crearProducto = useCallback(async (datos: ProductoPersistible) => {
    if (!usuarioActual?.id) return false;
    try {
      setGuardandoProducto(true);
      setErrorProductos(null);
      setMensajeProducto(null);
      await axios.post(`${API_URL}/products/create`, {
        ...datos,
        userId: usuarioActual.id,
      });
      await cargarProductos();
      setMensajeProducto("Producto agregado exitosamente");
      return true;
    } catch (errorCrearProducto: any) {
      console.log("[HomeUser] Error al crear producto:", errorCrearProducto.message);
      setErrorProductos(
        errorCrearProducto.response?.data?.message ||
          "No se pudo agregar el producto"
      );
      return false;
    } finally {
      setGuardandoProducto(false);
    }
  }, [usuarioActual?.id, cargarProductos]);

  const actualizarProducto = useCallback(async (codigo: string, datos: ProductoPersistible) => {
    try {
      setGuardandoProducto(true);
      setErrorProductos(null);
      setMensajeProducto(null);
      await axios.patch(`${API_URL}/products/${Number(codigo)}`, datos);
      await cargarProductos();
      setMensajeProducto("Producto actualizado exitosamente");
      return true;
    } catch (errorActualizarProducto: any) {
      console.log("[HomeUser] Error al actualizar producto:", errorActualizarProducto.message);
      setErrorProductos(
        errorActualizarProducto.response?.data?.message ||
          "No se pudo actualizar el producto"
      );
      return false;
    } finally {
      setGuardandoProducto(false);
    }
  }, [cargarProductos]);

  const venderProducto = useCallback(async (codigo: string, cantidad: number) => {
    try {
      setGuardandoProducto(true);
      setErrorProductos(null);
      setMensajeProducto(null);
      await axios.patch(`${API_URL}/products/${Number(codigo)}/sell`, { cantidad });
      await cargarProductos();
      setMensajeProducto("Venta registrada exitosamente");
      return true;
    } catch (errorVenderProducto: any) {
      console.log("[HomeUser] Error al vender producto:", errorVenderProducto.message);
      setErrorProductos(
        errorVenderProducto.response?.data?.message ||
          "No se pudo registrar la venta"
      );
      return false;
    } finally {
      setGuardandoProducto(false);
    }
  }, [cargarProductos]);

  const eliminarProducto = useCallback(async (codigo: string) => {
    try {
      setGuardandoProducto(true);
      setErrorProductos(null);
      setMensajeProducto(null);
      await axios.delete(`${API_URL}/products/${Number(codigo)}`);
      await cargarProductos();
      setMensajeProducto("Producto eliminado exitosamente");
      return true;
    } catch (errorEliminarProducto: any) {
      console.log("[HomeUser] Error al eliminar producto:", errorEliminarProducto.message);
      setErrorProductos(
        errorEliminarProducto.response?.data?.message ||
          "No se pudo eliminar el producto"
      );
      return false;
    } finally {
      setGuardandoProducto(false);
    }
  }, [cargarProductos]);

  // Carga las ventas donde este vendedor es dueño de los productos vendidos
  const cargarMisVentas = useCallback(async () => {
    if (!usuarioActual?.id) return;

    try {
      setCargandoVentas(true);
      setErrorVentas(null);
      const respuesta = await axios.get<SaleResponse[]>(
        `${API_URL}/sales/vendor/${usuarioActual.id}`,
      );
      setMisVentas(respuesta.data ?? []);
    } catch (errorCargaVentas: any) {
      console.log("[HomeUser] Error al cargar ventas:", errorCargaVentas.message);
      setErrorVentas(
        errorCargaVentas.response?.data?.message ||
          "No se pudieron cargar las ventas",
      );
      setMisVentas([]);
    } finally {
      setCargandoVentas(false);
    }
  }, [usuarioActual?.id]);

  const totalStock = products.reduce((acumulador, producto) => acumulador + producto.stock, 0);
  const lowStockProducts = products.filter((producto) => producto.stock < 5);

  return {
    activeSection,
    setActiveSection,
    products,
    selectedProduct,
    setSelectedProduct,
    crearProducto,
    actualizarProducto,
    venderProducto,
    eliminarProducto,
    totalStock,
    lowStockProducts,
    infoAdmin,
    cargandoProductos,
    guardandoProducto,
    errorProductos,
    mensajeProducto,
    cargarProductos,
    misVentas,
    cargandoVentas,
    errorVentas,
    cargarMisVentas,
  };
}
