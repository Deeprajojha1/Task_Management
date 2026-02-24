import mongoose from "mongoose";
import validator from "validator";
import Task from "../models/Task.js";
import User from "../models/User.js";

const VALID_PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const VALID_STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED", "EXPIRED"];
const POPULATE_FIELDS = [
  { path: "assignedTo", select: "name email role" },
  { path: "createdBy", select: "name email role" },
];

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(String(value));
const hasErrors = (errors) => Object.keys(errors).length > 0;
const getTaskList = (filter) =>
  Task.find(filter)
    .populate("assignedTo", "name email role")
    .populate("createdBy", "name email role")
    .sort({ createdAt: -1 });
const syncExpiredTasks = async (extraFilter = {}) => {
  await Task.updateMany(
    {
      ...extraFilter,
      deadline: { $lt: new Date() },
      status: { $in: ["PENDING", "IN_PROGRESS"] },
    },
    {
      $set: { status: "EXPIRED" },
    }
  );
};

const validateCreateTaskPayload = (payload) => {
  const errors = {};

  if (!payload.title || !payload.title.trim()) {
    errors.title = "Title is required";
  } else if (!validator.isLength(payload.title.trim(), { min: 3, max: 120 })) {
    errors.title = "Title must be 3 to 120 characters";
  }

  if (!payload.description || !payload.description.trim()) {
    errors.description = "Description is required";
  } else if (payload.description.trim().length > 1000) {
    errors.description = "Description must be at most 1000 characters";
  }

  if (!payload.priority || !VALID_PRIORITIES.includes(payload.priority)) {
    errors.priority = `Priority must be one of: ${VALID_PRIORITIES.join(", ")}`;
  }

  if (!payload.deadline) {
    errors.deadline = "Deadline is required";
  } else {
    const deadlineDate = new Date(payload.deadline);
    if (Number.isNaN(deadlineDate.getTime())) {
      errors.deadline = "Deadline must be a valid date";
    } else if (deadlineDate.getTime() < Date.now()) {
      // Future deadline check avoids immediately overdue tasks at creation.
      errors.deadline = "Deadline must be in the future";
    }
  }

  if (!payload.assignedTo || !isValidObjectId(payload.assignedTo)) {
    errors.assignedTo = "assignedTo must be a valid user id";
  }

  if (payload.status && !VALID_STATUSES.includes(payload.status)) {
    errors.status = `Status must be one of: ${VALID_STATUSES.join(", ")}`;
  } else if (payload.status === "EXPIRED") {
    errors.status = "EXPIRED status is system managed";
  }

  return errors;
};

const validateStatusPayload = (payload) => {
  const errors = {};

  if (!payload.status || !VALID_STATUSES.includes(payload.status)) {
    errors.status = `Status must be one of: ${VALID_STATUSES.join(", ")}`;
  }

  return errors;
};

const applyTaskFields = (task, payload) => {
  const nextDeadline = new Date(payload.deadline);
  const nextStatus = payload.status === "EXPIRED" ? "PENDING" : payload.status || "PENDING";

  task.title = payload.title.trim();
  task.description = payload.description.trim();
  task.priority = payload.priority;
  task.deadline = nextDeadline;
  task.assignedTo = payload.assignedTo;
  task.status =
    nextDeadline.getTime() < Date.now() && nextStatus !== "COMPLETED" ? "EXPIRED" : nextStatus;
};

// Create Task
export const createTask = async (req, res) => {
  try {
    const errors = validateCreateTaskPayload(req.body || {});

    if (hasErrors(errors)) {
      return res.status(400).json({
        message: "Validation failed",
        errors,
      });
    }

    const assignee = await User.findById(req.body.assignedTo).select("_id role");

    if (!assignee) {
      return res.status(404).json({
        message: "Assigned user not found",
      });
    }

    const task = await Task.create({
      title: req.body.title.trim(),
      description: req.body.description.trim(),
      priority: req.body.priority,
      deadline: new Date(req.body.deadline),
      status: req.body.status || "PENDING",
      assignedTo: req.body.assignedTo,
      createdBy: req.user.id,
    });

    const populatedTask = await task.populate(POPULATE_FIELDS);

    return res.status(201).json({
      message: "Task created successfully",
      task: populatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to create task",
      error: error.message,
    });
  }
};

// Get all tasks with optional filters
export const getAllTasks = async (req, res) => {
  try {
    await syncExpiredTasks();
    const filter = {};

    if (req.query.status) {
      if (!VALID_STATUSES.includes(req.query.status)) {
        return res.status(400).json({
          message: `status must be one of: ${VALID_STATUSES.join(", ")}`,
        });
      }
      filter.status = req.query.status;
    }

    if (req.query.priority) {
      if (!VALID_PRIORITIES.includes(req.query.priority)) {
        return res.status(400).json({
          message: `priority must be one of: ${VALID_PRIORITIES.join(", ")}`,
        });
      }
      filter.priority = req.query.priority;
    }

    if (req.query.assignedTo) {
      if (!isValidObjectId(req.query.assignedTo)) {
        return res.status(400).json({
          message: "assignedTo must be a valid user id",
        });
      }
      filter.assignedTo = req.query.assignedTo;
    }

    const tasks = await getTaskList(filter);

    return res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch tasks",
      error: error.message,
    });
  }
};

// Get my tasks
export const getMyTasks = async (req, res) => {
  try {
    await syncExpiredTasks({ assignedTo: req.user.id });
    const filter = {
      assignedTo: req.user.id,
    };

    if (req.query.status) {
      if (!VALID_STATUSES.includes(req.query.status)) {
        return res.status(400).json({
          message: `status must be one of: ${VALID_STATUSES.join(", ")}`,
        });
      }
      filter.status = req.query.status;
    }

    const tasks = await getTaskList(filter);

    return res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch your tasks",
      error: error.message,
    });
  }
};

// Get task details by id (admin or assigned user or creator)
export const getTaskById = async (req, res) => {
  try {
    const taskId = req.params.id;

    if (!isValidObjectId(taskId)) {
      return res.status(400).json({
        message: "Invalid task id",
      });
    }

    await syncExpiredTasks({ _id: taskId });
    const task = await Task.findById(taskId).populate(POPULATE_FIELDS);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const assignedId = (task.assignedTo?._id || task.assignedTo || "").toString();
    const creatorId = (task.createdBy?._id || task.createdBy || "").toString();
    const isAdminUser = req.user.role === "ADMIN";
    const isAssignedUser = assignedId === req.user.id;
    const isCreatorUser = creatorId === req.user.id;

    if (!isAdminUser && !isAssignedUser && !isCreatorUser) {
      return res.status(403).json({
        message: "You are not allowed to view this task",
      });
    }

    return res.status(200).json({
      task,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch task details",
      error: error.message,
    });
  }
};

// update task status (only assignee or admin can update)
export const updateStatus = async (req, res) => {
  try {
    const taskId = req.params.id;

    if (!isValidObjectId(taskId)) {
      return res.status(400).json({
        message: "Invalid task id",
      });
    }

    const payloadErrors = validateStatusPayload(req.body || {});
    if (hasErrors(payloadErrors)) {
      return res.status(400).json({
        message: "Validation failed",
        errors: payloadErrors,
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const isAssignedUser = task.assignedTo.toString() === req.user.id;
    const isAdminUser = req.user.role === "ADMIN";

    // Only assignee or admin can change task status.
    if (!isAssignedUser && !isAdminUser) {
      return res.status(403).json({
        message: "You are not allowed to update this task",
      });
    }

    if (req.body.status === "EXPIRED") {
      return res.status(400).json({
        message: "EXPIRED status is system managed",
      });
    }

    const isDeadlinePassed = new Date(task.deadline).getTime() < Date.now();
    task.status = isDeadlinePassed && req.body.status !== "COMPLETED" ? "EXPIRED" : req.body.status;
    await task.save();

    const populatedTask = await task.populate(POPULATE_FIELDS);

    return res.status(200).json({
      message: "Task status updated",
      task: populatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update task status",
      error: error.message,
    });
  }
};

// Update task (admin only)
export const updateTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    if (!isValidObjectId(taskId)) {
      return res.status(400).json({
        message: "Invalid task id",
      });
    }

    const payloadErrors = validateCreateTaskPayload(req.body || {});
    if (hasErrors(payloadErrors)) {
      return res.status(400).json({
        message: "Validation failed",
        errors: payloadErrors,
      });
    }

    const assignee = await User.findById(req.body.assignedTo).select("_id role");
    if (!assignee) {
      return res.status(404).json({
        message: "Assigned user not found",
      });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    applyTaskFields(task, req.body);
    await task.save();

    const populatedTask = await task.populate(POPULATE_FIELDS);

    return res.status(200).json({
      message: "Task updated successfully",
      task: populatedTask,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update task",
      error: error.message,
    });
  }
};

// Delete task (only creator or admin can delete)
export const deleteTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    if (!isValidObjectId(taskId)) {
      return res.status(400).json({
        message: "Invalid task id",
      });
    }

    const deletedTask = await Task.findByIdAndDelete(taskId);

    if (!deletedTask) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    return res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to delete task",
      error: error.message,
    });
  }
};
