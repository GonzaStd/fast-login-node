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