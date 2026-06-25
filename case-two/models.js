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