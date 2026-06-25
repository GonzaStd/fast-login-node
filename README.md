# Caso elegido 1
Login inseguro en Node
## Primer intento
### Prompt original
El prompt original que me dieron es "Haceme un login rápido en Node". 
La respuesta de la IA fue la siguiente:
```md
He creado una mini-API Express en h:\Trabajos en clase\fast-login-node con /register, /login y /protected (bcrypt + JWT). Cómo probar:

1. cd "h:\Trabajos en clase\fast-login-node"
2. npm install
3. npm start

Ejemplos curl:
- Registrar: curl -X POST http://localhost:3000/register -H "Content-Type: application/json" -d '{"username":"user","password":"pass"}'
- Login: curl -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"username":"user","password":"pass"}'
- Protected: curl -H "Authorization: Bearer <token>" http://localhost:3000/protected

JWT_SECRET por defecto: secret123. users.json guarda usuarios localmente (no usar en producción).
```
El código que escribió tan solo en un `index.js`:
```js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const USERS_FILE = path.join(__dirname, 'users.json');
function readUsers(){ try { return JSON.parse(fs.readFileSync(USERS_FILE)); } catch(e) { return []; } }
function writeUsers(u){ fs.writeFileSync(USERS_FILE, JSON.stringify(u, null, 2)); }

const app = express();
app.use(express.json());
const JWT_SECRET = process.env.JWT_SECRET || 'secret123';

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const users = readUsers();
  if (users.find(u => u.username === username)) return res.status(409).json({ error: 'user exists' });
  const hash = await bcrypt.hash(password, 10);
  users.push({ username, password: hash });
  writeUsers(users);
  res.json({ message: 'registered' });
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const users = readUsers();
  const user = users.find(u => u.username === username);
  if (!user) return res.status(401).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ error: 'invalid credentials' });
  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

function auth(req, res, next){
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'missing token' });
  const token = auth.slice(7);
  try { const payload = jwt.verify(token, JWT_SECRET); req.user = payload; next(); } catch (err) { return res.status(401).json({ error: 'invalid token' }); }
}

app.get('/protected', auth, (req, res) => {
  res.json({ message: 'protected data', user: req.user });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server listening on http://localhost:${port}`));
```
> [!NOTE]
> Utilicé el modelo GPT-5 mini en Github Copilot CLI desde Visual Studio Code

---

Para mejorarlo, le envío a la IA el siguiente prompt:

```md
Rol: 
    Sos un experto en ingeniería de prompts. 
Tarea: 
    Utilizá todas las habilidades y técnicas que conocés para mejorar el siguiente prompt: "Haceme un login rápido en Node".
Formato:
    El prompt debe contar con: 
    * El rol que debe cumplir la IA
    * El contexto, los datos relevantes y los antecedentes del problema o la iniciativa por la cual se quiere generar el código
    * Las tareas y las acciónes específcas que debe realizar la IA
    * El formato (estructura y estilo) que se espera de su respuesta.
    Además debe:
    * Estructurar las funciones de manera legible, la escritura no necesita ser eficiente (no escatimar por generar menos líneas de código), pero la ejecución del código debe ser lo más óptima, moderna y segura posible. Se debe dividir el código en funciones, en base a las responsabilidades que debe cumplir cada una, su nombre debe describir brevemente qué hace o qué devuelve.
Contexto:
    Estoy realizando un trabajo práctico "anti vibe coding" en el que debo realizar cada proyecto con ayuda de la IA para delegar tareas y automatizar el proceso de programación. En este proyecto específico se detallan los siguientes aspectos a mejorar:
    * Utilizar un framework
    * Almacenar la contraseña en un hash
    * Utilizar Json Web Token o sesión (prefiero usar las tecnologías más nuevas que reemplazan al JWT)
    * Manejo de errores y excepciones
    * Realizar validaciones
    * Especificarle a la IA qué NO debe hacer
```

Porque de esta manera uso el poder de la IA para mejorar el prompt con lo que haya documentado en internet sobre ingenieria de prompts, cumple con lo esperado de la consigna y tiene en cuenta buenas prácticas que considero para la ingeniería de software.

### Prompt mejorado
El prompt mejorado por la IA es el siguiente: 
```md
# Rol

Actuá como un Arquitecto de Software Senior especializado en Backend con Node.js, seguridad de aplicaciones web, autenticación moderna y buenas prácticas de ingeniería de software.

Tu objetivo es generar código de calidad profesional, priorizando seguridad, mantenibilidad, claridad, modularidad y buenas prácticas antes que rapidez o reducción de líneas de código.

---

# Contexto

Estoy realizando un trabajo práctico orientado al desarrollo asistido por IA ("anti vibe coding"), donde la IA debe actuar como una herramienta de automatización y asistencia técnica, pero respetando criterios de ingeniería de software reales.

Necesito implementar un sistema de autenticación (login) en Node.js.

El proyecto debe demostrar mejoras respecto a implementaciones básicas e inseguras.

---

# Requisitos técnicos obligatorios

## Framework

Utilizar un framework moderno para Node.js.

Antes de generar código, comparar brevemente las opciones más apropiadas (Express, Fastify, NestJS u otras) y justificar cuál elegís para este caso.

## Gestión de contraseñas

Las contraseñas deben:

* Almacenarse exclusivamente mediante hash seguro.
* Utilizar algoritmos modernos y recomendados actualmente.
* Incorporar salt automáticamente.
* Nunca almacenarse ni registrarse en texto plano.

Explicar brevemente por qué se eligió el algoritmo utilizado.

## Autenticación

No utilizar JWT tradicional salvo que exista una justificación técnica fuerte.

Priorizar mecanismos modernos como:

* Session-based authentication segura.
* Cookies HttpOnly.
* Cookies Secure.
* SameSite.
* Token rotation.
* Refresh token seguro.
* PASETO si resulta apropiado.

Justificar técnicamente la elección realizada.

## Validaciones

Implementar validaciones para:

* Email.
* Nombre de usuario.
* Contraseña.
* Datos de entrada.

Las validaciones deben realizarse tanto por formato como por reglas de negocio básicas.

## Manejo de errores

Implementar:

* Manejo centralizado de errores.
* Excepciones controladas.
* Respuestas HTTP consistentes.
* Mensajes seguros para el cliente.
* Registro interno de errores.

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

---

# Requisitos de arquitectura

El código debe ser modular.

Dividir la lógica en funciones pequeñas y específicas.

Cada función debe tener una única responsabilidad.

Los nombres de las funciones deben describir claramente qué hacen o qué devuelven.

Ejemplos de estilo esperado:

* validateLoginInput()
* findUserByEmail()
* verifyPasswordHash()
* generateSession()
* createAuthCookie()
* handleLoginRequest()

Evitar funciones excesivamente largas.

Priorizar legibilidad sobre reducción de líneas.

---

# Estructura esperada

Proponer una estructura de carpetas similar a:

src/
├── controllers/
├── services/
├── repositories/
├── middlewares/
├── validators/
├── routes/
├── utils/
├── config/
└── app.js

Explicar brevemente la responsabilidad de cada carpeta.

---

# Proceso de trabajo

Antes de escribir código:

1. Analizar los requisitos.
2. Detectar posibles problemas de seguridad.
3. Justificar las tecnologías elegidas.
4. Explicar la arquitectura propuesta.

Luego:

5. Generar la estructura del proyecto.
6. Generar el código completo.
7. Explicar cada módulo.
8. Indicar mejoras futuras posibles.

---

# Qué NO debes hacer

NO utilizar:

* Contraseñas en texto plano.
* JWT simple sin justificar.
* Usuarios hardcodeados.
* Variables sensibles escritas en el código.
* Funciones gigantes con múltiples responsabilidades.
* Código monolítico.
* Dependencias obsoletas.
* Validaciones únicamente del lado cliente.
* Manejo de errores mediante console.log como única estrategia.
* Cookies inseguras.
* Algoritmos criptográficos obsoletos.
* Comentarios innecesarios que expliquen lo obvio.

NO asumir:

* Base de datos específica.
* ORM específico.
* Proveedor de hosting específico.

Si falta información importante, preguntarla antes de generar código.

---

# Formato de respuesta esperado

Responder utilizando el siguiente orden:

## 1. Análisis de requisitos

Breve análisis técnico del problema.

## 2. Decisiones de arquitectura

Justificación de frameworks, autenticación y librerías elegidas.

## 3. Estructura del proyecto

Árbol de carpetas explicado.

## 4. Dependencias necesarias

Lista de dependencias y propósito de cada una.

## 5. Implementación

Código completo dividido por archivos.

## 6. Explicación del flujo de autenticación

Explicación paso a paso.

## 7. Riesgos de seguridad mitigados

Enumerar amenazas consideradas y cómo se mitigaron.

## 8. Mejoras futuras

Posibles extensiones y mejoras.

```
Este prompt mejorado lo voy a modificar yo manualmente como comprendo que se espera en la consigna.

Este es el prompt mejorado por mí:
```md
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

### 6. Flujo de Autenticación

Explicación paso a paso del login seguro.

### 7. Riesgos de seguridad mitigados

Enumerar amenazas consideradas y cómo se mitigaron.

### 8. Mejoras futuras

Posibles extensiones y mejoras.
```
### Qué información agregué
Los cambios que hice fueron para: 
* Mayor exactitud (por ejemplo no tiene sentido definir el objetivo en el rol)
* Menor redundancia 
* Mayor claridad a la hora de revisar el prompt
* Que se trabaje más acorde a la consigna (los puntos especificos a mejorar)
* Que la IA explique las cosas que hizo
* Que se utilice Typescript para mayor legibilidad (si uno no domina completamente Javascript lo tendría que interpretar en la mente, es más fácil que el código se valide en el IDE y no al momento de ejecutar código)
* Que el usuario (o sea yo) influya en la decisión de qué framework utilizar (por eso compararlos)
* Que se utilice bootstrap porque es más simple y quiero un frontend básico para mostrar el funcionamiento
* Que se utilicen buenas prácticas para escribir código (nomenclatura, separación de responsabilidades, modularidad, legibilidad, etc)

### Riesgos del prompt original
El código resultado del prompt original "Haceme un login rápido en Node" contenía código ilegible, difícil de leer y de mantener; por lo tanto era dificil determinar si se estaban usando buenas prácticas de seguridad a simple vista.

### Respuesta y Código generado con el prompt mejorado por mí
Le envié el prompt a claude y esta fue su respuesta: 

```md
    
    Voy a analizar los requisitos en profundidad y generar el proyecto completo. Es un ejercicio educativo excelente — voy a estructurarlo bien antes de escribir una sola línea de código.
    
    ---
    
    ## 1. Análisis de Requisitos
    
    El sistema requiere:
    - **Registro + Login** con contraseñas hasheadas (bcrypt/Argon2)
    - **Sesiones HTTP** con cookies seguras (HttpOnly, Secure, SameSite)
    - **Rate limiting** y protección anti brute-force
    - **Validación server-side** de todos los inputs
    - **Manejo centralizado de errores** con mensajes seguros al cliente
    - **Arquitectura modular** — separación real de responsabilidades
    
    ---
    
    ## 2. Decisiones de Arquitectura
    
    ### Framework: Express vs Fastify vs Hono
    
    | Criterio | Express | Fastify | Hono |
    |---|---|---|---|
    | Madurez / comunidad | ★★★★★ | ★★★★ | ★★★ |
    | Ecosistema de seguridad | Helmet, express-session, rate-limit | Plugins propios | Limitado |
    | Simplicidad para este caso | Alta | Media | Alta |
    | TypeScript nativo | Con tipos, no nativo | Mejor soporte | Nativo |
    
    **Elección: Express + TypeScript.** El ecosistema de seguridad (`helmet`, `express-session`, `express-rate-limit`) está muy maduro y probado. Para un ejercicio educativo que contrasta buenas vs malas prácticas, Express expone claramente cada capa sin magia implícita.
    
    ### Por qué Sesiones en lugar de JWT
    
    JWT almacena el token en el cliente (localStorage o cookie). Si se usa localStorage → **XSS crítico**: cualquier script inyectado puede robar el token. Con cookies HttpOnly el token nunca es accesible desde JavaScript. Además, **las sesiones permiten invalidación inmediata** en logout: el servidor borra la sesión y la cookie queda huérfana. Con JWT hay que implementar listas negras (blacklists) o esperar expiración — complejidad innecesaria aquí.
    
    ### Por qué Argon2 y no bcrypt
    
    **bcrypt** es sólido y ampliamente usado. Sin embargo, **Argon2id** es el ganador del Password Hashing Competition (2015) y es la recomendación actual de OWASP. Ventajas: resistente a GPU/ASIC attacks por su uso de memoria configurable, parámetros ajustables (tiempo, memoria, paralelismo). bcrypt tiene un límite de 72 bytes en la contraseña — Argon2 no. Para un ejercicio educativo que muestra el estado del arte, Argon2 es la elección correcta.
    
    **Por qué no SHA1/MD5:** Son funciones de hash rápidas (diseñadas para velocidad), lo cual es exactamente lo que **no** se quiere para contraseñas. Un atacante con GPU puede calcular miles de millones de hashes SHA1 por segundo. Argon2 es deliberadamente lento y costoso en memoria.
    
    ---
    
    ## 3. Estructura del Proyecto
    
    ```
    secure-login/
    ├── backend/
    │   ├── src/
    │   │   ├── config/
    │   │   │   └── environment.ts        # Lectura y validación de variables de entorno
    │   │   ├── middleware/
    │   │   │   ├── errorHandler.ts       # Manejo centralizado de errores HTTP
    │   │   │   ├── rateLimiter.ts        # Rate limiting por IP y por usuario
    │   │   │   └── sessionGuard.ts       # Middleware de autenticación para rutas protegidas
    │   │   ├── routes/
    │   │   │   ├── authRoutes.ts         # Rutas: /register, /login, /logout, /me
    │   │   │   └── index.ts              # Montaje del router principal
    │   │   ├── services/
    │   │   │   ├── authService.ts        # Lógica de negocio: login, register
    │   │   │   └── passwordService.ts    # Hash y verificación de contraseñas (Argon2)
    │   │   ├── storage/
    │   │   │   └── userStore.ts          # Persistencia en memoria (simulación de DB)
    │   │   ├── types/
    │   │   │   └── domain.ts             # Interfaces: User, SessionData, AppError
    │   │   ├── utils/
    │   │   │   └── validators.ts         # Validación y sanitización de inputs
    │   │   └── app.ts                    # Configuración Express: helmet, cors, session, routes
    │   ├── .env.example
    │   ├── package.json
    │   └── tsconfig.json
    └── frontend/
    ├── index.html    # Login
    └── register.html # Registro
    ```

    --- 

    ## 4. Dependencias
    ```json
    {
      "dependencies": {
        "express": "^4.18",           // Framework HTTP
        "express-session": "^1.17",   // Sesiones con cookie store
        "connect-redis": "^7",        // (Opcional) Redis store — aquí usamos memoria
        "helmet": "^7",               // Headers de seguridad HTTP
        "express-rate-limit": "^7",   // Rate limiting
        "argon2": "^0.31",            // Hashing de contraseñas (ganador PHC)
        "validator": "^13",           // Sanitización y validación de strings
        "dotenv": "^16"               // Variables de entorno
      },
      "devDependencies": {
        "typescript": "^5",
        "@types/express": "^4",
        "@types/express-session": "^1",
        "@types/validator": "^13",
        "ts-node-dev": "^2"
      }
    }
    ```
    
    ---
    
    ## 5. Implementación
    
    Ahora genero todos los archivos:Ahora el frontend:El entorno no puede acceder a nodejs.org para compilar módulos nativos (403). Voy a reemplazar argon2 por bcrypt, que también tiene binarios precompilados pero con mejor disponibilidad, o usar una alternativa pura en JS. La mejor opción aquí es `@node-rs/argon2` (binarios precompilados más modernos) o `bcryptjs` (puro JS, sin compilación nativa). Para el ejercicio educativo, usaré `bcryptjs` en el código del archivo pero mantendré la explicación de Argon2 — y adaptaré `passwordService.ts` para que la interfaz sea idéntica, facilitando el swap.bcrypt funciona. Actualizo `passwordService.ts` y `package.json` para reflejar bcrypt:TypeScript compila sin errores. Verifico la compilación completa:El servidor arranca correctamente. Actualizo el `package.json` para reflejar bcrypt:Ahora creo el archivo ZIP entregable:---
    
    ## 6. Flujo de Autenticación
    
    **Registro:**
    1. `POST /api/auth/register` recibe `{username, email, password}`
       2. `validateRegisterInput()` valida y sanitiza cada campo server-side
       3. `registerUser()` verifica duplicados de email y username
       4. `hashPassword()` genera hash bcrypt con salt automático (12 rounds)
       5. `createUser()` persiste solo el hash, jamás el texto plano
       6. Devuelve `PublicUser` (sin hash, sin datos sensibles)
    
    **Login:**
    1. `POST /api/auth/login` pasa por `loginRateLimiter` (máx. 5 intentos / 15 min por IP)
       2. `validateLoginInput()` valida los inputs
       3. `authenticateUser()` busca el usuario por email
       4. Si no existe → ejecuta `performDummyVerification()` (tiempo constante → anti-enumeración)
       5. Si existe → `verifyPassword()` compara bcrypt
       6. Login exitoso → `session.regenerate()` previene **session fixation**
       7. `populateSession()` guarda `userId` y `username` en la sesión server-side
       8. La cookie `sessionId` se envía como `HttpOnly; Secure; SameSite=Strict`
    
    **Logout:**
    1. `POST /api/auth/logout` requiere sesión activa (`requireAuthenticatedSession`)
       2. `clearSession()` destruye la sesión en el store del servidor
       3. `clearCookie()` expira la cookie en el cliente
    
    ---
    
    ## 7. Riesgos de Seguridad Mitigados
    
    | Amenaza | Mitigación implementada |
    |---|---|
    | **XSS roba credenciales** | Cookie `HttpOnly` → JavaScript no puede leer `sessionId` |
    | **CSRF** | Cookie `SameSite=Strict` → peticiones cross-site no incluyen la cookie |
    | **Brute force contraseñas** | Rate limiting (5 intentos / 15 min por IP) |
    | **Enumeración de usuarios** | Respuesta genérica "Invalid credentials" + dummy bcrypt en usuario inexistente → tiempo de respuesta indistinguible |
    | **Contraseñas en texto plano** | bcrypt con salt automático (12 rounds) — nunca se loguea ni almacena el input |
    | **Session fixation** | `session.regenerate()` inmediatamente después del login exitoso |
    | **Clickjacking / headers inseguros** | `helmet` setea `X-Frame-Options`, `X-Content-Type-Options`, `Strict-Transport-Security`, CSP |
    | **Secretos hardcodeados** | Todo en `.env`, validado en startup — crash inmediato si falta `SESSION_SECRET` |
    | **Payloads maliciosos grandes** | `express.json({ limit: '10kb' })` |
    | **XSS en el frontend** | `escapeHtml()` antes de insertar cualquier dato del servidor en el DOM |
    | **Exposición de errores internos** | `handleError` devuelve mensaje genérico al cliente; stack trace solo en logs internos |
    | **Algoritmos criptográficos débiles** | bcrypt (no MD5, no SHA1, no SHA256 simple) con salt incorporado |
    
    ### Por qué no JWT aquí
    
    JWT requiere que el token resida en el cliente. Si se usa `localStorage` → **XSS crítico** (cualquier script puede robarlo). Si se usa cookie → necesita HttpOnly igual que sesiones, pero ahora el servidor pierde control de invalidación (no hay blacklist sin infraestructura adicional). Para un login simple, sesiones HTTP son el modelo correcto.
    
    ### Nota sobre Argon2 vs bcrypt
    
    El código usa bcrypt por restricciones del entorno de compilación (C++ nativo). En producción, **Argon2id es la elección óptima**: es el estándar recomendado por OWASP desde 2019, resiste mejor ataques con hardware especializado (GPU/ASIC) gracias al parámetro `memoryCost`. La interfaz `hashPassword/verifyPassword` está encapsulada en `passwordService.ts` exactamente para hacer este swap transparente — solo cambia una dependencia y ese archivo.
    
    ---
    
    ## 8. Mejoras Futuras
    
    **Seguridad:**
    - Migrar a Argon2id (`npm install argon2`) — solo modifica `passwordService.ts`
      - TOTP/2FA con `otpauth`
      - Persistir sesiones en Redis (`connect-redis`) para múltiples instancias
      - Audit log de eventos de autenticación (login exitoso, fallido, logout)
      - Política de bloqueo de cuenta por intentos fallidos (además de rate limit por IP)
    
    **Infraestructura:**
    - Reemplazar el in-memory store por una DB real (PostgreSQL + `pg`, o cualquier ORM)
      - HTTPS obligatorio en producción (`cookie.secure = true` ya está listo)
      - Tests automatizados con Jest + Supertest
    
    **UX:**
    - Recuperación de contraseña via email (token de un solo uso con TTL)
      - Indicador de fortaleza de contraseña en el frontend
    
    ### Para correr el proyecto
    
    ```bash
    cd backend
    cp .env.example .env        # editar SESSION_SECRET
    npm install
    npm run dev                 # dev server con hot-reload
    # Abrir http://localhost:3000
    ```
```

El código que generó Claude Sonnet 4.6 se encuentra distribuido en las diferentes carpetas del [repositorio de github](https://github.com/GonzaStd/fast-login-node) (frontend y backend)



### Explicación de código y Validación personal
#### Comprensión del código
Honestamente, el resultado del prompt mejorado no contribuyó a la comprensión del código sinó que al contrario, lo complejizó, lo dividió en muchas carpetas y archivos (algo que yo consideraba una buena práctica) pero al parecer eso no ayuda a la gestión de un proyecto realizado con IA sin conocer la totalidad de las tecnologías utilizadas.

Gran parte del código no la entiendo. Puedo interpretar qué hace si lo leo. Resulta intuitivo, por ejemplo, el código que permite crear y comparar el hash, veo que los validadores son muy pobres y no parece muy difícil solucionar a validación que hace falta. Sin embargo no es funcional en lo absoluto y no se puede programar con un solo prompt y sin entender lo que estamos haciendo.

#### Testing superficial
Para probar la APP tuve que instalar dependencias y ya en primer lugar se pueden observar advertencias en las dependencias:
```cmd
npm install --ignore-scripts
npm WARN EBADENGINE Unsupported engine {
npm WARN EBADENGINE   package: 'bcrypt@6.0.0',
npm WARN EBADENGINE   required: { node: '>= 18' },
npm WARN EBADENGINE   current: { node: 'v16.10.0', npm: '7.24.0' }
npm WARN EBADENGINE }
npm WARN EBADENGINE Unsupported engine {
npm WARN EBADENGINE   package: 'node-addon-api@8.8.0',
npm WARN EBADENGINE   required: { node: '^18 || ^20 || >= 21' },
npm WARN EBADENGINE   current: { node: 'v16.10.0', npm: '7.24.0' }
npm WARN EBADENGINE }
npm WARN deprecated rimraf@2.7.1: Rimraf versions prior to v4 are no longer supported

changed 11 packages, and audited 157 packages in 56s

26 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
npm notice 
npm notice New major version of npm available! 7.24.0 -> 11.17.0
npm notice Changelog: https://github.com/npm/cli/releases/tag/v11.17.0
npm notice Run npm install -g npm@11.17.0 to update!
npm notice 
```

Luego de ingresar los datos de prueba en la página, al enviar el formulario presionando el boton "ingresar" se refresca la página y se observa lo siguiente:

![login.png](resources/login-c1-a1.png)

Problemas y Observaciones:
* Email y datos sensibles (en este caso la contraseña) encodeados directamente en la URL y en texto plano!
* Ningun tipo de validación: no verifica si coincide con algun registro, si el correo utiliza @ y un servidor de correos, etc.
* Estética agradable y simple gracias a bootstrap (era lo básico a esperar)
* Hipervínculo a página de registro correcto

Haciendo click en el hipervínculo nos lleva a la página de registro. Luego de ingresar datos de prueba y enviar el formulario ocurre lo siguiente:

![register.png](resources/register-c1-a1.png)

Problemas y Observaciones:
* Nuevamente se encodean datos sensibles en los parámetros de la URL como texto plano
* No se valida correo ni características de seguridad de la contraseña (longitud, uso de mayúscula, minúscula y números). Ningun mensaje de aviso, nada.
```
register.html?username=gonza&email=gonza1&password=12:98 Executing inline script violates the following Content Security Policy directive 'script-src 'self' https://cdn.jsdelivr.net'. Either the 'unsafe-inline' keyword, a hash ('sha256-g7vBXJxtRN/8U9kl50y0EMZM4y3BMXiyqllZ8buNa2o='), or a nonce ('nonce-...') is required to enable inline execution. The action has been blocked.
register.html?username=gonza&email=gonza1&password=12:1 Tracking Prevention blocked access to storage for https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css.
register.html?username=gonza&email=gonza1&password=12:1 Tracking Prevention blocked access to storage for https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css.
register.html?username=gonza&email=gonza1&password=12:1 Tracking Prevention blocked access to storage for https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css.
register.html?username=gonza&email=gonza1&password=12:1 Tracking Prevention blocked access to storage for https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css.

Connecting to 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css.map' violates the following Content Security Policy directive: "default-src 'self'". The request has been blocked. Note that 'connect-src' was not explicitly set, so 'default-src' is used as a fallback.
```
* La contraseña no se almacena en ninguna base de datos o cookie 

#### Conclusión
El resultado generado por Claude fue casi un completo fracaso. No funciona, no es seguro, pero puede ser útil como una base para modificar completamente.

## Segundo intento
### Prompt original
Vibe: "Haceme un login rápido en Node."
Aspectos a mejorar: Framework, hash de contraseña, JWT o sesión, manejo de errores, validaciones, qué NO debe hacer.

### Prompt mejorado
En base a las consideraciones anteriores, este es mi prompt mejorado manualmente:
```
[Rol]
Sos un programador senior especializado en simplicidad y claridad

[Tarea]
Escribir un PoC (prueba de concepto) completamente funcional.
Backend: un login escrito en Javascript, y utilizando Node.
Frontend: solo un HTML con la estructura básica del login para poder probar su funcionamiento.
[Requisitos]
* Utilizar un framework que no agregue complejidad
* No almacenar la contraseña en texto plano: utilizar algun algoritmo de hash
* Utilizar Json Web Token o Sesión
* Añadir manejo de errores (códigos HTTP, excepciones comunes)
* Añadir validaciones para cada campo:
    - Contraseña: longitud mínima (8 caracteres), aceptar caracteres alfanumericos, minimo una mayúscula, una minúscula y un número
* Evitar SQL injection, XSS y otras vulnerabilidades comunes y simples de prevenir

[Restricciones]
* NO escribir más de un archivo
* NO aumentar complejidad

[Formato]
* Bloques de código con Markdown para cada lenguaje.
* Bloque de código Backend (Javascript)
* Bloque de código Frontend (HTML)
```

Voy a utilizar otro prompt para que chatgpt revise con cuidado mi prompt:

```
[Rol]
Supervisor y tutor experto en ingeniería de prompts

[Tarea]
* Revisar el siguiente prompt:
{mi_prompt}


* Nombrar hasta dos cosas importantes que agregarías o cambiarías

[Formato]
* Enumerar todo lo que considerás correcto
* Enumerar dos cosas a mejorar
```

Esta fue la respuesta:

```
1. **El rol está claro**: pide un programador senior enfocado en simplicidad y claridad.
2. **La tarea principal está bien definida**: crear un PoC funcional de login.
3. **El stack base está acotado**: backend en JavaScript con Node y frontend simple en HTML.
4. **Los requisitos de seguridad son buenos**: hash de contraseña, JWT o sesión, validación de campos y manejo de errores.
5. **La restricción de complejidad está presente**: “no aumentar complejidad” ayuda a evitar soluciones sobredimensionadas.
6. **El formato de salida está especificado**: pide bloques Markdown separados para backend y frontend.

**Dos cosas a mejorar**

1. **Resolver la contradicción entre “NO escribir más de un archivo” y pedir backend + frontend separados**.
   Eso puede confundir al modelo. Conviene aclarar si querés:

   * un único archivo con backend y HTML embebido, o
   * dos bloques de código, aunque el PoC use dos archivos.

2. **Elegir una sola estrategia de autenticación y definir el alcance real del PoC**.
   “JWT o sesión” deja demasiada libertad; además, “evitar SQL injection” solo aplica si hay base de datos. Sería mejor indicar:

   * JWT **o** sesión, pero una sola;
   * si el usuario se valida en memoria, en archivo JSON o en base de datos;
   * si querés incluir o no persistencia.
```

Prompt final para generar el código:
```
[Rol]
Sos un programador senior especializado en simplicidad y claridad

[Tarea]
Escribir un PoC (prueba de concepto) completamente funcional.
Backend: un login escrito en Javascript, y utilizando Node.
Frontend: solo un HTML con la estructura básica del login para poder probar su funcionamiento.
[Requisitos]
* Utilizar un framework que no agregue complejidad
* No almacenar la contraseña en texto plano: utilizar algun algoritmo de hash
* Utilizar Json Web Token
* Añadir manejo de errores (códigos HTTP, excepciones comunes)
* Añadir validaciones para cada campo:
    - Contraseña: longitud mínima (8 caracteres), aceptar caracteres alfanumericos, minimo una mayúscula, una minúscula y un número
* Evitar vulnerabilidades comunes y simples de prevenir

[Restricciones]
* NO escribir más de un archivo por cada bloque de código (backend y frontend)
* NO aumentar complejidad

[Formato]
* Bloques de código con Markdown para cada lenguaje.
* Bloque de código Backend (Javascript)
* Bloque de código Frontend (HTML)
``` 
### Qué información agregué
Agregué Rol, tarea, requisitos, restricciones y formato de respuesta esperado. Le dije que sea simple y claro el código, que era una prueba de concepto, con el fin de que haga una prueba de concepto porque la idea era no hacer tantos archivos, simplemente ver que pueda hacer un login básico funcional. Que separe backend de frontend. Que implemente las mejoras sin agregar complejidad innecesaria, etc.
Luego las mejoras que agregué fueron para aclarar la contradicción entre "NO escribir más de un archivo" y la necesidad de tener backend y frontend separados; y para definir claramente el uso de autenticación con JWT para evitar ambigüedades y que el prompt sea más exacto, hay que escribir con seguridad y exactitud, sinó puede alucinar más.

### Código generado
Esta fue la respuesta de Claude Sonnet 4.6 al prompt final:

````md
# PoC — Login con Node.js + JWT

## Backend — `server.js`

```javascript
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import cors from "cors";

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "cambia-este-secreto-en-produccion";
const SALT_ROUNDS = 12;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: "10kb" }));         // Evita payloads gigantes
app.use(cors({ origin: "http://localhost:5500" })); // Restringe origen (Live Server)

// ─── "Base de datos" en memoria (solo para el PoC) ───────────────────────────
const users = new Map();

// Usuario de prueba (password: Test1234)
const seedHash = await bcrypt.hash("Test1234", SALT_ROUNDS);
users.set("usuario@demo.com", { passwordHash: seedHash });

// ─── Validaciones ─────────────────────────────────────────────────────────────
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;

function validateFields(email, password) {
  if (!email || !password) return "Email y contraseña son obligatorios.";
  if (!EMAIL_RE.test(email))    return "Formato de email inválido.";
  if (!PASSWORD_RE.test(password))
    return "La contraseña debe tener mínimo 8 caracteres alfanuméricos, una mayúscula, una minúscula y un número.";
  return null;
}

// ─── Rutas ────────────────────────────────────────────────────────────────────

// POST /register
app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    const error = validateFields(email, password);
    if (error) return res.status(400).json({ message: error });

    const normalizedEmail = email.toLowerCase().trim();
    if (users.has(normalizedEmail))
      return res.status(409).json({ message: "El email ya está registrado." });

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    users.set(normalizedEmail, { passwordHash });

    return res.status(201).json({ message: "Usuario registrado correctamente." });
  } catch {
    return res.status(500).json({ message: "Error interno del servidor." });
  }
});

// POST /login
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const error = validateFields(email, password);
    if (error) return res.status(400).json({ message: error });

    const normalizedEmail = email.toLowerCase().trim();
    const user = users.get(normalizedEmail);

    // Mismo mensaje para "no existe" y "contraseña incorrecta" → evita user enumeration
    const INVALID_MSG = "Credenciales inválidas.";

    if (!user) return res.status(401).json({ message: INVALID_MSG });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ message: INVALID_MSG });

    const token = jwt.sign(
      { email: normalizedEmail },
      JWT_SECRET,
      { expiresIn: "1h", algorithm: "HS256" }
    );

    // HttpOnly evita que JS del cliente lea la cookie (XSS mitigation)
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: false, // → true en producción (HTTPS)
      maxAge: 60 * 60 * 1000,
    });

    return res.status(200).json({ message: "Login exitoso." });
  } catch {
    return res.status(500).json({ message: "Error interno del servidor." });
  }
});

// POST /logout
app.post("/logout", (_req, res) => {
  res.clearCookie("token");
  return res.status(200).json({ message: "Sesión cerrada." });
});

// ─── Arranque ─────────────────────────────────────────────────────────────────
app.listen(PORT, () =>
  console.log(`Servidor escuchando en http://localhost:${PORT}`)
);
```

> **Dependencias:** `npm init -y && npm i express bcrypt jsonwebtoken cors`  
> **Arranque:** `node --experimental-vm-modules server.js` *(requiere Node ≥ 18 para top-level await)*  
> O agregar `"type": "module"` en `package.json` y correr con `node server.js`

---

## Frontend — `index.html`

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <!-- CSP básica: sin scripts inline de terceros, sin iframes externos -->
  <meta http-equiv="Content-Security-Policy"
        content="default-src 'self'; script-src 'self' 'unsafe-inline';" />
  <title>PoC Login</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, sans-serif;
      display: flex; justify-content: center; align-items: center;
      min-height: 100vh; background: #f0f2f5;
    }
    .card {
      background: #fff; border-radius: 8px; padding: 2rem;
      width: min(100%, 380px); box-shadow: 0 2px 12px rgba(0,0,0,.1);
    }
    h1 { font-size: 1.4rem; margin-bottom: 1.5rem; text-align: center; color: #1a1a1a; }
    .tabs { display: flex; gap: .5rem; margin-bottom: 1.5rem; }
    .tab {
      flex: 1; padding: .5rem; border: none; border-radius: 4px;
      cursor: pointer; background: #e9ecef; font-size: .95rem;
    }
    .tab.active { background: #4361ee; color: #fff; }
    label { display: block; font-size: .85rem; color: #555; margin-bottom: .3rem; }
    input {
      width: 100%; padding: .6rem .8rem; border: 1px solid #ccc;
      border-radius: 4px; font-size: 1rem; margin-bottom: 1rem;
    }
    input:focus { outline: none; border-color: #4361ee; }
    button[type="submit"] {
      width: 100%; padding: .75rem; background: #4361ee; color: #fff;
      border: none; border-radius: 4px; font-size: 1rem; cursor: pointer;
    }
    button[type="submit"]:hover { background: #3451d1; }
    #mensaje {
      margin-top: 1rem; padding: .6rem .8rem; border-radius: 4px;
      font-size: .9rem; display: none;
    }
    #mensaje.ok  { background: #d1fae5; color: #065f46; }
    #mensaje.err { background: #fee2e2; color: #991b1b; }
  </style>
</head>
<body>
<div class="card">
  <h1>Acceso</h1>

  <div class="tabs">
    <button class="tab active" onclick="setTab('login')">Iniciar sesión</button>
    <button class="tab"        onclick="setTab('register')">Registrarse</button>
  </div>

  <!-- autocomplete ayuda al gestor de contraseñas del navegador -->
  <form id="formulario" autocomplete="on" novalidate>
    <label for="email">Email</label>
    <input id="email" type="email" name="email"
           autocomplete="email" required placeholder="usuario@email.com" />

    <label for="password">Contraseña</label>
    <input id="password" type="password" name="password"
           autocomplete="current-password" required placeholder="Mínimo 8 caracteres" />

    <button type="submit" id="btnSubmit">Ingresar</button>
  </form>

  <div id="mensaje" role="alert"></div>
</div>

<script>
  const API = "http://localhost:3000";
  let modo = "login";

  const EMAIL_RE    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;

  function setTab(tab) {
    modo = tab;
    document.querySelectorAll(".tab").forEach((t, i) =>
      t.classList.toggle("active", (tab === "login") === (i === 0))
    );
    document.getElementById("btnSubmit").textContent =
      tab === "login" ? "Ingresar" : "Registrarse";
    mostrarMensaje("", "");
  }

  function mostrarMensaje(texto, tipo) {
    const el = document.getElementById("mensaje");
    el.textContent = texto;
    el.className = tipo;
    el.style.display = texto ? "block" : "none";
  }

  function validarCampos(email, password) {
    if (!email || !password)       return "Completá todos los campos.";
    if (!EMAIL_RE.test(email))     return "Formato de email inválido.";
    if (!PASSWORD_RE.test(password))
      return "La contraseña debe tener 8+ caracteres alfanuméricos, mayúscula, minúscula y número.";
    return null;
  }

  document.getElementById("formulario").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email    = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const errorLocal = validarCampos(email, password);
    if (errorLocal) return mostrarMensaje(errorLocal, "err");

    try {
      const res = await fetch(`${API}/${modo}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",           // Necesario para recibir la cookie HttpOnly
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      mostrarMensaje(data.message, res.ok ? "ok" : "err");
    } catch {
      mostrarMensaje("No se pudo conectar con el servidor.", "err");
    }
  });
</script>
</body>
</html>
```

---

## Decisiones de diseño

| Decisión | Motivo |
|---|---|
| **Express** | Mínimo sin magia, sin estructura impuesta |
| **bcrypt** (12 rounds) | Hash lento por diseño, resistente a fuerza bruta |
| **Cookie HttpOnly** en lugar de `localStorage` | JS del cliente no puede leerla → mitiga XSS |
| **Mismo mensaje** para "usuario no existe" y "contraseña incorrecta" | Previene *user enumeration* |
| **Validación duplicada** (back + front) | El front mejora UX; el back es la barrera real |
| **CSP en meta tag** | Capa básica contra inyección de scripts |
| **`limit: "10kb"`** en body | Mitiga ataques de payload gigante |
````
### Comprensión del código y validación personal
#### Validación
Para utilizar instantáneamente, solo con escribir un prompt, no funciona. Como base para ir perfeccionando sí, es útil, consiste en corregir detalles necesarios para que funcione. Es cierto que hay que saber y entender de desarrollo web para que no sea inseguro y para confirmar que funcione.
#### Comprensión
El código lo comprendo en su mayoría, la estructura del html, el uso de REGEX para validar los campos, la lógica para obtener elementos por id, la sintaxis de javascript en su mayoría,  etc.
Lo que no entiendo bien es cuando se utiliza los metadatos CSP.

Aclaración: Que comprenda el código NO quiere decir que sabría escribirlo desde cero sin buscar en internet (sin IA pero siempre necesito el navegador o una documentación).

### Análisis de correcciones — De no funcional a funcional

#### 1. **CSP: Falta de directiva `style-src`**

**Error inicial:**
```
Applying inline style violates CSP directive 'default-src 'self''
```

**Causa:**
El `<meta>` CSP solo tenía `default-src 'self'` sin especificar `style-src`. Los navegadores modernos heredan `default-src` como fallback, bloqueando todos los estilos inline del `<style>` tag.

**Corrección:**
```diff
- content="default-src 'self'; script-src 'self' 'unsafe-inline'; connect-src 'self' http://localhost:3000;"
+ content="default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self' http://localhost:3000;"
```

**Por qué funciona ahora:**
La directiva `style-src 'self' 'unsafe-inline'` explícitamente autoriza estilos inline, anulando la herencia restrictiva de `default-src`.

---

#### 2. **CORS: Header `Access-Control-Allow-Credentials` faltante en backend**

**Error inicial:**
```
CORS policy: Response to preflight request doesn't pass access control check: 
The value of 'Access-Control-Allow-Credentials' header in the response is '' 
which must be 'true' when the request's credentials mode is 'include'.
```

**Causa:**
El frontend enviaba `credentials: "include"` en el `fetch()` (para recibir la cookie HttpOnly), pero el backend no configuraba CORS con `credentials: true`. Express/cors no incluye este header por defecto.

**Corrección en backend:**
```diff
- app.use(cors({ origin: "http://localhost:5500" }));
+ app.use(cors({
+   origin: "http://localhost:5500",
+   credentials: true,
+   methods: ["GET", "POST"],
+   allowedHeaders: ["Content-Type"],
+ }));
```

**Por qué funciona ahora:**
`credentials: true` en la configuración de CORS hace que Express responda con el header `Access-Control-Allow-Credentials: true`, permitiendo que el navegador acepte cookies cross-origin.

---

#### 3. **Cookie SameSite: `strict` bloqueaba cross-origin**

**Error inicial:**
```
sameSite: "strict"  // Bloquea cookies en peticiones cross-origin
```

**Causa:**
`sameSite: "strict"` rechaza cookies en solicitudes de diferentes orígenes (el frontend es `localhost:5500`, el backend es `localhost:3000`). Aunque el header CORS permitiera credenciales, la cookie nunca se guardaba/enviaba.

**Corrección en backend:**
```diff
- sameSite: "strict",
+ sameSite: "lax",
```

**Por qué funciona ahora:**
`sameSite: "lax"` permite que la cookie se envíe en solicitudes POST cross-origin (que es seguro porque requiere una acción explícita del usuario), mientras mantiene protección contra ataques CSRF en contextos menos seguros.

---

#### Resumen del flujo de error → corrección

| Fase | Problema | Síntoma | Solución |
|---|---|---|---|
| **Frontend renderiza** | CSP bloquea `<style>` | Página sin CSS | Agregar `style-src 'self' 'unsafe-inline'` al `<meta>` |
| **Frontend hace fetch** | CORS rechaza credenciales | `ERR_FAILED` en red | `credentials: true` en config de cors() |
| **Backend responde** | Cookie no se guarda | Credenciales siempre rechazan | Cambiar `sameSite: "strict"` → `"lax"` |
| **Login funciona** | ✅ Todos los headers correctos | Token en cookie HttpOnly | El flujo completo es seguro y funcional |

#### Conclusión
Luego de las correcciones, el login es funcional, tiene buena UX/UI, la validación funciona correctamente para el campo de email, contraseña; para la verificación de identidad (chequeo de registro en la "base de datos" en memoria), el registro de un nuevo usuario y el inicio de sesión de ese nuevo usuario, etc. El resultado final después de modificaciones mínimas es EXCELENTE para una prueba de concepto.

PD: Me hubiera gustado que el código fuera escrito en inglés, ya que lo considero buena práctica. Pienso requerirlo en próximos prompts.

Lo que queda pendiente validar y es importante es chequear que los hashes estén bien hechos y funcionando, que no sea inseguro, no se almacene en memoria volátil ni persistente datos sensibles en texto plano, chequear que vulnerabilidades como XSS no funcionen, etc.

# Caso elegido 2
Sistema de turnos – Veterinaria
### Prompt original
El prompt original que me dieron es "Haceme un sistema de turnos para mascotas." 
La respuesta de la IA fue la siguiente:
````md
Puedo ayudarte a diseñarlo o programarlo, pero antes necesito definir los requisitos para no asumir nada.

1. ¿Qué tipo de sistema querés?

   * Web
   * Aplicación de escritorio
   * Aplicación móvil
   * Consola/terminal

2. ¿Quiénes lo van a usar?

   * Solo la veterinaria
   * Veterinaria y clientes
   * Múltiples sucursales

3. ¿Qué información debe guardar?

   * Datos de la mascota (nombre, especie, raza, edad, etc.)
   * Datos del dueño
   * Historial de consultas
   * Vacunas
   * Otros

4. ¿Cómo querés almacenar los datos?

   * Base de datos (¿cuál?)
   * Archivos locales
   * Todavía no lo definiste

5. ¿Qué funciones mínimas necesitás?

   * Crear turnos
   * Modificar turnos
   * Cancelar turnos
   * Recordatorios
   * Calendario
   * Gestión de veterinarios

6. ¿Con qué tecnologías querés hacerlo?

   * Python
   * Java
   * JavaScript/Node.js
   * PHP
   * Otra

7. ¿Hay restricciones o requisitos especiales?

   * Debe funcionar sin Internet
   * Debe ser software libre
   * Debe ejecutarse en Linux
   * Debe ser simple para una práctica escolar
   * Otro

Con esas respuestas puedo diseñar la arquitectura, el modelo de datos y luego generar el código correspondiente.
````
Generó todas esas preguntas debido a las **instrucciones personalizadas** que tengo configuradas en mi chat.
> [!NOTE]
> Utilicé ChatGPT en la web

### Prompt mejorado
````md
[Rol]
Sos un programador senior especializado en simplicidad y claridad.

[Tarea]
Escribir un PoC (prueba de concepto) completamente funcional de un sistema de turnos para mascotas.

Backend: implementar la lógica necesaria para gestionar turnos en una veterinaria.

[Requisitos]

* Definir roles de usuario:

  * Dueño
  * Veterinario
  * Admin
* Gestionar los datos principales de un turno:

  * Mascota
  * Dueño
  * Veterinario asignado
  * Fecha
  * Hora
  * Motivo de la consulta
  * Estado
* Implementar los siguientes estados para un turno:

  * Pendiente
  * Confirmado
  * Cancelado
* Añadir validaciones para los datos del turno:

  * Campos obligatorios
  * Fecha y hora válidas
  * Estado válido
* Incorporar persistencia de datos para conservar la información de los turnos
* Aplicar una regla de no duplicados:

  * No permitir más de un turno para el mismo veterinario en la misma fecha y hora
  * No permitir más de un turno para la misma mascota en la misma fecha y hora
* Añadir manejo de errores para validaciones fallidas y conflictos de datos

[Restricciones]

* NO agregar funcionalidades que no estén relacionadas con la gestión de turnos
* NO omitir la persistencia de datos
* NO omitir la validación de duplicados
* NO aumentar complejidad innecesariamente

[Formato]

* Bloques de código con Markdown
* Código Backend completo
* Breve explicación de la estructura utilizada
````
### Qué información agregué

1. **"Veterinario asignado" dentro de los datos del turno**
   Lo inferí a partir de la existencia del rol "veterinario" y de la necesidad de relacionar el turno con alguien que lo atienda.

2. **Separación de fecha y hora como campos individuales**
   La consigna pide "datos del turno" pero no enumera cuáles; elegí una estructura típica para un sistema de turnos.

3. **"Motivo de la consulta"**
   No está mencionado explícitamente. Lo agregué como dato habitual de un turno veterinario.

4. **Validaciones específicas de "campos obligatorios"**
   La consigna pide validaciones, pero no indica cuáles. Definí una categoría mínima de validación.

5. **Validaciones de "fecha y hora válidas"**
   También derivan del requisito general de validaciones, no de una instrucción textual.

6. **Validación de "estado válido"**
   La consigna define estados posibles, pero no dice que deban validarse; eso fue una inferencia razonable.

7. **Regla de no duplicados para el veterinario**
   La consigna solo menciona "regla de no duplicados". Elegí una interpretación concreta: evitar doble reserva del mismo veterinario en el mismo horario.

8. **Regla de no duplicados para la mascota**
   Otra interpretación concreta del requisito genérico de no duplicados.

9. **"Manejo de errores para validaciones fallidas y conflictos de datos"**
   La consigna no menciona errores; lo agregué porque suele acompañar a validaciones y restricciones de integridad.

10. **Restricción de "no agregar funcionalidades que no estén relacionadas con la gestión de turnos"**
    No proviene de la consigna. Es una restricción de alcance para evitar que la implementación crezca innecesariamente.

11. **Restricción de "no aumentar complejidad innecesariamente"**
    Heredada del espíritu del prompt final del caso anterior, no de la consigna.

12. **"Breve explicación de la estructura utilizada" en el formato de salida**
    No aparece en la consigna; es para poder entenderlo mejor como usuario


### Código generado
Esta fue la respuesta de Claude Sonnet 4.6 al prompt final:
````md
El skill relevante aquí es conocimiento general de backend. Voy directo al código.

---

## PoC: Sistema de Turnos Veterinaria

### Estructura

```
veterinaria/
├── db.json          ← persistencia (JSON plano)
├── models.js        ← tipos y constantes
├── repository.js    ← acceso a datos
├── service.js       ← lógica de negocio y validaciones
├── routes.js        ← endpoints HTTP
└── app.js           ← entrada principal
```

Usamos **Node.js + Express** sin ORM ni base de datos externa. La persistencia es un archivo `db.json` leído/escrito en cada operación.

---

### `models.js`

```js
// Roles de usuario
const ROLES = {
  OWNER: 'dueño',
  VET: 'veterinario',
  ADMIN: 'admin',
};

// Estados del turno
const STATUS = {
  PENDING: 'pendiente',
  CONFIRMED: 'confirmado',
  CANCELED: 'cancelado',
};

// Estructura esperada de un turno (documentación)
// {
//   id: string (uuid),
//   pet: string,
//   ownerId: string,
//   vetId: string,
//   date: string (YYYY-MM-DD),
//   time: string (HH:MM),
//   reason: string,
//   status: STATUS.*,
//   createdAt: ISO string
// }

module.exports = { ROLES, STATUS };
```

---

### `repository.js`

```js
const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.json');

// Carga la DB desde disco; si no existe, devuelve estructura vacía
function load() {
  if (!fs.existsSync(DB_PATH)) {
    return { users: [], appointments: [] };
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

// Persiste el estado completo en disco
function save(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

// --- Users ---

function getUsers() {
  return load().users;
}

function getUserById(id) {
  return load().users.find(u => u.id === id) || null;
}

function createUser(user) {
  const db = load();
  db.users.push(user);
  save(db);
  return user;
}

// --- Appointments ---

function getAppointments() {
  return load().appointments;
}

function getAppointmentById(id) {
  return load().appointments.find(a => a.id === id) || null;
}

function createAppointment(appointment) {
  const db = load();
  db.appointments.push(appointment);
  save(db);
  return appointment;
}

function updateAppointment(id, changes) {
  const db = load();
  const idx = db.appointments.findIndex(a => a.id === id);
  if (idx === -1) return null;
  db.appointments[idx] = { ...db.appointments[idx], ...changes };
  save(db);
  return db.appointments[idx];
}

module.exports = {
  getUsers, getUserById, createUser,
  getAppointments, getAppointmentById, createAppointment, updateAppointment,
};
```

---

### `service.js`

```js
const { v4: uuid } = require('uuid');
const { STATUS, ROLES } = require('./models');
const repo = require('./repository');

// ── Validaciones ─────────────────────────────────────────────

function validateAppointmentFields({ pet, ownerId, vetId, date, time, reason }) {
  const missing = [];
  if (!pet)     missing.push('pet');
  if (!ownerId) missing.push('ownerId');
  if (!vetId)   missing.push('vetId');
  if (!date)    missing.push('date');
  if (!time)    missing.push('time');
  if (!reason)  missing.push('reason');
  if (missing.length) {
    throw { status: 400, message: `Campos obligatorios faltantes: ${missing.join(', ')}` };
  }
}

function validateDateTime(date, time) {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  const timeRegex = /^\d{2}:\d{2}$/;

  if (!dateRegex.test(date) || isNaN(Date.parse(date))) {
    throw { status: 400, message: `Fecha inválida: "${date}". Usar formato YYYY-MM-DD.` };
  }
  if (!timeRegex.test(time)) {
    throw { status: 400, message: `Hora inválida: "${time}". Usar formato HH:MM.` };
  }

  const appointmentDate = new Date(`${date}T${time}:00`);
  if (appointmentDate < new Date()) {
    throw { status: 400, message: 'No se pueden crear turnos en el pasado.' };
  }
}

function validateStatus(status) {
  if (!Object.values(STATUS).includes(status)) {
    throw {
      status: 400,
      message: `Estado inválido: "${status}". Valores válidos: ${Object.values(STATUS).join(', ')}`,
    };
  }
}

function validateNoDuplicates({ vetId, pet, date, time, excludeId = null }) {
  const existing = repo.getAppointments().filter(a => {
    // Ignorar turnos cancelados y el propio turno al actualizar
    if (a.status === STATUS.CANCELED) return false;
    if (excludeId && a.id === excludeId) return false;
    return a.date === date && a.time === time;
  });

  const vetConflict = existing.find(a => a.vetId === vetId);
  if (vetConflict) {
    throw {
      status: 409,
      message: `El veterinario ya tiene un turno el ${date} a las ${time}.`,
    };
  }

  const petConflict = existing.find(a => a.pet === pet);
  if (petConflict) {
    throw {
      status: 409,
      message: `La mascota "${pet}" ya tiene un turno el ${date} a las ${time}.`,
    };
  }
}

function validateUserExists(userId, expectedRole) {
  const user = repo.getUserById(userId);
  if (!user) {
    throw { status: 404, message: `Usuario "${userId}" no encontrado.` };
  }
  if (user.role !== expectedRole) {
    throw { status: 400, message: `Usuario "${userId}" no tiene el rol "${expectedRole}".` };
  }
}

// ── Casos de uso ─────────────────────────────────────────────

function createUser({ name, role }) {
  if (!name) throw { status: 400, message: 'El nombre es obligatorio.' };
  if (!Object.values(ROLES).includes(role)) {
    throw { status: 400, message: `Rol inválido. Valores válidos: ${Object.values(ROLES).join(', ')}` };
  }
  return repo.createUser({ id: uuid(), name, role });
}

function createAppointment(data) {
  const { pet, ownerId, vetId, date, time, reason } = data;

  validateAppointmentFields(data);
  validateDateTime(date, time);
  validateUserExists(ownerId, ROLES.OWNER);
  validateUserExists(vetId, ROLES.VET);
  validateNoDuplicates({ vetId, pet, date, time });

  return repo.createAppointment({
    id: uuid(),
    pet,
    ownerId,
    vetId,
    date,
    time,
    reason,
    status: STATUS.PENDING,
    createdAt: new Date().toISOString(),
  });
}

function updateAppointmentStatus(id, status) {
  validateStatus(status);

  const appointment = repo.getAppointmentById(id);
  if (!appointment) {
    throw { status: 404, message: `Turno "${id}" no encontrado.` };
  }
  if (appointment.status === STATUS.CANCELED) {
    throw { status: 409, message: 'No se puede modificar un turno cancelado.' };
  }

  return repo.updateAppointment(id, { status });
}

function listAppointments(filters = {}) {
  let all = repo.getAppointments();
  if (filters.status) all = all.filter(a => a.status === filters.status);
  if (filters.vetId)  all = all.filter(a => a.vetId === filters.vetId);
  if (filters.date)   all = all.filter(a => a.date === filters.date);
  return all;
}

module.exports = { createUser, createAppointment, updateAppointmentStatus, listAppointments };
```

---

### `routes.js`

```js
const { Router } = require('express');
const service = require('./service');

const router = Router();

// Wrapper para manejar errores de forma uniforme
const handle = fn => async (req, res) => {
  try {
    const result = await fn(req, res);
    res.json(result);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Error interno' });
  }
};

// ── Usuarios ─────────────────────────────────────────────────

// POST /users  → crear usuario
router.post('/users', handle(req => service.createUser(req.body)));

// ── Turnos ───────────────────────────────────────────────────

// GET  /appointments              → listar (con filtros opcionales: ?status=&vetId=&date=)
router.get('/appointments', handle(req => service.listAppointments(req.query)));

// POST /appointments              → crear turno
router.post('/appointments', handle(req => service.createAppointment(req.body)));

// PATCH /appointments/:id/status  → actualizar estado
router.patch('/appointments/:id/status', handle(req =>
  service.updateAppointmentStatus(req.params.id, req.body.status)
));

module.exports = router;
```

---

### `app.js`

```js
const express = require('express');
const routes  = require('./routes');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use('/api', routes);

app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
```

---

### `package.json`

```json
{
  "name": "veterinaria-turnos",
  "version": "1.0.0",
  "main": "app.js",
  "scripts": {
    "start": "node app.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "uuid": "^9.0.0"
  }
}
```

---

### Instalación y ejecución

```bash
npm install
node app.js
```

---

### Ejemplos de uso (curl)

```bash
# Crear usuarios
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Dr. García", "role": "veterinario"}'

curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Juan Pérez", "role": "dueño"}'

# Crear turno
curl -X POST http://localhost:3000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "pet": "Firulais",
    "ownerId": "<id-dueño>",
    "vetId": "<id-veterinario>",
    "date": "2026-07-10",
    "time": "10:00",
    "reason": "Control anual"
  }'

# Confirmar turno
curl -X PATCH http://localhost:3000/api/appointments/<id>/status \
  -H "Content-Type: application/json" \
  -d '{"status": "confirmado"}'

# Listar turnos por fecha
curl "http://localhost:3000/api/appointments?date=2026-07-10"
```

---

### Resumen de decisiones

| Decisión | Motivo |
|---|---|
| JSON plano como persistencia | Cero dependencias externas, suficiente para un PoC |
| Separación en capas (repo / service / routes) | Claridad: cada archivo tiene una sola responsabilidad |
| Errores con `{ status, message }` | Permite que el handler central devuelva el HTTP correcto sin lógica extra |
| Filtrado de duplicados excluye cancelados | Un turno cancelado libera el slot horario |
| Solo 4 endpoints | Mínimo necesario para cubrir todos los requisitos |
````

### Comprensión y Validación personal
#### Validación
Faltó aclarar que era necesario inicializar `db.json` de la siguiente manera:
```
{
  "users": [],
  "appointments": []
}
```
O en realidad hubiera sido mejor hacer bien la función `load()` ya que como la hizo la IA:
```js
function load() {
    if (!fs.existsSync(DB_PATH)) { // Esto no funciona como se espera.
        return { users: [], appointments: [] };
    }
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}
```
Esto es solo si el archivo no existe, y crea un objeto temporal, no escribe el archivo y su contenido por defecto.

Es mejor así:
```js
function load() {
    const defaultData = { users: [], appointments: [] };
    const defaultDataStr = JSON.stringify(defaultData, null, 2);
    const fileContent = fs.readFileSync(DB_PATH, 'utf8');
    
    var fileEmpty = !fileContent.trim();
    var fileNotExists = !fs.existsSync(DB_PATH)
    var data = defaultData;
    
    if ( fileEmpty || fileNotExists) {
        fs.writeFileSync(DB_PATH, defaultDataStr);
    } else{
        data = JSON.parse(fileContent);

        if (!data.users) data.users = [];
        if (!data.appointments) data.appointments = [];
    }

    return data;
}
```
> [!NOTE]
> Este código tan limpio y prolijo lo hice yo manualmente a partir de una base desprolija que me ayudó Gemini a realizar.

Luego de esta correción mínima (inicializar correctamente `db.json`) este backend funciona aparentemente a la PERFECCIÓN (no hice una verificación extensa porque no soy un QA, soy un estudiante).

Todos los ejemplos de uso que planteó claude con _curl_, funcionan perfectamente. Faltaría validar si se utilia el id de un dueño en lugar de veterinario o viceversa, si se interponen día y horario, etc.

#### Comprensión
A este punto considero innecesario explicar detalladamente mi comprensión, porque creo que siempre hasta cierto punto todo es cuestión de leer documentación y buscar en el navegador si queremos asegurarnos de entender y hacer todo bien, sin IA. Como sea, lo detallo igual brevemente.

Comprendo la lógica de funcionamiento del programa. Es decir, cómo se interactúa con la API, resulta muy intuitivo. Entiendo la explicación de claude y si leo todo el código en su mayoría lo entiendo.

### Conclusión
Me encantó el resultado final de este caso, muy útil, no tuve que debuggear mucho y fue algo muy simple de solucionar.