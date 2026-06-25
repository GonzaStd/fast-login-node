const fs   = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.json');

// Carga la DB desde disco; si no existe, devuelve estructura vacía
function load() {
    const defaultData = { users: [], appointments: [] };
    const defaultDataStr = JSON.stringify(defaultData, null, 2);
    const fileContent = fs.readFileSync(DB_PATH, 'utf8');
    const fileEmpty = !fileContent.trim();
    const fileNotExists = !fs.existsSync(DB_PATH);
    let data = defaultData;

    if ( fileEmpty || fileNotExists) {
        fs.writeFileSync(DB_PATH, defaultDataStr);
    } else{
        data = JSON.parse(fileContent);

        if (!data.users) data.users = [];
        if (!data.appointments) data.appointments = [];
    }

    return data;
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