// Simple in-memory database for the prototype
// In production, replace with a real database (PostgreSQL, MongoDB, etc.)

class Database {
  constructor() {
    this.users = [
      {
        id: 1,
        username: 'admin',
        password: '$2a$10$XOPcGkVqLkVLFLFtxQcYQOZ4jZ8rL5K5h0x0h0x0h0x0h0x0h0x0h0', // 'admin123'
        role: 'admin'
      },
      {
        id: 2,
        username: 'perizinan',
        password: '$2a$10$XOPcGkVqLkVLFLFtxQcYQOZ4jZ8rL5K5h0x0h0x0h0x0h0x0h0x0h0', // 'perizinan123'
        role: 'perizinan'
      },
      {
        id: 3,
        username: 'sertifikasi',
        password: '$2a$10$XOPcGkVqLkVLFLFtxQcYQOZ4jZ8rL5K5h0x0h0x0h0x0h0x0h0x0h0', // 'sertifikasi123'
        role: 'sertifikasi'
      },
      {
        id: 4,
        username: 'pbb',
        password: '$2a$10$XOPcGkVqLkVLFLFtxQcYQOZ4jZ8rL5K5h0x0h0x0h0x0h0x0h0x0h0', // 'pbb123'
        role: 'pbb'
      }
    ];
    this.companies = [];
    this.locations = [];
    this.projects = [];
    this.units = [];
    this.pkkpr = [];
    this.hgbInduk = [];
    this.pbbInduk = [];
    this.pbgInduk = [];
    this.hgbPecahan = [];
    this.sitePlan = [];
    this.pln = [];
  }

  // Generic CRUD operations
  getAll(table) {
    return this[table] || [];
  }

  getById(table, id) {
    return this[table]?.find(item => item.id === id);
  }

  create(table, data) {
    const id = this[table].length > 0 ? Math.max(...this[table].map(i => i.id || 0)) + 1 : 1;
    const newItem = { id, ...data, createdAt: new Date().toISOString() };
    this[table].push(newItem);
    return newItem;
  }

  update(table, id, data) {
    const index = this[table]?.findIndex(item => item.id === id);
    if (index === -1) return null;

    this[table][index] = { ...this[table][index], ...data, updatedAt: new Date().toISOString() };
    return this[table][index];
  }

  delete(table, id) {
    const index = this[table]?.findIndex(item => item.id === id);
    if (index === -1) return false;

    this[table].splice(index, 1);
    return true;
  }

  bulkCreate(table, dataArray) {
    const items = dataArray.map((data, idx) => {
      const id = this[table].length + idx + 1;
      return { id, ...data, createdAt: new Date().toISOString() };
    });
    this[table].push(...items);
    return items;
  }

  clear(table) {
    this[table] = [];
  }
}

export const db = new Database();
