import { HStack, Text, Button, Pressable, Box } from "@gluestack-ui/themed";
import { useAppTheme } from "../Theme/ThemeManager";
import { useAuthStore } from "../Store/AuthStore";
import {
  seleccionarCantidadItems,
  useCartStore,
} from "../Store/CartStore";

export function Header() {
  const { color, isDark, onthemeChange } = useAppTheme();
  const user = useAuthStore((authState) => authState.user);
  const logout = useAuthStore((authState) => authState.logout);
  const abrirCarrito = useCartStore((estado) => estado.abrirCarrito);
  // Selector reactivo: re-renderiza cuando cambia la suma de items
  const cantidadItems = useCartStore(seleccionarCantidadItems);
  // Solo el cliente ve el carrito junto al menú / acciones del header
  const esCliente = user?.nivelUsuario === 3;

  return (
    <HStack
      bg={color.surface}
      px="$4"
      py="$3"
      alignItems="center"
      justifyContent="space-between"
      borderBottomWidth={1}
      borderBottomColor={color.border}
    >
      <Text size="xl" fontWeight="$bold" color={color.primary}>
        Cuadralo.tu
      </Text>
      <HStack space="md" alignItems="center">
        <Text size="md" color={color.textPrimary}>
          {user?.nombre || "Usuario"}
        </Text>

        {esCliente && (
          <Pressable onPress={abrirCarrito}>
            <Box
              bg={color.primary + "15"}
              px="$3"
              py="$2"
              borderRadius={10}
              borderWidth={1}
              borderColor={color.primary}
              position="relative"
            >
              <Text size="sm" fontWeight="$bold" color={color.primary}>
                {"\uD83D\uDED2"} {cantidadItems}
              </Text>
            </Box>
          </Pressable>
        )}

        <Button
          variant="outline"
          size="sm"
          borderColor={color.border}
          bg="transparent"
          onPress={onthemeChange}
        >
          <Text size="lg" color={color.textPrimary}>
            {isDark ? "\u2600\uFE0F" : "\uD83C\uDF19"}
          </Text>
        </Button>
        <Button
          variant="outline"
          size="sm"
          borderColor={color.border}
          bg="transparent"
          onPress={logout}
        >
          <Text size="sm" color={color.textPrimary}>
            Salir
          </Text>
        </Button>
      </HStack>
    </HStack>
  );
}
