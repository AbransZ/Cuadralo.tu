import { useCallback, useEffect } from "react";
import { useWindowDimensions } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  Box,
  Text,
  VStack,
  HStack,
  ScrollView,
  Input,
  InputField,
  Pressable,
} from "@gluestack-ui/themed";
import { useAppTheme } from "../../../Theme/ThemeManager";
import { useHomeAdminViewModel } from "./HomeAdminViewModel";
import { SaleResponse, VendorSalesSummary } from "../Data/Models/Sale";

// Espera breve tras escribir el filtro para no spamear el API
const RETRASO_FILTRO_REPORTES_MS = 300;

const cardShadow = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.08,
  shadowRadius: 3,
  elevation: 2,
};

function formatearMonto(valor: number): string {
  return Number(valor ?? 0).toFixed(2);
}

function formatearFecha(fecha: string): string {
  try {
    return new Date(fecha).toLocaleString();
  } catch {
    return fecha;
  }
}

// Tarjeta resumen de un vendedor dentro del reporte admin
function TarjetaVendedor({
  resumen,
  color,
  seleccionado,
  onSeleccionar,
}: {
  resumen: VendorSalesSummary;
  color: any;
  seleccionado: boolean;
  onSeleccionar: () => void;
}) {
  return (
    <Pressable onPress={onSeleccionar}>
      <Box
        minWidth={180}
        bg={seleccionado ? color.primary + "15" : color.background}
        p="$3"
        borderRadius="$lg"
        borderWidth={seleccionado ? 2 : 1}
        borderColor={seleccionado ? color.primary : color.border}
        mr="$3"
      >
        <Text size="sm" fontWeight="$bold" color={color.textPrimary}>
          {resumen.nombreVendedor || `Vendedor #${resumen.vendedorId}`}
        </Text>
        <Text size="xs" color={color.textSecondary} mt="$1">
          ID: {resumen.vendedorId}
        </Text>
        <Text size="xs" color={color.textSecondary}>
          Ventas: {resumen.totalVentas}
        </Text>
        <Text size="sm" fontWeight="$bold" color={color.primary} mt="$1">
          ${formatearMonto(resumen.totalUSD)} USD
        </Text>
      </Box>
    </Pressable>
  );
}

// Tarjeta de una venta individual con sus ítems
function TarjetaVenta({ venta, color }: { venta: SaleResponse; color: any }) {
  return (
    <Box
      bg={color.background}
      p="$4"
      borderRadius="$lg"
      borderWidth={1}
      borderColor={color.border}
    >
      <HStack justifyContent="space-between" alignItems="flex-start">
        <VStack flex={1} space="xs">
          <Text size="md" fontWeight="$bold" color={color.textPrimary}>
            Venta #{venta.id}
          </Text>
          <Text size="sm" color={color.textSecondary}>
            Cliente: {venta.nombreCliente || `#${venta.clienteId}`}
          </Text>
          <Text size="xs" color={color.textSecondary}>
            {formatearFecha(venta.fecha)}
          </Text>
        </VStack>
        <VStack alignItems="flex-end">
          <Text size="md" fontWeight="$bold" color={color.primary}>
            ${formatearMonto(venta.totalUSD)}
          </Text>
          <Text size="xs" color={color.textSecondary}>
            {formatearMonto(venta.totalBs)} Bs
          </Text>
          <Text size="xs" color={color.textSecondary}>
            {formatearMonto(venta.totalEUR)} EUR
          </Text>
        </VStack>
      </HStack>

      <VStack space="sm" mt="$3">
        {(venta.items ?? []).map((item) => (
          <HStack key={item.id} justifyContent="space-between">
            <VStack flex={1}>
              <Text size="sm" color={color.textPrimary}>
                {item.nombreProducto} x{item.cantidad}
              </Text>
              <Text size="xs" color={color.textSecondary}>
                Vendedor: {item.nombreVendedor || "—"}
              </Text>
            </VStack>
            <Text size="sm" fontWeight="$bold" color={color.textPrimary}>
              ${formatearMonto(item.subtotalUSD)}
            </Text>
          </HStack>
        ))}
      </VStack>
    </Box>
  );
}

export function ReportsSection() {
  const { color } = useAppTheme();
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 768;

  const {
    reporteVentas,
    filtroEmpleadoReporte,
    setFiltroEmpleadoReporte,
    cargandoReporte,
    errorReporte,
    cargarReporteVentas,
    empleadosDelAdmin,
  } = useHomeAdminViewModel();

  // Al enfocar: carga con el filtro actual (sin re-disparar en cada tecla)
  useFocusEffect(
    useCallback(() => {
      cargarReporteVentas(filtroEmpleadoReporte);
      // Solo depende de la función estable; el valor del filtro se lee al enfocar
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cargarReporteVentas]),
  );

  // Debounce local: solo esta pantalla dispara el API al cambiar el filtro
  useEffect(() => {
    const temporizador = setTimeout(() => {
      cargarReporteVentas(filtroEmpleadoReporte);
    }, RETRASO_FILTRO_REPORTES_MS);
    return () => clearTimeout(temporizador);
  }, [filtroEmpleadoReporte, cargarReporteVentas]);

  const totales = reporteVentas ?? {
    totalVentas: 0,
    totalUSD: 0,
    totalBs: 0,
    totalEUR: 0,
    ventas: [],
    porVendedor: [],
  };

  // Scrollbox de empleados: filtra localmente la lista para elegir rápido
  const filtroLocal = filtroEmpleadoReporte.trim().toLowerCase();
  const empleadosFiltrados = empleadosDelAdmin.filter((empleado) => {
    if (!filtroLocal) return true;
    return (
      String(empleado.id).includes(filtroLocal) ||
      empleado.nombre.toLowerCase().includes(filtroLocal) ||
      empleado.usuario.toLowerCase().includes(filtroLocal)
    );
  });

  return (
    <ScrollView bg={color.background} flex={1}>
      <VStack space="lg" p="$6">
        <Text size="2xl" fontWeight="$bold" color={color.textPrimary}>
          Reportes de ventas
        </Text>

        {/* Totales generales */}
        <HStack space="md" flexWrap="wrap">
          <Box
            flex={1}
            minWidth={isWideScreen ? undefined : "$32"}
            bg={color.surface}
            p="$5"
            borderRadius="$xl"
            borderWidth={1}
            borderColor={color.border}
            style={cardShadow}
          >
            <Text size="xs" color={color.textSecondary}>
              Total ventas
            </Text>
            <Text size="2xl" fontWeight="$bold" color={color.primary} mt="$1">
              {totales.totalVentas}
            </Text>
          </Box>
          <Box
            flex={1}
            minWidth={isWideScreen ? undefined : "$32"}
            bg={color.surface}
            p="$5"
            borderRadius="$xl"
            borderWidth={1}
            borderColor={color.border}
            style={cardShadow}
          >
            <Text size="xs" color={color.textSecondary}>
              Total USD
            </Text>
            <Text size="2xl" fontWeight="$bold" color="#F59E0B" mt="$1">
              ${formatearMonto(totales.totalUSD)}
            </Text>
          </Box>
        </HStack>

        <HStack space="md" flexWrap="wrap">
          <Box
            flex={1}
            minWidth={isWideScreen ? undefined : "$32"}
            bg={color.surface}
            p="$5"
            borderRadius="$xl"
            borderWidth={1}
            borderColor={color.border}
            style={cardShadow}
          >
            <Text size="xs" color={color.textSecondary}>
              Total Bs
            </Text>
            <Text size="2xl" fontWeight="$bold" color={color.accent} mt="$1">
              {formatearMonto(totales.totalBs)}
            </Text>
          </Box>
          <Box
            flex={1}
            minWidth={isWideScreen ? undefined : "$32"}
            bg={color.surface}
            p="$5"
            borderRadius="$xl"
            borderWidth={1}
            borderColor={color.border}
            style={cardShadow}
          >
            <Text size="xs" color={color.textSecondary}>
              Total EUR
            </Text>
            <Text size="2xl" fontWeight="$bold" color={color.primary} mt="$1">
              {formatearMonto(totales.totalEUR)}
            </Text>
          </Box>
        </HStack>

        {/* Filtro por empleado (id / nombre) con scrollbox */}
        <Box
          bg={color.surface}
          p="$5"
          borderRadius="$xl"
          borderWidth={1}
          borderColor={color.border}
          style={cardShadow}
        >
          <Text size="lg" fontWeight="$bold" color={color.textPrimary} mb="$3">
            Filtrar por empleado
          </Text>
          <Text size="sm" color={color.textSecondary} mb="$2">
            Escribe id o nombre; el reporte se actualiza solo
          </Text>
          <Input
            variant="outline"
            size="md"
            borderRadius={10}
            borderColor={color.primary}
          >
            <InputField
              placeholder="Ej: 4 o pedro"
              color={color.textPrimary}
              value={filtroEmpleadoReporte}
              onChangeText={setFiltroEmpleadoReporte}
            />
          </Input>

          {/* Scrollbox horizontal con empleados del admin */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            mt="$4"
          >
            <HStack>
              <Pressable onPress={() => setFiltroEmpleadoReporte("")}>
                <Box
                  minWidth={120}
                  bg={
                    filtroEmpleadoReporte.trim() === ""
                      ? color.primary + "15"
                      : color.background
                  }
                  p="$3"
                  borderRadius="$lg"
                  borderWidth={filtroEmpleadoReporte.trim() === "" ? 2 : 1}
                  borderColor={
                    filtroEmpleadoReporte.trim() === ""
                      ? color.primary
                      : color.border
                  }
                  mr="$3"
                >
                  <Text size="sm" fontWeight="$bold" color={color.textPrimary}>
                    Todos
                  </Text>
                  <Text size="xs" color={color.textSecondary} mt="$1">
                    Sin filtro
                  </Text>
                </Box>
              </Pressable>

              {empleadosFiltrados.map((empleado) => {
                const seleccionado =
                  filtroEmpleadoReporte.trim() === String(empleado.id) ||
                  filtroEmpleadoReporte.trim().toLowerCase() ===
                    empleado.nombre.toLowerCase();
                return (
                  <Pressable
                    key={empleado.id}
                    onPress={() => setFiltroEmpleadoReporte(String(empleado.id))}
                  >
                    <Box
                      minWidth={150}
                      bg={
                        seleccionado
                          ? color.primary + "15"
                          : color.background
                      }
                      p="$3"
                      borderRadius="$lg"
                      borderWidth={seleccionado ? 2 : 1}
                      borderColor={
                        seleccionado ? color.primary : color.border
                      }
                      mr="$3"
                    >
                      <Text
                        size="sm"
                        fontWeight="$bold"
                        color={color.textPrimary}
                      >
                        {empleado.nombre}
                      </Text>
                      <Text size="xs" color={color.textSecondary} mt="$1">
                        ID: {empleado.id} · @{empleado.usuario}
                      </Text>
                    </Box>
                  </Pressable>
                );
              })}
            </HStack>
          </ScrollView>
        </Box>

        {/* Resumen por vendedor (del API) */}
        <Box
          bg={color.surface}
          p="$5"
          borderRadius="$xl"
          borderWidth={1}
          borderColor={color.border}
          style={cardShadow}
        >
          <Text size="lg" fontWeight="$bold" color={color.textPrimary} mb="$3">
            Por vendedor
          </Text>
          {(totales.porVendedor ?? []).length === 0 ? (
            <Text size="sm" color={color.textSecondary}>
              No hay resumen por vendedor con el filtro actual
            </Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <HStack>
                {totales.porVendedor.map((resumen) => (
                  <TarjetaVendedor
                    key={resumen.vendedorId}
                    resumen={resumen}
                    color={color}
                    seleccionado={
                      filtroEmpleadoReporte.trim() ===
                        String(resumen.vendedorId) ||
                      filtroEmpleadoReporte.trim().toLowerCase() ===
                        (resumen.nombreVendedor || "").toLowerCase()
                    }
                    onSeleccionar={() =>
                      setFiltroEmpleadoReporte(String(resumen.vendedorId))
                    }
                  />
                ))}
              </HStack>
            </ScrollView>
          )}
        </Box>

        {/* Listado de ventas */}
        <Box
          bg={color.surface}
          p="$5"
          borderRadius="$xl"
          borderWidth={1}
          borderColor={color.border}
          style={cardShadow}
        >
          <Text size="lg" fontWeight="$bold" color={color.textPrimary} mb="$3">
            Historial de ventas
          </Text>

          {errorReporte && (
            <Text size="sm" color="#EF4444" mb="$3">
              {errorReporte}
            </Text>
          )}

          {cargandoReporte && (totales.ventas ?? []).length === 0 ? (
            <Text size="sm" color={color.textSecondary}>
              Cargando reportes...
            </Text>
          ) : (totales.ventas ?? []).length === 0 ? (
            <Text size="sm" color={color.textSecondary}>
              No hay ventas registradas con el filtro actual
            </Text>
          ) : (
            <VStack space="md">
              {totales.ventas.map((venta) => (
                <TarjetaVenta key={venta.id} venta={venta} color={color} />
              ))}
            </VStack>
          )}
        </Box>
      </VStack>
    </ScrollView>
  );
}
