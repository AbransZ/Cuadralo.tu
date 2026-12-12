import { useCallback, useState } from "react";
import { useWindowDimensions } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  Box,
  Button,
  ButtonText,
  HStack,
  Input,
  InputField,
  Modal,
  ModalBackdrop,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Pressable,
  ScrollView,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { useAuthStore } from "../../../Store/AuthStore";
import {
  seleccionarCantidadItems,
  seleccionarCantidadProducto,
  seleccionarTasaUsdABs,
  seleccionarTasaUsdAEur,
  seleccionarTotalUSD,
  useCartStore,
} from "../../../Store/CartStore";
import { useAppTheme } from "../../../Theme/ThemeManager";
import { CatalogProduct } from "../Data/Models/Product";
import { useHomeClientViewModel } from "./HomeClientViewModel";

const cardShadow = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.08,
  shadowRadius: 3,
  elevation: 2,
};

function formatearMonto(valor: number): string {
  return valor.toFixed(2);
}

// Tarjeta de producto: usa todo el ancho y muestra distintivo si ya está en carrito
function TarjetaCatalogo({
  producto,
  color,
  onAgregar,
}: {
  producto: CatalogProduct;
  color: any;
  onAgregar: (producto: CatalogProduct) => void;
}) {
  // Selector reactivo por codigo: re-renderiza solo esta tarjeta al cambiar
  const cantidadEnCarrito = useCartStore(
    seleccionarCantidadProducto(producto.codigo),
  );
  const enCarrito = cantidadEnCarrito > 0;
  const sinStockDisponible = cantidadEnCarrito >= producto.stock;

  return (
    <Box
      flex={1}
      w="$full"
      bg={enCarrito ? color.primary + "10" : color.surface}
      p="$4"
      borderRadius="$xl"
      borderWidth={enCarrito ? 2 : 1}
      borderColor={enCarrito ? color.primary : color.border}
      style={cardShadow}
    >
      {/* Fila superior: nombre + badge / precio */}
      <HStack justifyContent="space-between" alignItems="flex-start" space="md">
        <VStack flex={1} space="xs">
          <HStack alignItems="center" space="sm" flexWrap="wrap">
            <Text
              size="lg"
              fontWeight="$bold"
              color={color.textPrimary}
              flexShrink={1}
            >
              {producto.nombre}
            </Text>
            {enCarrito && (
              <Box
                bg={color.primary}
                px="$2"
                py="$1"
                borderRadius={8}
              >
                <Text size="xs" fontWeight="$bold" color="#FFFFFF">
                  En carrito: {cantidadEnCarrito}
                </Text>
              </Box>
            )}
          </HStack>
          <Text size="sm" color={color.textSecondary}>
            {producto.descripcion}
          </Text>
        </VStack>

        <VStack alignItems="flex-end">
          <Text size="lg" fontWeight="$bold" color={color.primary}>
            ${formatearMonto(producto.precioUSD)}
          </Text>
          <Text size="xs" color={color.textSecondary}>
            USD
          </Text>
        </VStack>
      </HStack>

      {/* Fila media: categoria y stock a todo el ancho */}
      <HStack mt="$4" justifyContent="space-between" space="md">
        <Box
          flex={1}
          bg={color.background}
          p="$3"
          borderRadius="$lg"
          borderWidth={1}
          borderColor={color.border}
        >
          <Text size="xs" color={color.textSecondary}>
            Categoria
          </Text>
          <Text size="sm" fontWeight="$bold" color={color.textPrimary} mt="$1">
            {producto.categoria || "—"}
          </Text>
        </Box>
        <Box
          flex={1}
          bg={color.background}
          p="$3"
          borderRadius="$lg"
          borderWidth={1}
          borderColor={color.border}
        >
          <Text size="xs" color={color.textSecondary}>
            Disponible
          </Text>
          <Text size="sm" fontWeight="$bold" color={color.textPrimary} mt="$1">
            {producto.stock}
          </Text>
        </Box>
      </HStack>

      {/* Dueños en dos columnas */}
      <HStack mt="$3" justifyContent="space-between" space="md">
        <Box flex={1}>
          <Text size="xs" color={color.textSecondary}>
            Empleado
          </Text>
          <Text size="sm" color={color.textPrimary} mt="$1">
            {producto.nombreEmpleado || "—"}
          </Text>
        </Box>
        <Box flex={1}>
          <Text size="xs" color={color.textSecondary}>
            Administrador
          </Text>
          <Text size="sm" color={color.textPrimary} mt="$1">
            {producto.nombreAdmin || "—"}
          </Text>
        </Box>
      </HStack>

      {/* Boton a ancho completo con estado visual */}
      <Button
        mt="$4"
        size="md"
        borderRadius={10}
        w="$full"
        bgColor={enCarrito ? color.accent : color.primary}
        opacity={sinStockDisponible ? 0.5 : 1}
        disabled={sinStockDisponible}
        onPress={() => onAgregar(producto)}
      >
        <ButtonText>
          {sinStockDisponible
            ? "Stock maximo en carrito"
            : enCarrito
              ? `Agregar otro (${cantidadEnCarrito})`
              : "Agregar al carrito"}
        </ButtonText>
      </Button>
    </Box>
  );
}

export function CatalogSection() {
  const { color } = useAppTheme();
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 768;
  const user = useAuthStore((authState) => authState.user);
  const viewmodel = useHomeClientViewModel();

  const items = useCartStore((estado) => estado.items);
  const carritoAbierto = useCartStore((estado) => estado.carritoAbierto);
  const abrirCarrito = useCartStore((estado) => estado.abrirCarrito);
  const cerrarCarrito = useCartStore((estado) => estado.cerrarCarrito);
  const agregarAlCarrito = useCartStore((estado) => estado.agregarAlCarrito);
  const quitarDelCarrito = useCartStore((estado) => estado.quitarDelCarrito);
  const vaciarCarrito = useCartStore((estado) => estado.vaciarCarrito);

  // Selectores reactivos: badge y totales con tasas del backend
  const cantidadItems = useCartStore(seleccionarCantidadItems);
  const montoUSD = useCartStore(seleccionarTotalUSD);
  const tasaUsdABs = useCartStore(seleccionarTasaUsdABs);
  const tasaUsdAEur = useCartStore(seleccionarTasaUsdAEur);
  const montoBs = montoUSD * tasaUsdABs;
  const montoEUR = montoUSD * tasaUsdAEur;

  const [confirmacionAbierta, setConfirmacionAbierta] = useState(false);
  const [mensajePago, setMensajePago] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      viewmodel.cargarCategorias();
      viewmodel.cargarCatalogo();
      // Alinea totales Bs/EUR del carrito con la fuente única del backend
      viewmodel.cargarTasas();
    }, [
      viewmodel.cargarCategorias,
      viewmodel.cargarCatalogo,
      viewmodel.cargarTasas,
    ]),
  );

  const handleAgregar = (producto: CatalogProduct) => {
    agregarAlCarrito(producto);
  };

  // Confirma el pago: envía el carrito al backend, baja stock y limpia el carrito local
  const handlePagar = async () => {
    if (!user?.id) {
      setMensajePago(null);
      viewmodel.setErrorPago("No hay cliente autenticado");
      return;
    }

    const itemsCheckout = items.map((item) => ({
      productId: Number(item.producto.codigo),
      cantidad: item.cantidad,
    }));

    const venta = await viewmodel.pagarCarrito(user.id, itemsCheckout);
    if (!venta) {
      // Se mantiene el carrito si el backend rechaza (stock, etc.)
      return;
    }

    vaciarCarrito();
    setConfirmacionAbierta(false);
    cerrarCarrito();
    setMensajePago(
      `Pago exitoso #${venta.id}: $${formatearMonto(venta.totalUSD)} USD / ${formatearMonto(venta.totalBs)} Bs / ${formatearMonto(venta.totalEUR)} EUR`,
    );
  };

  // Rejilla: 2 columnas en pantallas anchas, 1 en móvil
  const filasProductos: CatalogProduct[][] = [];
  if (isWideScreen) {
    for (let i = 0; i < viewmodel.productos.length; i += 2) {
      filasProductos.push(viewmodel.productos.slice(i, i + 2));
    }
  }

  return (
    <>
      <ScrollView bg={color.background} flex={1}>
        <VStack space="lg" p="$6">
          {/* Bienvenida del cliente */}
          <Box
            bg={color.surface}
            p="$5"
            borderRadius="$xl"
            borderWidth={1}
            borderColor={color.border}
            style={cardShadow}
          >
            <HStack justifyContent="space-between" alignItems="flex-start">
              <VStack flex={1} space="xs">
                <Text size="sm" color={color.textSecondary}>
                  Bienvenido
                </Text>
                <Text size="2xl" fontWeight="$bold" color={color.textPrimary}>
                  {user?.nombre || "Cliente"}
                </Text>
                <Text size="sm" color={color.textSecondary}>
                  ID del cliente: {user?.id ?? "—"}
                </Text>
              </VStack>

              {/* Contador reactivo del carrito */}
              <Pressable onPress={() => abrirCarrito()}>
                <Box
                  bg={color.primary + "15"}
                  px="$3"
                  py="$2"
                  borderRadius={10}
                  borderWidth={1}
                  borderColor={color.primary}
                >
                  <Text size="sm" fontWeight="$bold" color={color.primary}>
                    {"\uD83D\uDED2"} {cantidadItems}
                  </Text>
                </Box>
              </Pressable>
            </HStack>
          </Box>

          {mensajePago && (
            <Text size="sm" color={color.accent}>
              {mensajePago}
            </Text>
          )}

          {viewmodel.errorPago && (
            <Text size="sm" color="#EF4444">
              {viewmodel.errorPago}
            </Text>
          )}

          {/* Filtros en vivo: categoria + rango de precio */}
          <Box
            bg={color.surface}
            p="$4"
            borderRadius="$xl"
            borderWidth={1}
            borderColor={color.border}
            style={cardShadow}
          >
            <Text size="md" fontWeight="$bold" color={color.textPrimary} mb="$3">
              Filtros
            </Text>

            <Text size="sm" color={color.textSecondary} mb="$2">
              Categoria
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <HStack space="sm" mb="$4">
                <Pressable
                  onPress={() => viewmodel.setCategoriaSeleccionada("")}
                >
                  <Box
                    px="$3"
                    py="$2"
                    borderRadius={10}
                    borderWidth={1}
                    borderColor={
                      viewmodel.categoriaSeleccionada === ""
                        ? color.primary
                        : color.border
                    }
                    bg={
                      viewmodel.categoriaSeleccionada === ""
                        ? color.primary + "20"
                        : color.surface
                    }
                  >
                    <Text
                      size="sm"
                      color={
                        viewmodel.categoriaSeleccionada === ""
                          ? color.primary
                          : color.textPrimary
                      }
                    >
                      Todas
                    </Text>
                  </Box>
                </Pressable>
                {viewmodel.categorias.map((categoria) => {
                  const seleccionada =
                    viewmodel.categoriaSeleccionada === categoria;
                  return (
                    <Pressable
                      key={categoria}
                      onPress={() =>
                        viewmodel.setCategoriaSeleccionada(categoria)
                      }
                    >
                      <Box
                        px="$3"
                        py="$2"
                        borderRadius={10}
                        borderWidth={1}
                        borderColor={
                          seleccionada ? color.primary : color.border
                        }
                        bg={
                          seleccionada ? color.primary + "20" : color.surface
                        }
                      >
                        <Text
                          size="sm"
                          color={
                            seleccionada ? color.primary : color.textPrimary
                          }
                        >
                          {categoria}
                        </Text>
                      </Box>
                    </Pressable>
                  );
                })}
              </HStack>
            </ScrollView>

            <HStack space="md">
              <VStack flex={1} space="xs">
                <Text size="sm" color={color.textSecondary}>
                  Precio min (USD)
                </Text>
                <Input
                  variant="outline"
                  size="md"
                  borderRadius={10}
                  borderColor={color.primary}
                >
                  <InputField
                    keyboardType="numeric"
                    color={color.textPrimary}
                    value={viewmodel.precioMin}
                    onChangeText={viewmodel.setPrecioMin}
                    placeholder="0"
                  />
                </Input>
              </VStack>
              <VStack flex={1} space="xs">
                <Text size="sm" color={color.textSecondary}>
                  Precio max (USD)
                </Text>
                <Input
                  variant="outline"
                  size="md"
                  borderRadius={10}
                  borderColor={color.primary}
                >
                  <InputField
                    keyboardType="numeric"
                    color={color.textPrimary}
                    value={viewmodel.precioMax}
                    onChangeText={viewmodel.setPrecioMax}
                    placeholder="Sin tope"
                  />
                </Input>
              </VStack>
            </HStack>
          </Box>

          <Text size="2xl" fontWeight="$bold" color={color.textPrimary}>
            Catalogo
          </Text>

          {viewmodel.errorCatalogo && (
            <Text size="sm" color="#EF4444">
              {viewmodel.errorCatalogo}
            </Text>
          )}

          {viewmodel.cargandoCatalogo && (
            <Text size="sm" color={color.textSecondary}>
              Cargando productos...
            </Text>
          )}

          {!viewmodel.cargandoCatalogo && viewmodel.productos.length === 0 && (
            <Text size="sm" color={color.textSecondary}>
              No hay productos disponibles con esos filtros.
            </Text>
          )}

          {/* Tarjetas: 2 columnas en wide, 1 en móvil */}
          {isWideScreen ? (
            <VStack space="md">
              {filasProductos.map((fila, indiceFila) => (
                <HStack key={`fila-${indiceFila}`} space="md" alignItems="stretch">
                  {fila.map((producto) => (
                    <Box key={producto.codigo} flex={1}>
                      <TarjetaCatalogo
                        producto={producto}
                        color={color}
                        onAgregar={handleAgregar}
                      />
                    </Box>
                  ))}
                  {/* Placeholder para mantener ancho si la fila queda impar */}
                  {fila.length === 1 && <Box flex={1} />}
                </HStack>
              ))}
            </VStack>
          ) : (
            <VStack space="md">
              {viewmodel.productos.map((producto) => (
                <TarjetaCatalogo
                  key={producto.codigo}
                  producto={producto}
                  color={color}
                  onAgregar={handleAgregar}
                />
              ))}
            </VStack>
          )}
        </VStack>
      </ScrollView>

      {/* Dialog del carrito */}
      <Modal
        isOpen={carritoAbierto}
        onClose={() => cerrarCarrito()}
        size="lg"
      >
        <ModalBackdrop bgColor="rgba(0,0,0,0.5)" />
        <ModalContent
          mx="$6"
          my="$8"
          bg={color.surface}
          borderRadius="$xl"
          style={{ maxHeight: "85%" }}
        >
          <ModalHeader
            borderBottomWidth={1}
            borderBottomColor={color.border}
            pb="$3"
          >
            <Text size="lg" fontWeight="$bold" color={color.textPrimary}>
              Carrito de compras
            </Text>
            <ModalCloseButton>
              <Text size="xl" color={color.textSecondary}>
                X
              </Text>
            </ModalCloseButton>
          </ModalHeader>

          <ModalBody>
            <ScrollView showsVerticalScrollIndicator={false}>
              <VStack space="md" pt="$4">
                {items.length === 0 ? (
                  <Text size="sm" color={color.textSecondary}>
                    Tu carrito esta vacio.
                  </Text>
                ) : (
                  items.map((item) => (
                    <Box
                      key={item.producto.codigo}
                      bg={color.background}
                      p="$3"
                      borderRadius="$lg"
                      borderWidth={1}
                      borderColor={color.border}
                    >
                      <Text
                        size="md"
                        fontWeight="$bold"
                        color={color.textPrimary}
                      >
                        {item.producto.nombre}
                      </Text>
                      <Text size="sm" color={color.textSecondary}>
                        Cantidad: {item.cantidad} · $
                        {formatearMonto(
                          item.producto.precioUSD * item.cantidad,
                        )}{" "}
                        USD
                      </Text>
                      <Button
                        mt="$2"
                        size="sm"
                        variant="outline"
                        borderRadius={10}
                        borderColor={color.border}
                        onPress={() =>
                          quitarDelCarrito(item.producto.codigo)
                        }
                      >
                        <ButtonText color={color.textPrimary}>
                          Quitar del carrito
                        </ButtonText>
                      </Button>
                    </Box>
                  ))
                )}

                {items.length > 0 && (
                  <Box
                    mt="$2"
                    p="$3"
                    borderRadius="$lg"
                    borderWidth={1}
                    borderColor={color.border}
                  >
                    <Text
                      size="md"
                      fontWeight="$bold"
                      color={color.textPrimary}
                    >
                      Resumen
                    </Text>
                    <Text size="sm" color={color.textSecondary} mt="$1">
                      USD: ${formatearMonto(montoUSD)}
                    </Text>
                    <Text size="sm" color={color.textSecondary}>
                      Bs: {formatearMonto(montoBs)}
                    </Text>
                    <Text size="sm" color={color.textSecondary}>
                      EUR: {formatearMonto(montoEUR)}
                    </Text>
                  </Box>
                )}
              </VStack>
            </ScrollView>
          </ModalBody>

          <ModalFooter borderTopWidth={1} borderTopColor={color.border} pt="$3">
            <Button
              size="md"
              variant="outline"
              borderRadius={10}
              borderColor={color.border}
              mr="$3"
              onPress={() => cerrarCarrito()}
            >
              <ButtonText color={color.textPrimary}>Cerrar carrito</ButtonText>
            </Button>
            <Button
              size="md"
              borderRadius={10}
              bgColor={color.primary}
              disabled={items.length === 0}
              onPress={() => setConfirmacionAbierta(true)}
            >
              <ButtonText>Pagar</ButtonText>
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <ConfirmDialog
        abierto={confirmacionAbierta}
        titulo="Confirmar pago"
        mensaje={`¿Estas seguro de pagar $${formatearMonto(montoUSD)} USD?`}
        textoAceptar="Aceptar"
        textoCancelar="Cancelar"
        onAceptar={handlePagar}
        onCancelar={() => setConfirmacionAbierta(false)}
        cargando={viewmodel.pagando}
      />
    </>
  );
}
