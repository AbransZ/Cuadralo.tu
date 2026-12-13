import {
  Button,
  ButtonText,
  Modal,
  ModalBackdrop,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  Text,
  VStack,
} from "@gluestack-ui/themed";
import { useAppTheme } from "../Theme/ThemeManager";

interface ConfirmDialogProps {
  abierto: boolean;
  titulo: string;
  mensaje: string;
  textoAceptar?: string;
  textoCancelar?: string;
  onAceptar: () => void;
  onCancelar: () => void;
  cargando?: boolean;
}

// Dialogo de confirmacion reutilizable (aceptar / cancelar)
export function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  textoAceptar = "Aceptar",
  textoCancelar = "Cancelar",
  onAceptar,
  onCancelar,
  cargando = false,
}: ConfirmDialogProps) {
  const { color } = useAppTheme();

  return (
    <Modal isOpen={abierto} onClose={onCancelar} size="md">
      <ModalBackdrop bgColor="rgba(0,0,0,0.5)" />
      <ModalContent mx="$6" bg={color.surface} borderRadius="$xl">
        <ModalHeader borderBottomWidth={1} borderBottomColor={color.border} pb="$3">
          <Text size="lg" fontWeight="$bold" color={color.textPrimary}>
            {titulo}
          </Text>
        </ModalHeader>

        <ModalBody>
          <VStack space="md" pt="$4">
            <Text size="md" color={color.textSecondary}>
              {mensaje}
            </Text>
          </VStack>
        </ModalBody>

        <ModalFooter borderTopWidth={1} borderTopColor={color.border} pt="$3">
          <Button
            size="md"
            variant="outline"
            borderRadius={10}
            borderColor={color.border}
            mr="$3"
            onPress={onCancelar}
            disabled={cargando}
          >
            <ButtonText color={color.textPrimary}>{textoCancelar}</ButtonText>
          </Button>
          <Button
            size="md"
            variant="solid"
            borderRadius={10}
            bgColor={color.primary}
            onPress={onAceptar}
            disabled={cargando}
          >
            <ButtonText>{cargando ? "Procesando..." : textoAceptar}</ButtonText>
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
