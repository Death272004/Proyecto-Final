**Registro de Estudiantes — Documentación**

- **Repositorio / Archivos**: `Fromularo.HTM` (principal), `Style.HTML` (hoja de estilos embebida/externa).

**Resumen**:

- Este proyecto es un formulario HTML/JS para registrar estudiantes en una tabla dinámica en la página. No hay persistencia en disco (no usa localStorage ni servidor): los datos viven en memoria durante la sesión de la página.

**Cómo probar**:

- Abrir `Fromularo.HTM` en un navegador moderno (Chrome/Edge/Firefox).
- Completar el formulario "Nuevo estudiante" y hacer clic en "Agregar estudiante".
- Verás el registro agregado a la tabla y el contador actualizado. Puedes eliminar filas con el botón "Eliminar" o borrar todo con "Borrar todo".

**Estructura del HTML (elementos importantes)**:

- `div.contenedor-principal`: contenedor principal de la interfaz.
- `#contador-estudiantes` (elemento `div`): muestra el número de estudiantes registrados.
- `form#form-estudiante`: formulario principal con campos:
  - `input#nombre` (type="text"): nombre del estudiante.
  - `input#apellido` (type="text"): apellido del estudiante.
  - `input#email` (type="email"): correo electrónico.
  - `input#edad` (type="number", `min="18"`, `max="100"`): edad.
  - `input#carrera` (type="text"): carrera.
  - `input[type="submit"]` (valor "Agregar estudiante") para enviar.
  - `input#limpiar-form` (type="reset") para limpiar el formulario.
- `button#borrar-todo`: botón para eliminar todos los estudiantes.
- `table#tabla` > `tbody#cuerpo-tabla`: tabla que muestra los registros.
- `div#empty-state`: mensaje que aparece cuando no hay estudiantes.
- Elementos `.error` con ids `error-nombre`, `error-apellido`, `error-email`, `error-edad`, `error-carrera`: contenedores para mensajes de validación.

**Variables JS globales**:

- `let estudiantes = []`: array en memoria que contiene objetos estudiante registrados.
- `const form = document.getElementById("form-estudiante")`: referencia al formulario.
- `const tablaCuerpo = document.getElementById("cuerpo-tabla")`: referencia al cuerpo de la tabla.
- `const emptyState = document.getElementById("empty-state")`: referencia al estado vacío.
- `const contadorElem = document.getElementById("contador-estudiantes")`: referencia al contador visible.
- `const btnBorrarTodo = document.getElementById("borrar-todo")`: referencia al botón de borrar todo.

**Funciones y su comportamiento**:

- `pluralize(n)`:

  - Entrada: `n` (número).
  - Retorna: si `n === 1` -> "1 estudiante", sino -> "X estudiantes".
  - Uso: construir texto legible para `#contador-estudiantes`.

- `actualizarContador()`:

  - Actualiza el `textContent` de `contadorElem` usando `pluralize(estudiantes.length)`.
  - Llamada después de cualquier cambio en `estudiantes` o en `renderTabla()`.

- `limpiarErrores()`:

  - Selecciona todos los elementos con clase `.error` y limpia su `textContent`.
  - Uso: antes de validar para evitar mensajes antiguos.

- `validarEmail(email)`:

  - Comprueba formato básico mediante la expresión regular `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
  - Retorna `true` si el email cumple el patrón, `false` en caso contrario.
  - Nota: es una validación sencilla; no garantiza existencia del dominio.

- `validarFormulario(values)`:

  - `values` es un objeto con propiedades: `nombre`, `apellido`, `email`, `edad`, `carrera`.
  - Ejecuta `limpiarErrores()` al inicio.
  - Validaciones y condiciones implementadas:
    - `nombre` obligatorio: si está vacío, pone mensaje en `#error-nombre` y marca `valido = false`.
    - `apellido` obligatorio: si está vacío, mensaje en `#error-apellido`.
    - `email` obligatorio: si vacío, mensaje en `#error-email`; si presente pero `validarEmail` devuelve `false`, muestra "Formato de email inválido".
    - `edad` obligatorio: condición `if (!values.edad && values.edad !== 0)` detecta ausencia. Luego verifica `isNaN(values.edad) || values.edad < 18 || values.edad > 100` y muestra "Edad debe estar entre 18 y 100".
      - Nota de detalle: el formulario fuerza `min=18` y `max=100`, pero la validación JS vuelve a asegurarlo.
    - `carrera` obligatorio: si vacío, mensaje en `#error-carrera`.
  - Retorna `true` si todas las validaciones pasan, `false` si hay algún error.

- `renderTabla()`:

  - Limpia `tablaCuerpo.innerHTML` y decide mostrar `emptyState` según `estudiantes.length`.
  - Si hay estudiantes, oculta `emptyState` y por cada estudiante `est` crea un `tr` con columnas:
    - índice (i + 1), `nombre`, `apellido`, `email`, `edad`, `carrera`, y una celda con botón `Eliminar` con clase `.btn-eliminar` y atributo `data-id` con `est.id`.
  - Antes de insertar `nombre`, `apellido`, `email` y `carrera` usa `escapeHtml()` para prevenir inyección de HTML.
  - Llama a `actualizarContador()` al final para sincronizar el contador.

- `escapeHtml(text)`:
  - Escapa los caracteres `& < > " '` reemplazándolos por sus entidades HTML.
  - Previene la inyección de HTML / XSS al renderizar valores introducidos por el usuario.

**Eventos y flujo**:

- `form.addEventListener("submit", ...)`:

  - Previene el envío por defecto (`e.preventDefault()`).
  - Lee valores de los inputs:
    - `nombre` y `apellido` y `email` y `carrera` usan `.value.trim()`.
    - `edad` usa `parseInt(..., 10)` (puede resultar en `NaN` si vacío o inválido).
  - Crea objeto `values` con dichas propiedades.
  - Llama `validarFormulario(values)`; si retorna `false`, corta la ejecución.
  - Si válido:
    - Genera `nuevo` con `id: Date.now() + Math.floor(Math.random() * 1000)` y el spread de `values`.
      - Comportamiento: `id` es un entero basado en timestamp + aleatorio pequeño para reducir colisiones.
    - `estudiantes.push(nuevo)`.
    - Llama `renderTabla()`.
    - `form.reset()` para limpiar campos.
    - Pone foco en `#nombre`.

- `document.getElementById("tabla").addEventListener("click", ...)`:

  - Delegación de eventos: detecta clicks en botones `.btn-eliminar`.
  - Si se pulsa, extrae `data-id` y lo convierte a `Number`.
  - Pide confirmación `confirm("¿Está seguro de eliminar este estudiante?")`.
  - Si confirma, filtra `estudiantes` excluyendo el id y llama `renderTabla()`.

- `btnBorrarTodo.addEventListener("click", ...)`:

  - Si `estudiantes.length === 0` muestra `alert("No hay estudiantes para eliminar")` y corta.
  - Si hay estudiantes solicita confirmación `confirm("¿Desea eliminar todos los estudiantes?")`.
  - Si confirma pone `estudiantes = []` y llama `renderTabla()`.

- `document.addEventListener("DOMContentLoaded", ...)`:
  - Inicializa `estudiantes = []`, `renderTabla()` y `form.reset()` al cargar la página.

**Mensajes de error (UI)**:

- `#error-nombre`: "El nombre es obligatorio"
- `#error-apellido`: "El apellido es obligatorio"
- `#error-email`: "El email es obligatorio" o "Formato de email inválido"
- `#error-edad`: "La edad es obligatoria" o "Edad debe estar entre 18 y 100"
- `#error-carrera`: "La carrera es obligatoria"

**Notas técnicas y consideraciones**:

- Seguridad: se utiliza `escapeHtml()` al renderizar para reducir riesgo de XSS. Buenas prácticas ya aplicadas.
- Persistencia: actualmente no se guarda en `localStorage` ni en servidor; refrescar la página borra los registros. Si quieres, puedo añadir persistencia con `localStorage`.
- Generación de ID: se usa `Date.now() + random` — suficiente para esta demo, pero no garantiza unicidad absoluta en escenarios de alta concurrencia.
- Validación de edad: se usa tanto en atributos HTML (`min`, `max`) como en JS (doble comprobación). ParseInt puede producir `NaN` si el campo está vacío; la validación cubre ese caso.
- Usabilidad: el `form.reset()` devuelve valores por defecto; el foco se posiciona en el campo `nombre` tras agregar.

**Posibles mejoras (opcional)**:

- Añadir `localStorage` para persistencia entre sesiones.
- Reemplazar `alert`/`confirm` con modales personalizados para mejor UX.
- Añadir capacidad de editar registros (botón "Editar" que rellene el formulario y actualice el objeto en `estudiantes`).
- Añadir paginación o búsqueda si la lista crece mucho.
- Validación más completa del email (o verificación de existencia de dominio mediante llamada al servidor).

Si quieres, aplico alguna mejora (por ejemplo: añadir `localStorage` para persistencia). Dime cuál prefieres y la implemento.
