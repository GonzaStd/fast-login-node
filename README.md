## Caso elegido 1
Login inseguro en Node
### Prompt original
El prompt original que me dieron es "Haceme un login rápido en Node". La respuesta de la IA fue la siguiente:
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

