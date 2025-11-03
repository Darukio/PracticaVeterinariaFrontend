import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import * as yup from "yup";
import usePropietario from "../hooks/usePropietario";

// Definimos el esquema de validación con Yup.
// - `nombre` es obligatorio, se recorta y debe tener al menos 2 caracteres.
// - `telefono` y `email` son opcionales: transformamos cadenas vacías a `undefined`
//   para que Yup no aplique las reglas de formato si el campo está vacío.
const schema = yup.object({
  nombre: yup
    .string()
    .trim()
    .required("El nombre es obligatorio")
    .min(2, "El nombre debe tener al menos 2 caracteres"),
  telefono: yup
    .string()
    .trim()
    // Si el usuario envía una cadena vacía la convertimos a undefined
    // para que el campo sea tratado como no presente.
    .transform((v) => (v === "" ? undefined : v))
    .matches(/^[0-9+\s()\-]{7,20}$/, "Teléfono inválido")
    .notRequired(),
  email: yup
    .string()
    .trim()
    .transform((v) => (v === "" ? undefined : v))
    .email("Email inválido")
    .notRequired(),
});

export default function PropietarioForm() {
  // Obtenemos el parámetro `id` de la ruta para saber si editamos o creamos
  const { id } = useParams();
  const isEditing = Boolean(id);

  // Hook personalizado que expone datos y acciones para un propietario.
  const { propietario, loading, error, createPropietario, updatePropietario } =
    usePropietario(id);

  // Estado local del formulario. Mantiene los valores de los inputs.
  const [form, setForm] = useState({ nombre: "", telefono: "", email: "" });
  // Estado para errores de validación por campo.
  const [errors, setErrors] = useState({});
  // Estado que indica si el formulario se está enviando (evita dobles envíos).
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Cuando cargamos un propietario (modo edición) rellenamos el formulario.
  useEffect(() => {
    if (!propietario) return;
    setForm({
      nombre: propietario.nombre ?? "",
      telefono: propietario.telefono ?? "",
      email: propietario.email ?? "",
    });
  }, [propietario]);

  // Manejador genérico para actualizar el estado del formulario.
  // Además, si había un error para ese campo lo borramos al modificarlo.
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  // Validación por campo cuando el usuario abandona un input (onBlur).
  // Usamos `validateAt` de Yup para validar solo el campo objetivo.
  const handleBlur = async (e) => {
    const { name } = e.target;
    try {
      await schema.validateAt(name, form);
      // Si pasa la validación, removemos cualquier error anterior.
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    } catch (err) {
      // Si falla, guardamos el mensaje de error para mostrarlo en la UI.
      setErrors((prev) => ({ ...prev, [name]: err.message }));
    }
  };

  // Manejador del envío del formulario.
  // Pasos principales:
  // 1) prevenir el comportamiento por defecto del navegador (recarga)
  // 2) preparar el payload (recortar strings)
  // 3) validar todo el payload con Yup (no abortEarly para recoger todos los errores)
  // 4) llamar a la API vía los hooks (crear o actualizar)
  // 5) navegar de vuelta a la lista o mostrar errores
  const onSubmit = async (e) => {
    e.preventDefault(); // evita la recarga de la página
    setSubmitting(true);
    setErrors({});

    const payload = {
      nombre: (form.nombre || "").trim(),
      telefono: (form.telefono || "").trim(),
      email: (form.email || "").trim(),
    };

    try {
      // Validamos todo el objeto; `abortEarly: false` recopila todos los errores
      await schema.validate(payload, { abortEarly: false });

      if (isEditing) {
        // Modo edición: actualizamos
        await updatePropietario(payload);
        alert("Actualizado");
      } else {
        // Modo creación: creamos nuevo propietario
        await createPropietario(payload);
        alert("Creado");
      }
      // Volver a la lista de propietarios
      navigate("/propietarios");
    } catch (err) {
      if (err.name === "ValidationError") {
        // Si Yup devuelve errores, construimos un objeto { campo: mensaje }
        const fieldErrors = {};
        err.inner.forEach((e) => {
          if (e.path) fieldErrors[e.path] = e.message;
        });
        setErrors(fieldErrors);
      } else {
        // Otros errores (API, red, etc.) se muestran en un alert simple.
        alert("Error: " + (err.message || err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Si estamos cargando datos en modo edición mostramos un estado intermedio.
  if (loading && isEditing) return <div className="card">Cargando...</div>;

  // Estructura del formulario. Observaciones para la clase:
  // - Usamos `noValidate` en el form para desactivar la validación HTML nativa
  //   y manejarla con Yup/JS.
  // - Cada input tiene `onChange` y `onBlur` para actualización y validación puntual.
  // - Mostramos mensajes de error por campo desde el estado `errors`.
  return (
    <div className="card">
      <h2>{isEditing ? "Editar propietario" : "Nuevo propietario"}</h2>
      {error && <div className="error">Error: {error}</div>}

      <form onSubmit={onSubmit} className="form" noValidate>
        <label>
          Nombre
          {/* Campo obligatorio. `required` sirve como declaración semántica, pero
              la validación real la hacemos con Yup en onSubmit/handleBlur. */}
          <input
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            onBlur={handleBlur}
            required
          />
          {errors.nombre && <div className="error">{errors.nombre}</div>}
        </label>

        <label>
          Teléfono
          {/* Campo opcional. El placeholder aclara que es opcional. */}
          <input
            name="telefono"
            value={form.telefono}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Opcional"
          />
          {errors.telefono && <div className="error">{errors.telefono}</div>}
        </label>

        <label>
          Email
          {/* Tipo email para brindar ayuda en navegadores, pero seguimos validando con Yup. */}
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Opcional"
          />
          {errors.email && <div className="error">{errors.email}</div>}
        </label>

        <div>
          {/* Botón principal: submit. Se desactiva si ya se está enviando o cargando datos. */}
          <button
            className="btn"
            type="submit"
            disabled={submitting || loading}
          >
            {submitting || loading ? "Guardando..." : "Guardar"}
          </button>
          {/* Botón secundario: cancelar y volver a la lista. */}
          <button
            type="button"
            className="btn alt"
            onClick={() => navigate("/propietarios")}
            disabled={submitting || loading}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
