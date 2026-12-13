import { useCallback, useEffect, useState } from "react";
import { useWindowDimensions } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  Box, Text, VStack, HStack, ScrollView, Input, InputField,
  Button, ButtonText, Modal, ModalBackdrop, ModalContent,
  ModalHeader, ModalBody, ModalCloseButton, ModalFooter, Pressable,
} from "@gluestack-ui/themed";
import { useAppTheme } from "../../../Theme/ThemeManager";
import { AdminProduct } from "../Data/Models/Product";
import { ProductoPersistible } from "../HomeUser/HomeUserViewModel";
import { useHomeAdminViewModel } from "./HomeAdminViewModel";

const cardShadow = { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 2 };

function PriceInput({ symbol, placeholder, value, onChangeText, color }: {
  symbol: string; placeholder: string; value: string; onChangeText: (t: string) => void; color: any;
}) {
  return (
    <HStack alignItems="center" borderRadius={10} borderWidth={1} borderColor={color.primary} overflow="hidden">
      <Box bg={color.surface} px="$3" py="$3" borderRightWidth={1} borderRightColor={color.border}>
        <Text size="md" fontWeight="$bold" color={color.textSecondary}>{symbol}</Text>
      </Box>
      <Input flex={1} variant="outline" size="md">
        <InputField placeholder={placeholder} keyboardType="numeric" color={color.textPrimary} value={value} onChangeText={onChangeText} />
      </Input>
    </HStack>
  );
}

export function InventorySection() {
  const { color } = useAppTheme();
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 768;
  const viewmodel = useHomeAdminViewModel();
  const [showModal, setShowModal] = useState(false);
  const [productoEditando, setProductoEditando] = useState<AdminProduct | null>(null);
  const [empleadoSeleccionadoId, setEmpleadoSeleccionadoId] = useState<number | null>(null);

  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [stock, setStock] = useState("");
  const [precioUSD, setPrecioUSD] = useState("");
  const [categoria, setCategoria] = useState("");
  const [tipo, setTipo] = useState("");
  const [comision, setComision] = useState("");

  useFocusEffect(
    useCallback(() => {
      viewmodel.cargarProductosAdmin();
    }, [viewmodel.cargarProductosAdmin])
  );

  useEffect(() => {
    if (empleadoSeleccionadoId === null && viewmodel.empleadosDelAdmin.length > 0) {
      setEmpleadoSeleccionadoId(viewmodel.empleadosDelAdmin[0].id);
    }
  }, [viewmodel.empleadosDelAdmin, empleadoSeleccionadoId]);

  const resetForm = () => {
    setNombre(""); setDescripcion(""); setStock("");
    setPrecioUSD(""); setCategoria(""); setTipo(""); setComision("");
    setProductoEditando(null);
  };

  const abrirModalCrear = () => {
    resetForm();
    setShowModal(true);
  };

  const abrirModalEditar = (producto: AdminProduct) => {
    setProductoEditando(producto);
    setNombre(producto.nombre);
    setDescripcion(producto.descripcion);
    setStock(String(producto.stock));
    setPrecioUSD(String(producto.precioUSD));
    setCategoria(producto.categoria);
    setTipo(producto.tipo);
    setComision(String(producto.comisionVenta));
    const idEmpleado = Number(producto.idUsuario);
    if (!Number.isNaN(idEmpleado) && idEmpleado > 0) {
      setEmpleadoSeleccionadoId(idEmpleado);
    }
    setShowModal(true);
  };

  const handleClose = () => {
    resetForm();
    setShowModal(false);
  };

  const handleGuardar = async () => {
    if (!empleadoSeleccionadoId) {
      return;
    }

    const datos: ProductoPersistible = {
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      categoria: categoria.trim(),
      stock: Number(stock) || 0,
      precioUSD: Number(precioUSD) || 0,
    };

    const exito = productoEditando
      ? await viewmodel.actualizarProducto(productoEditando.codigo, datos, empleadoSeleccionadoId)
      : await viewmodel.crearProducto(datos, empleadoSeleccionadoId);

    if (exito) {
      handleClose();
    }
  };

  return (
    <ScrollView bg={color.background} flex={1}>
      <VStack space="lg" p="$6">
        <Text size="2xl" fontWeight="$bold" color={color.textPrimary}>
          Inventario Detallado
        </Text>

        <Box
          bg={color.surface}
          p="$5"
          borderRadius="$xl"
          borderWidth={1}
          borderColor={color.border}
          style={cardShadow}
        >
          <Text size="lg" fontWeight="$bold" color={color.textPrimary} mb="$3">
            Productos Registrados
          </Text>

          {viewmodel.errorProductos && (
            <Text size="sm" color="#EF4444" mb="$3">{viewmodel.errorProductos}</Text>
          )}

          {viewmodel.mensajeProducto && (
            <Text size="sm" color={color.accent} mb="$3">{viewmodel.mensajeProducto}</Text>
          )}

          {viewmodel.cargandoProductos && viewmodel.productosAdmin.length === 0 ? (
            <Text size="sm" color={color.textSecondary}>Cargando productos...</Text>
          ) : viewmodel.productosAdmin.length === 0 ? (
            <Text size="sm" color={color.textSecondary}>
              No hay productos registrados
            </Text>
          ) : (
            <VStack space="md">
              {viewmodel.productosAdmin.map((producto) => (
                <Box
                  key={producto.codigo}
                  bg={color.background}
                  p="$4"
                  borderRadius="$lg"
                  borderWidth={1}
                  borderColor={color.border}
                >
                  <HStack justifyContent="space-between" alignItems="flex-start">
                    <VStack flex={1}>
                      <Text size="md" fontWeight="$bold" color={color.textPrimary}>{producto.nombre}</Text>
                      <Text size="xs" color={color.textSecondary}>Codigo: {producto.codigo}</Text>
                      <Text size="xs" color={color.textSecondary}>
                        {producto.categoria} · {producto.nombreUsuario}
                      </Text>
                    </VStack>
                    <VStack alignItems="flex-end">
                      <Text size="xs" color={color.textSecondary}>Stock</Text>
                      <Text size="md" fontWeight="$bold" color={producto.stock < 5 ? "#EF4444" : color.primary}>{producto.stock}</Text>
                      <Text size="sm" fontWeight="$bold" color={color.textPrimary}>${producto.precioUSD}</Text>
                    </VStack>
                  </HStack>
                  <HStack space="sm" mt="$3" flexWrap="wrap">
                    <Button size="sm" action="primary" bgColor={color.accent} onPress={() => abrirModalEditar(producto)}>
                      <ButtonText>Editar</ButtonText>
                    </Button>
                    <Button size="sm" action="primary" onPress={() => viewmodel.venderProducto(producto.codigo, 1)}>
                      <ButtonText>Vender 1</ButtonText>
                    </Button>
                    <Button size="sm" action="negative" onPress={() => viewmodel.eliminarProducto(producto.codigo)}>
                      <ButtonText>Eliminar</ButtonText>
                    </Button>
                  </HStack>
                </Box>
              ))}
            </VStack>
          )}

          <Button
            size="md"
            variant="solid"
            action="primary"
            borderRadius={10}
            bgColor={color.primary}
            mt="$4"
            onPress={abrirModalCrear}
          >
            <ButtonText>+ Agregar Producto</ButtonText>
          </Button>
        </Box>
      </VStack>

      <Modal isOpen={showModal} onClose={handleClose} size={isWideScreen ? "lg" : "full"}>
        <ModalBackdrop bgColor="rgba(0,0,0,0.5)" />
        <ModalContent mx="$6" my="$8" bg={color.surface} borderRadius="$xl" style={{ maxHeight: "85%" }}>
          <ModalHeader borderBottomWidth={1} borderBottomColor={color.border} pb="$3">
            <Text size="lg" fontWeight="$bold" color={color.textPrimary}>
              {productoEditando ? "Editar Producto" : "Agregar Producto"}
            </Text>
            <ModalCloseButton>
              <Text size="xl" color={color.textSecondary}>X</Text>
            </ModalCloseButton>
          </ModalHeader>

          <ModalBody>
            <ScrollView showsVerticalScrollIndicator={false}>
              <VStack space="md" pt="$4">
                {productoEditando && (
                  <Text size="sm" color={color.textSecondary}>Codigo: {productoEditando.codigo}</Text>
                )}

                <Input variant="outline" size="md" borderRadius={10} borderColor={color.primary}>
                  <InputField placeholder="Nombre" color={color.textPrimary} value={nombre} onChangeText={setNombre} />
                </Input>

                <Input variant="outline" size="md" borderRadius={10} borderColor={color.primary}>
                  <InputField placeholder="Descripcion" color={color.textPrimary} value={descripcion} onChangeText={setDescripcion} />
                </Input>

                <HStack space="md">
                  <Input variant="outline" size="md" flex={1} borderRadius={10} borderColor={color.primary}>
                    <InputField placeholder="Stock" keyboardType="numeric" color={color.textPrimary} value={stock} onChangeText={setStock} />
                  </Input>
                  <Input variant="outline" size="md" flex={1} borderRadius={10} borderColor={color.primary}>
                    <InputField placeholder="Tipo (solo visual)" color={color.textPrimary} value={tipo} onChangeText={setTipo} />
                  </Input>
                </HStack>

                <Input variant="outline" size="md" borderRadius={10} borderColor={color.primary}>
                  <InputField placeholder="Categoria" color={color.textPrimary} value={categoria} onChangeText={setCategoria} />
                </Input>

                <Text size="md" fontWeight="$bold" color={color.textPrimary} mt="$2">
                  Precios
                </Text>

                <PriceInput symbol="$" placeholder="Precio Dolares (USD)" value={precioUSD} onChangeText={setPrecioUSD} color={color} />
                <Text size="xs" color={color.textSecondary}>
                  Solo se guarda el precio en USD.
                </Text>

                <Text size="md" fontWeight="$bold" color={color.textPrimary} mt="$2">
                  Asignacion
                </Text>

                {viewmodel.empleadosDelAdmin.length === 0 ? (
                  <Text size="sm" color={color.textSecondary}>
                    No hay empleados asignados
                  </Text>
                ) : (
                  <VStack space="sm">
                    {viewmodel.empleadosDelAdmin.map((empleado) => (
                      <Pressable key={empleado.id} onPress={() => setEmpleadoSeleccionadoId(empleado.id)}>
                        <Box
                          bg={empleadoSeleccionadoId === empleado.id ? color.primary + "15" : color.background}
                          p="$3"
                          borderRadius="$lg"
                          borderWidth={1}
                          borderColor={empleadoSeleccionadoId === empleado.id ? color.primary : color.border}
                        >
                          <Text size="sm" fontWeight="$bold" color={color.textPrimary}>{empleado.nombre}</Text>
                          <Text size="xs" color={color.textSecondary}>@{empleado.usuario}</Text>
                        </Box>
                      </Pressable>
                    ))}
                  </VStack>
                )}

                <HStack alignItems="center" borderRadius={10} borderWidth={1} borderColor={color.primary} overflow="hidden">
                  <Box bg={color.surface} px="$3" py="$3" borderRightWidth={1} borderRightColor={color.border}>
                    <Text size="md" fontWeight="$bold" color={color.textSecondary}>%</Text>
                  </Box>
                  <Input flex={1} variant="outline" size="md">
                    <InputField placeholder="Comision por venta (solo visual)" keyboardType="numeric" color={color.textPrimary} value={comision} onChangeText={setComision} />
                  </Input>
                </HStack>
              </VStack>
            </ScrollView>
          </ModalBody>

          <ModalFooter borderTopWidth={1} borderTopColor={color.border} pt="$3">
            <Button
              size="md"
              variant="solid"
              action="primary"
              borderRadius={10}
              bgColor={color.primary}
              isDisabled={viewmodel.guardandoProducto || !empleadoSeleccionadoId || viewmodel.empleadosDelAdmin.length === 0}
              onPress={handleGuardar}
            >
              <ButtonText>
                {viewmodel.guardandoProducto
                  ? "Guardando..."
                  : productoEditando
                    ? "Guardar cambios"
                    : "Agregar Producto"}
              </ButtonText>
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </ScrollView>
  );
}
