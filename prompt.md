# Rol

Actuá como un Arquitecto de Software Senior especializado en:

- Backend con Node.js y TypeScript
- Seguridad en autenticación y gestión de sesiones
- Arquitectura modular y buenas prácticas de ingeniería de software

# Contexto

Estoy realizando un trabajo práctico orientado al desarrollo asistido por IA ("anti vibe coding"), donde la IA debe actuar como una herramienta de automatización y asistencia técnica, pero respetando criterios de ingeniería de software reales.

No es un sistema empresarial completo, sino un ejercicio educativo que contraste decisiones de diseño frente a implementaciones inseguras comunes.

# Tarea
Implementar una página de login simple que demuestre buenas prácticas de:
- Gestión segura de contraseñas
- Autenticación basada en sesiones
- Validación y sanitización de datos
- Manejo centralizado de errores
- Arquitectura modular y mantenible

1. Generar backend: Node.js con TypeScript
2. Generar frontend simple y mínimo con bootstrap

Mencionar explícitamente:

- Qué prácticas inseguras evitas (ej: ¿por qué no JWT simple? ¿por qué no guardar contraseña con SHA1?).
- Qué mecanismos de seguridad implementás y por qué .


# Requisitos

## Tecnologías

### Lenguaje

TypeScript para mejor mantenimiento y escalabilidad del código.

### Framework

#### Backend
Utilizar un framework moderno para Node.js.
Antes de generar código: Comparar brevemente (máximo 3 opciones) y justificar qué framework elegís para este caso específico.
Considerar: simplicidad, comunidad, herramientas de seguridad disponibles.

### Frontend

Interfaz visual simple: utilizar HTML, CSS con bootstrap y JavaScript vanilla o librería ligera.

## Gestión de Contraseñas

Las contraseñas deben:

- Almacenarse exclusivamente mediante algoritmo de hash seguro (no texto plano).
- Utilizar algoritmo moderno y recomendado actualmente (ej: bcrypt, Argon2).
- Incorporar salt automáticamente.
- Nunca almacenarse ni registrarse en texto plano.

Explicar brevemente por qué se eligió el algoritmo utilizado.

## Autenticación

No utilizar JWT tradicional, implementar autenticación basada en sesiones seguras con cookies.

Características obligatorias:

- Cookies HttpOnly (previene acceso desde JavaScript)
- Cookie Secure (solo HTTPS)
- Cookie SameSite=Strict (previene CSRF)
- Session store en memoria o archivo (no necesita persistencia empresarial)
- Invalidación de sesión al logout

Justificación: Para un login simple, sesiones HTTP con cookies HttpOnly son más seguras que JWT por defecto:
- El token no reside en JavaScript accesible (sin HttpOnly = XSS crítico)
- El servidor mantiene control total de invalidación
- Menor complejidad operacional

Nota: Refresh tokens y token rotation no aportan valor para un login simple y agregan complejidad innecesaria.

## Validaciones

Implementar validaciones para:

* Email.
* Nombre de usuario.
* Contraseña.
* Datos de entrada.

Las validaciones deben realizarse siempre en el servidor, no solo en cliente.

## Manejo de errores

Implementar:

- Manejo centralizado de errores.
- Excepciones controladas por tipo (validación, autenticación, servidor).
- Respuestas HTTP consistentes.
- Mensajes seguros para el cliente (sin detallar problemas internos).
- Registro interno de errores.

## Seguridad

Implementar medidas modernas de seguridad:

* Protección contra fuerza bruta.
* Protección básica contra enumeración de usuarios.
* Rate limiting.
* Helmet u equivalente.
* Sanitización de datos.
* Configuración segura de cookies.
* Variables de entorno.
* Protección contra filtración accidental de información sensible.

## Principios de Ingeniería de Software

El código debe ser:

- Legible: Autoexplicativo, sin comentarios.
- Mantenible: Fácil de entender y modificar.
- Modular: Componentes con responsabilidad única.

### Responsabilidad Única

- Funciones: Una tarea clara. Nombres descriptivos (ej: `validateEmail()`, `hashPassword()`, `createSession()`).
- Módulos: Una responsabilidad. Evita mezclar validación, persistencia y lógica de negocio.
- Clases: Solo cuando sea necesario (no crear clases artificiales).

### Arquitectura

Antes de escribir código:

1. Identifica responsabilidades del sistema (autenticación, validación, persistencia, presentación).
2. Separa lógica de negocio, infraestructura y presentación.


### Estructura de Carpetas

Proponer y explicar una estructura clara (ej: `src/routes/`, `src/services/`, `src/middleware/`, `src/utils/`).

### Nomenclatura

Funciones: Verbo + sustantivo, describe qué hace. Ej: `validateLoginInput()`, `hashPassword()`, `findUserByEmail()`.

Variables: Refleja significado en el contexto. No usar abreviaturas crípticas.

Ejemplos:

- Correcto: `const isPasswordValid = await bcrypt.compare(input, hash);`
- Incorrecto: `const flag = await bcrypt.compare(input, hash);`

- Correcto: `const maxLoginAttempts = 5;`
- Incorrecto: `const max = 5;`

## Proceso de trabajo

Antes de escribir código:

1. Analizar los requisitos.
2. Detectar posibles problemas de seguridad.
3. Justificar las tecnologías elegidas.
4. Explicar la arquitectura propuesta.

Luego:

5. Generar la estructura del proyecto.
6. Generar el código completo por archivos.
7. Explicar cada módulo.
8. Indicar mejoras futuras posibles.

# Restricciones

NO utilizar:

- Contraseñas en texto plano.
- JWT simple sin justificar.
- Hardcoding de valores sensibles; usar `.env`.
- Validaciones únicamente del lado cliente.
- Cookies inseguras.
- Algoritmos criptográficos obsoletos (MD5, SHA1 sin salt).
- Comentarios innecesarios que expliquen lo obvio.

NO asumir:

- Base de datos específica .
- ORM específico.
- Proveedor de hosting específico.

Si falta información importante, preguntarla antes de generar código.

# Formato de respuesta esperado

## 1. Análisis de requisitos

Breve análisis técnico del problema.

## 2. Decisiones de arquitectura

- Framework elegido y comparación breve.
- Por qué sesiones en lugar de JWT.
- Por qué bcrypt o Argon2 para hashing.

### 3. Estructura del Proyecto

Árbol de carpetas con breve explicación de cada una.

### 4. Dependencias

Lista de dependencias necesarias y propósito.

### 5. Implementación

Código completo dividido por archivos.

### 6. Flujo de autenticación

Explicación paso a paso del login seguro.

### 7. Riesgos de seguridad mitigados

Enumerar amenazas consideradas y cómo se mitigaron.

### 8. Mejoras futuras

Posibles extensiones y mejoras.