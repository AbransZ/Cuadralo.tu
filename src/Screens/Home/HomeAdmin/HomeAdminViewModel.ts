import { useState, useEffect, useCallback, useRef } from "react";
import axios from "axios";
import { UsuarioResumen } from "../../Login/Data/Models/User";
import { AdminProduct } from "../Data/Models/Product";
import { AdminSalesReport } from "../Data/Models/Sale";
import { ProductoPersistible } from "../HomeUser/HomeUserViewModel";
import { useAuthStore } from "../../../Store/AuthStore";

const API_URL = process.env.EXPO_PUBLIC_API_URL;
const RETRASO_BUSQUEDA_MS = 350;

export function useHomeAdminViewModel() {
  const usuarioAdmin = useAuthStore((authState) => authState.user);
  const [empleadosDelAdmin, setEmpleadosDelAdmin] = useState<UsuarioResumen[]>([]);
  const [usuariosEncontrados, setUsuariosEncontrados] = useState<UsuarioResumen[]>([]);
  const [cargandoEmpleados, setCargandoEmpleados] = useState(false);
  const [cargandoBusqueda, setCargandoBusqueda] = useState(false);
  const [contratandoUsuarioId, setContratandoUsuarioId] = useState<number | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  const [errorContratacion, setErrorContratacion] = useState<string | null>(null);
  const [mensajeExito, setMensajeExito] = useState<string | null>(null);
  const [mostrarModalAsignacion, setMostrarModalAsignacion] = useState(false);
  const [textoBusqueda, setTextoBusqueda] = useState("");
  const [productosAdmin, setProductosAdmin] = useState<AdminProduct[]>([]);
  const [cargandoProductos, setCargandoProductos] = useState(false);
  const [guardandoProducto, setGuardandoProducto] = useState(false);
  const [errorProductos, setErrorProductos] = useState<string | null>(null);
  const [mensajeProducto, setMensajeProducto] = useState<string | null>(null);
  // Reporte de ventas del admin (Fase 5)
  const [reporteVentas, setReporteVentas] = useState<AdminSalesReport | null>(null);
  const [filtroEmpleadoReporte, setFiltroEmpleadoReporte] = useState("");
  const [cargandoReporte, setCargandoReporte] = useState(false);
  const [errorReporte, setErrorReporte] = useState<string | null>(null);
  // Identifica la ultima peticion de busqueda para ignorar respuestas viejas.
  const idPeticionBusqueda = useRef(0);
  // Identifica la ultima peticion de reportes para ignorar respuestas viejas.
  const idPeticionReporte = useRef(0);

  const cargarEmpleados = useCallback(async () => {
    if (!usuarioAdmin?.id) return;
    try {
      setCargandoEmpleados(true);
      setErrorCarga(null);
      const respuestaEmpleados = await axios.get<UsuarioResumen[]>(
        `${API_URL}/auth/users/${usuarioAdmin.id}/employees`
      );
      setEmpleadosDelAdmin(respuestaEmpleados.data);
    } catch (errorCargaEmpleados: any) {
      console.log("[HomeAdmin] Error al cargar empleados:", errorCargaEmpleados.message);
      setErrorCarga("Error al cargar empleados");
    } finally {
      setCargandoEmpleados(false);
    }
  }, [usuarioAdmin?.id]);

  const cargarProductosAdmin = useCallback(async () => {
    if (!usuarioAdmin?.id) return;
    try {
      setCargandoProductos(true);
      setErrorProductos(null);
      const respuestaProductos = await axios.get<AdminProduct[]>(
        `${API_URL}/products/admin/${usuarioAdmin.id}`
      );
      setProductosAdmin(respuestaProductos.data);
    } catch (errorCargaProductos: any) {
      console.log("[HomeAdmin] Error al cargar productos:", errorCargaProductos.message);
      setErrorProductos("No se pudieron cargar los productos");
    } finally {
      setCargandoProductos(false);
    }
  }, [usuarioAdmin?.id]);

  const crearProducto = useCallback(async (datos: ProductoPersistible, idEmpleado: number) => {
    if (!usuarioAdmin?.id) return false;
    try {
      setGuardandoProducto(true);
      setErrorProductos(null);
      setMensajeProducto(null);
      await axios.post(`${API_URL}/products/create`, {
        ...datos,
        userId: idEmpleado,
        idAdmin: usuarioAdmin.id,
      });
      await cargarProductosAdmin();
      setMensajeProducto("Producto agregado exitosamente");
      return true;
    } catch (errorCrearProducto: any) {
      console.log("[HomeAdmin] Error al crear producto:", errorCrearProducto.message);
      setErrorProductos(
        errorCrearProducto.response?.data?.message ||
          "No se pudo agregar el producto"
      );
      return false;
    } finally {
      setGuardandoProducto(false);
    }
  }, [usuarioAdmin?.id, cargarProductosAdmin]);

  const actualizarProducto = useCallback(async (codigo: string, datos: ProductoPersistible, idEmpleado: number) => {
    if (!usuarioAdmin?.id) return false;
    try {
      setGuardandoProducto(true);
      setErrorProductos(null);
      setMensajeProducto(null);
      await axios.patch(`${API_URL}/products/${Number(codigo)}`, {
        ...datos,
        userId: idEmpleado,
        idAdmin: usuarioAdmin.id,
      });
      await cargarProductosAdmin();
      setMensajeProducto("Producto actualizado exitosamente");
      return true;
    } catch (errorActualizarProducto: any) {
      console.log("[HomeAdmin] Error al actualizar producto:", errorActualizarProducto.message);
      setErrorProductos(
        errorActualizarProducto.response?.data?.message ||
          "No se pudo actualizar el producto"
      );
      return false;
    } finally {
      setGuardandoProducto(false);
    }
  }, [usuarioAdmin?.id, cargarProductosAdmin]);

  const venderProducto = useCallback(async (codigo: string, cantidad: number) => {
    try {
      setGuardandoProducto(true);
      setErrorProductos(null);
      setMensajeProducto(null);
      await axios.patch(`${API_URL}/products/${Number(codigo)}/sell`, { cantidad });
      await cargarProductosAdmin();
      setMensajeProducto("Venta registrada exitosamente");
      return true;
    } catch (errorVenderProducto: any) {
      console.log("[HomeAdmin] Error al vender producto:", errorVenderProducto.message);
      setErrorProductos(
        errorVenderProducto.response?.data?.message ||
          "No se pudo registrar la venta"
      );
      return false;
    } finally {
      setGuardandoProducto(false);
    }
  }, [cargarProductosAdmin]);

  const eliminarProducto = useCallback(async (codigo: string) => {
    try {
      setGuardandoProducto(true);
      setErrorProductos(null);
      setMensajeProducto(null);
      await axios.delete(`${API_URL}/products/${Number(codigo)}`);
      await cargarProductosAdmin();
      setMensajeProducto("Producto eliminado exitosamente");
      return true;
    } catch (errorEliminarProducto: any) {
      console.log("[HomeAdmin] Error al eliminar producto:", errorEliminarProducto.message);
      setErrorProductos(
        errorEliminarProducto.response?.data?.message ||
          "No se pudo eliminar el producto"
      );
      return false;
    } finally {
      setGuardandoProducto(false);
    }
  }, [cargarProductosAdmin]);

  const buscarUsuariosDisponibles = useCallback(async (datoBuscado: string) => {
    if (!usuarioAdmin?.id) return;
    const idPeticionActual = idPeticionBusqueda.current + 1;
    idPeticionBusqueda.current = idPeticionActual;

    try {
      setCargandoBusqueda(true);
      setErrorBusqueda(null);
      const respuestaBusqueda = await axios.get<UsuarioResumen[]>(
        `${API_URL}/auth/users/search`,
        { params: { datoBuscado, idAdminExclude: usuarioAdmin.id } }
      );

      // Si llego una respuesta de una busqueda anterior, se descarta.
      if (idPeticionActual !== idPeticionBusqueda.current) return;
      setUsuariosEncontrados(respuestaBusqueda.data);
    } catch (errorBusquedaUsuarios: any) {
      if (idPeticionActual !== idPeticionBusqueda.current) return;
      console.log("[HomeAdmin] Error al buscar usuarios:", errorBusquedaUsuarios.message);
      setErrorBusqueda("No se pudieron cargar los usuarios disponibles");
    } finally {
      if (idPeticionActual === idPeticionBusqueda.current) {
        setCargandoBusqueda(false);
      }
    }
  }, [usuarioAdmin?.id]);

  const abrirModalAsignacion = useCallback(() => {
    setTextoBusqueda("");
    setUsuariosEncontrados([]);
    setErrorBusqueda(null);
    setErrorContratacion(null);
    setMensajeExito(null);
    setMostrarModalAsignacion(true);
  }, []);

  const cerrarModalAsignacion = useCallback(() => {
    // Invalida cualquier busqueda en curso al cerrar el modal.
    idPeticionBusqueda.current += 1;
    setMostrarModalAsignacion(false);
    setTextoBusqueda("");
    setUsuariosEncontrados([]);
    setCargandoBusqueda(false);
    setErrorBusqueda(null);
    setErrorContratacion(null);
    setMensajeExito(null);
  }, []);

  const contratarUsuario = useCallback(async (idUsuario: number) => {
    if (!usuarioAdmin?.id) return;
    if (contratandoUsuarioId !== null) return;

    const usuarioYaContratado = empleadosDelAdmin.some(
      (empleado) => empleado.id === idUsuario
    );
    if (usuarioYaContratado) {
      setErrorContratacion("El usuario ya esta contratado");
      return;
    }

    try {
      setContratandoUsuarioId(idUsuario);
      setErrorContratacion(null);
      setMensajeExito(null);
      const respuestaContratacion = await axios.patch<{ message: string }>(
        `${API_URL}/auth/users/${usuarioAdmin.id}/hire/${idUsuario}`
      );

      await cargarEmpleados();
      setUsuariosEncontrados((usuariosActuales) =>
        usuariosActuales.filter((usuario) => usuario.id !== idUsuario)
      );
      setTextoBusqueda("");
      setMensajeExito(
        respuestaContratacion.data.message || "Usuario contratado exitosamente"
      );
    } catch (errorContratacionUsuario: any) {
      console.log("[HomeAdmin] Error al contratar usuario:", errorContratacionUsuario.message);
      setErrorContratacion(
        errorContratacionUsuario.response?.data?.message ||
          "No se pudo contratar al usuario"
      );
    } finally {
      setContratandoUsuarioId(null);
    }
  }, [usuarioAdmin?.id, contratandoUsuarioId, empleadosDelAdmin, cargarEmpleados]);

  // Carga el reporte general del admin (filtro opcional por id/nombre de empleado)
  // El filtro se pasa como argumento para poder hacer debounce en la UI
  const cargarReporteVentas = useCallback(async (filtroEmpleado: string = "") => {
    if (!usuarioAdmin?.id) return;

    const idPeticionActual = idPeticionReporte.current + 1;
    idPeticionReporte.current = idPeticionActual;

    try {
      setCargandoReporte(true);
      setErrorReporte(null);

      const params: Record<string, string> = {};
      const filtro = filtroEmpleado.trim();
      if (filtro !== "") {
        params.filtroEmpleado = filtro;
      }

      const respuesta = await axios.get<AdminSalesReport>(
        `${API_URL}/sales/admin/${usuarioAdmin.id}`,
        { params },
      );

      // Descarta respuestas viejas si el usuario escribió otro filtro
      if (idPeticionActual !== idPeticionReporte.current) return;
      setReporteVentas(respuesta.data);
    } catch (errorCargaReporte: any) {
      if (idPeticionActual !== idPeticionReporte.current) return;
      console.log("[HomeAdmin] Error al cargar reporte:", errorCargaReporte.message);
      setErrorReporte(
        errorCargaReporte.response?.data?.message ||
          "No se pudo cargar el reporte de ventas",
      );
      setReporteVentas(null);
    } finally {
      if (idPeticionActual === idPeticionReporte.current) {
        setCargandoReporte(false);
      }
    }
  }, [usuarioAdmin?.id]);

  useEffect(() => {
    cargarEmpleados();
    const intervaloActualizacion = setInterval(cargarEmpleados, 5000);
    return () => clearInterval(intervaloActualizacion);
  }, [cargarEmpleados]);

  // Espera un breve momento tras la ultima tecla antes de buscar.
  useEffect(() => {
    if (!mostrarModalAsignacion || !usuarioAdmin?.id) return;

    const temporizadorBusqueda = setTimeout(() => {
      buscarUsuariosDisponibles(textoBusqueda);
    }, RETRASO_BUSQUEDA_MS);

    return () => clearTimeout(temporizadorBusqueda);
  }, [textoBusqueda, mostrarModalAsignacion, usuarioAdmin?.id, buscarUsuariosDisponibles]);

  return {
    usuarioAdmin,
    empleadosDelAdmin,
    usuariosEncontrados,
    cargandoEmpleados,
    cargandoBusqueda,
    contratandoUsuarioId,
    errorCarga,
    errorBusqueda,
    errorContratacion,
    mensajeExito,
    mostrarModalAsignacion,
    textoBusqueda,
    abrirModalAsignacion,
    cerrarModalAsignacion,
    setTextoBusqueda,
    buscarUsuariosDisponibles,
    contratarUsuario,
    cargarEmpleados,
    productosAdmin,
    cargandoProductos,
    guardandoProducto,
    errorProductos,
    mensajeProducto,
    cargarProductosAdmin,
    crearProducto,
    actualizarProducto,
    venderProducto,
    eliminarProducto,
    reporteVentas,
    filtroEmpleadoReporte,
    setFiltroEmpleadoReporte,
    cargandoReporte,
    errorReporte,
    cargarReporteVentas,
  };
}
