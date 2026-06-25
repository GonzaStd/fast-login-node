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
router.post('/users', handle(req => {
    console.log("¿Qué llega en el body?:", req.body); // <-- Agrega esto
    return service.createUser(req.body);
}));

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