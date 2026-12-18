// js/dashboard.js
import { storage } from './utils/storage.js';

const KEYS = {
  tasks: 'tasks',
  notes: 'notes',
  shopping: 'shopping',
  reminders: 'reminders',
  events: 'events'
};

export const data = {
  // ---------- TASKS ----------
  getTasks() {
    return storage.get(KEYS.tasks, []);
  },

  saveTasks(list) {
    storage.set(KEYS.tasks, list);
  },

  addTask(task) {
    const tasks = this.getTasks();
    const newTask = {
      id: storage.uid(),
      title: task.title,
      description: task.description || '',
      category: task.category || 'personal',
      priority: task.priority || 'medium',
      dueDate: task.dueDate || '',
      status: 'todo',
      createdAt: new Date().toISOString()
    };
    tasks.unshift(newTask);
    this.saveTasks(tasks);
    return newTask;
  },

  updateTask(id, patch) {
    const tasks = this.getTasks();
    const idx = tasks.findIndex(t => t.id === id);
    if (idx >= 0) {
      tasks[idx] = { ...tasks[idx], ...patch };
      this.saveTasks(tasks);
      return tasks[idx];
    }
  },

  deleteTask(id) {
    this.saveTasks(this.getTasks().filter(t => t.id !== id));
  },

  toggleTask(id) {
    const tasks = this.getTasks();
    const t = tasks.find(x => x.id === id);
    if (t) {
      t.status = t.status === 'done' ? 'todo' : 'done';
      this.saveTasks(tasks);
    }
  },

  // ---------- NOTES ----------
  getNotes() {
    return storage.get(KEYS.notes, []);
  },

  saveNotes(list) {
    storage.set(KEYS.notes, list);
  },

  addNote(note) {
    const notes = this.getNotes();
    const newNote = {
      id: storage.uid(),
      title: note.title,
      content: note.content || '',
      color: note.color || '#6366f1',
      pinned: false,
      createdAt: new Date().toISOString()
    };
    notes.unshift(newNote);
    this.saveNotes(notes);
    return newNote;
  },

  updateNote(id, patch) {
    const notes = this.getNotes();
    const i = notes.findIndex(n => n.id === id);
    if (i >= 0) {
      notes[i] = { ...notes[i], ...patch };
      this.saveNotes(notes);
    }
  },

  deleteNote(id) {
    this.saveNotes(this.getNotes().filter(n => n.id !== id));
  },

  // ---------- SHOPPING ----------
  getShopping() {
    return storage.get(KEYS.shopping, []);
  },

  saveShopping(list) {
    storage.set(KEYS.shopping, list);
  },

  addItem(item) {
    const list = this.getShopping();
    const newItem = {
      id: storage.uid(),
      name: item.name,
      quantity: Number(item.quantity) || 1,
      price: Number(item.price) || 0,
      category: item.category || 'other',
      bought: false,
      createdAt: new Date().toISOString()
    };
    list.push(newItem);
    this.saveShopping(list);
    return newItem;
  },

  toggleItem(id) {
    const list = this.getShopping();
    const it = list.find(i => i.id === id);
    if (it) {
      it.bought = !it.bought;
      this.saveShopping(list);
    }
  },

  deleteItem(id) {
    this.saveShopping(this.getShopping().filter(i => i.id !== id));
  },

  // ---------- REMINDERS ----------
  getReminders() {
    return storage.get(KEYS.reminders, []);
  },

  saveReminders(list) {
    storage.set(KEYS.reminders, list);
  },

  addReminder(r) {
    const list = this.getReminders();
    const newR = {
      id: storage.uid(),
      title: r.title,
      datetime: r.datetime,
      done: false,
      createdAt: new Date().toISOString()
    };
    list.push(newR);
    this.saveReminders(list);
    return newR;
  },

  toggleReminder(id) {
    const list = this.getReminders();
    const r = list.find(x => x.id === id);
    if (r) {
      r.done = !r.done;
      this.saveReminders(list);
    }
  },

  deleteReminder(id) {
    this.saveReminders(this.getReminders().filter(r => r.id !== id));
  },

  // ---------- EVENTS (Calendar) ----------
  getEvents() {
    return storage.get(KEYS.events, []);
  },

  saveEvents(list) {
    storage.set(KEYS.events, list);
  },

  addEvent(event) {
    const list = this.getEvents();
    const newEvent = {
      id: storage.uid(),
      title: event.title,
      date: event.date,
      time: event.time || '',
      description: event.description || '',
      color: event.color || '#6366f1',
      createdAt: new Date().toISOString()
    };
    list.push(newEvent);
    this.saveEvents(list);
    return newEvent;
  },

  deleteEvent(id) {
    this.saveEvents(this.getEvents().filter(e => e.id !== id));
  }
};