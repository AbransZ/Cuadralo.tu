import { useState } from "react";
import axios from "axios";
import { CreateUserRequest, CreateUserResponse } from "./Data/Models/User";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

// Opciones del select de rol en el registro
export const OPCIONES_NIVEL_USUARIO = [
  { valor: 1, etiqueta: "Administrador" },
  { valor: 2, etiqueta: "Vendedor" },
  { valor: 3, etiqueta: "Cliente" },
] as const;

export function useCreateViewModel() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [usuario, setUsuario] = useState("");
  const [contrasenia, setContrasenia] = useState("");
  const [confirmarContrasenia, setConfirmarContrasenia] = useState("");
  // Por defecto cliente (3); el usuario elige en el select
  const [nivelUsuario, setNivelUsuario] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (): Promise<CreateUserResponse | null> => {
    if (!nombre.trim()) {
      setError("El nombre es requerido");
      return null;
    }
    if (!correo.trim()) {
      setError("El correo es requerido");
      return null;
    }
    if (!correo.includes("@") || !correo.endsWith(".com")) {
      setError("Correo invalido, debe contener @ y terminar en .com");
      return null;
    }
    if (!usuario.trim()) {
      setError("El usuario es requerido");
      return null;
    }
    if (!contrasenia || contrasenia.length < 6) {
      setError("La contrasena debe tener minimo 6 caracteres");
      return null;
    }
    if (contrasenia !== confirmarContrasenia) {
      setError("Las contrasenas no coinciden");
      return null;
    }
    if (![1, 2, 3].includes(nivelUsuario)) {
      setError("Selecciona el tipo de usuario");
      return null;
    }

    setLoading(true);
    setError(null);

    const nombreTrimmed = nombre.trim();
    const correoTrimmed = correo.trim();
    const usuarioTrimmed = usuario.trim();

    try {
      const data: CreateUserRequest = {
        nombre: nombreTrimmed,
        correo: correoTrimmed,
        usuario: usuarioTrimmed,
        contrasenia,
        nivelUsuario,
      };
      const response = await axios.post<CreateUserResponse>(
        `${API_URL}/auth/create`,
        data,
      );
      return response.data;
    } catch (err) {
      setError("Error al crear cuenta, intenta de nuevo");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    nombre,
    correo,
    usuario,
    contrasenia,
    confirmarContrasenia,
    nivelUsuario,
    loading,
    error,
    setNombre,
    setCorreo,
    setUsuario,
    setContrasenia,
    setConfirmarContrasenia,
    setNivelUsuario,
    submit,
  };
}
