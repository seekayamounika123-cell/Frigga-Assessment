const Task = require("../models/Task");

const statuses = ["Pending", "In Progress", "Completed"];
const priorities = ["Low", "Medium", "High"];
const fields = ["title", "description", "status", "priority", "dueDate"];
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function cleanPayload(body = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    const error = new Error("Task payload must be a JSON object");
    error.statusCode = 400;
    throw error;
  }
  const data = {};
  for (const field of fields) if (Object.hasOwn(body, field)) data[field] = body[field];
  if (Object.hasOwn(data, "dueDate")) {
    if (data.dueDate === "" || data.dueDate === null) data.dueDate = null;
    else if (typeof data.dueDate !== "string" || !data.dueDate.trim() || Number.isNaN(Date.parse(data.dueDate)) ||
      (/^\d{4}-\d{2}-\d{2}$/.test(data.dueDate) && new Date(data.dueDate).toISOString().slice(0, 10) !== data.dueDate)) {
      const error = new Error("Due date must be a valid date or null");
      error.statusCode = 400;
      throw error;
    }
  }
  return data;
}

async function getTaskStats(req, res) {
  const [total, pending, inProgress, completed] = await Promise.all([
    Task.countDocuments(), Task.countDocuments({ status: "Pending" }),
    Task.countDocuments({ status: "In Progress" }), Task.countDocuments({ status: "Completed" }),
  ]);
  res.json({ total, pending, inProgress, completed });
}

async function getTasks(req, res) {
  const filter = {};
  for (const [key, values] of [["status", statuses], ["priority", priorities]]) {
    const value = req.query[key];
    if (value && value !== "All") {
      if (!values.includes(value)) return res.status(400).json({ message: `Invalid ${key} filter` });
      filter[key] = value;
    }
  }
  if (typeof req.query.search === "string" && req.query.search.trim()) {
    const search = new RegExp(escapeRegex(req.query.search.trim()), "i");
    filter.$or = [{ title: search }, { description: search }];
  }
  if (req.query.sort === "priority") {
    const tasks = await Task.aggregate([
      { $match: filter },
      { $addFields: { priorityOrder: { $switch: { branches: [
        { case: { $eq: ["$priority", "High"] }, then: 3 },
        { case: { $eq: ["$priority", "Medium"] }, then: 2 },
        { case: { $eq: ["$priority", "Low"] }, then: 1 },
      ], default: 0 } } } },
      { $sort: { priorityOrder: -1, createdAt: -1 } },
      { $project: { priorityOrder: 0 } },
    ]);
    return res.json(tasks);
  }
  const sorting = { newest: { createdAt: -1 }, dueDate: { dueDate: 1, createdAt: -1 } };
  res.json(await Task.find(filter).sort(sorting[req.query.sort] || sorting.newest));
}

async function getTaskById(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
}

async function createTask(req, res) {
  const task = await Task.create(cleanPayload(req.body));
  res.status(201).json(task);
}

async function updateTask(req, res) {
  const task = await Task.findByIdAndUpdate(req.params.id, cleanPayload(req.body), { returnDocument: "after", runValidators: true });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
}

async function deleteTask(req, res) {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task deleted successfully", id: task._id });
}

module.exports = { getTaskStats, getTasks, getTaskById, createTask, updateTask, deleteTask };

