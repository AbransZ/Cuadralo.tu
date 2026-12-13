import { useCallback, useMemo } from "react";
import { useWindowDimensions } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Box, Text, VStack, HStack, ScrollView } from "@gluestack-ui/themed";
import { useAppTheme } from "../../../Theme/ThemeManager";
import { useHomeUserViewModel } from "./HomeUserViewModel";
import { SaleResponse } from "../Data/Models/Sale";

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

// Tarjeta compacta de una venta del vendedor
function TarjetaVentaVendedor({
  venta,
  color,
}: {
  venta: SaleResponse;
  color: any;
}) {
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
            <Text size="sm" color={color.textPrimary} flex={1}>
              {item.nombreProducto} x{item.cantidad}
            </Text>
            <Text size="sm" fontWeight="$bold" color={color.textPrimary}>
              ${formatearMonto(item.subtotalUSD)}
            </Text>
          </HStack>
        ))}
      </VStack>
    </Box>
  );
}

export function SalesSection() {
  const { color } = useAppTheme();
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 768;
  const viewmodel = useHomeUserViewModel();

  // Al enfocar Mis ventas, refresca el historial del vendedor
  useFocusEffect(
    useCallback(() => {
      viewmodel.cargarMisVentas();
    }, [viewmodel.cargarMisVentas]),
  );

  // Totales derivados solo de las ventas del vendedor
  const resumen = useMemo(() => {
    const ventas = viewmodel.misVentas ?? [];
    const totalUSD = ventas.reduce(
      (suma, venta) => suma + Number(venta.totalUSD ?? 0),
      0,
    );
    const totalBs = ventas.reduce(
      (suma, venta) => suma + Number(venta.totalBs ?? 0),
      0,
    );
    const totalEUR = ventas.reduce(
      (suma, venta) => suma + Number(venta.totalEUR ?? 0),
      0,
    );
    const totalItems = ventas.reduce(
      (suma, venta) =>
        suma + (venta.items ?? []).reduce((s, item) => s + item.cantidad, 0),
      0,
    );

    return {
      cantidadVentas: ventas.length,
      totalUSD,
      totalBs,
      totalEUR,
      totalItems,
    };
  }, [viewmodel.misVentas]);

  return (
    <ScrollView bg={color.background} flex={1}>
      <VStack space="lg" p="$6">
        <Text size="2xl" fontWeight="$bold" color={color.textPrimary}>
          Mis ventas
        </Text>

        {/* Panel resumido */}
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
              Ventas
            </Text>
            <Text size="2xl" fontWeight="$bold" color={color.primary} mt="$1">
              {resumen.cantidadVentas}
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
              Unidades
            </Text>
            <Text size="2xl" fontWeight="$bold" color={color.accent} mt="$1">
              {resumen.totalItems}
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
              Total USD
            </Text>
            <Text size="2xl" fontWeight="$bold" color="#F59E0B" mt="$1">
              ${formatearMonto(resumen.totalUSD)}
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
              Total Bs / EUR
            </Text>
            <Text size="md" fontWeight="$bold" color={color.textPrimary} mt="$1">
              {formatearMonto(resumen.totalBs)} Bs
            </Text>
            <Text size="sm" color={color.textSecondary}>
              {formatearMonto(resumen.totalEUR)} EUR
            </Text>
          </Box>
        </HStack>

        {/* Historial */}
        <Box
          bg={color.surface}
          p="$5"
          borderRadius="$xl"
          borderWidth={1}
          borderColor={color.border}
          style={cardShadow}
        >
          <Text size="lg" fontWeight="$bold" color={color.textPrimary} mb="$3">
            Historial
          </Text>

          {viewmodel.errorVentas && (
            <Text size="sm" color="#EF4444" mb="$3">
              {viewmodel.errorVentas}
            </Text>
          )}

          {viewmodel.cargandoVentas && viewmodel.misVentas.length === 0 ? (
            <Text size="sm" color={color.textSecondary}>
              Cargando ventas...
            </Text>
          ) : viewmodel.misVentas.length === 0 ? (
            <Text size="sm" color={color.textSecondary}>
              Aun no tienes ventas registradas
            </Text>
          ) : (
            <VStack space="md">
              {viewmodel.misVentas.map((venta) => (
                <TarjetaVentaVendedor
                  key={venta.id}
                  venta={venta}
                  color={color}
                />
              ))}
            </VStack>
          )}
        </Box>
      </VStack>
    </ScrollView>
  );
}
