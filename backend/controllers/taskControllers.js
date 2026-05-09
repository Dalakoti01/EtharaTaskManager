import { Task } from "../models/taskModel.js";
import { User } from "../models/userModel.js";

// CREATE TASK
export async function createTask(
  req,
  res
) {
  try {
    const {
      title,
      description,
      assignedTo,
      priority,
      dueDate,
    } = req.body;

    if (
      !title ||
      !assignedTo ||
      !dueDate
    ) {
      return res.status(400).json({
        message:
          "All required fields are necessary",
        success: false,
      });
    }

    const task = await Task.create({
      title,
      description,
      assignedTo,
      priority,
      dueDate,
      createdBy: req.userId,
    });

    // PUSH TASK INTO USER
    await User.findByIdAndUpdate(
      assignedTo,
      {
        $push: {
          tasks: task._id,
        },
      }
    );

    return res.status(201).json({
      message:
        "Task created successfully",
      success: true,
      task,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message:
        "Internal Server Error",
      success: false,
    });
  }
}
// GET ALL TASKS
export async function getAllTasks(
  req,
  res
) {
  try {
    const tasks = await Task.find()
      .populate(
        "assignedTo",
        "fullName email role"
      )
      .populate(
        "createdBy",
        "fullName email role"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message:
        "Internal Server Error",
      success: false,
    });
  }
}

export async function getMyTasks(
  req,
  res
) {
  try {
    const tasks = await Task.find({
      assignedTo: req.userId,
    })
      .populate(
        "assignedTo",
        "fullName email role"
      )
      .populate(
        "createdBy",
        "fullName email role"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message:
        "Internal Server Error",
      success: false,
    });
  }
}
// GET SINGLE TASK
export async function getTaskById(req, res) {
  try {
    const { id } = req.params;

    const task = await Task.findById(id)
      .populate("project", "title")
      .populate(
        "assignedTo",
        "fullName email"
      )
      .populate(
        "createdBy",
        "fullName email"
      );

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
        success: false,
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
}

// UPDATE TASK
export async function updateTask(req, res) {
  try {
    const { id } = req.params;

    const {
      title,
      description,
      assignedTo,
      priority,
      status,
      dueDate,
    } = req.body;

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
        success: false,
      });
    }

    task.title = title || task.title;

    task.description =
      description || task.description;

    task.assignedTo =
      assignedTo || task.assignedTo;

    task.priority =
      priority || task.priority;

    task.status = status || task.status;

    task.dueDate =
      dueDate || task.dueDate;

    await task.save();

    return res.status(200).json({
      message: "Task updated successfully",
      success: true,
      task,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
}

// DELETE TASK
export async function deleteTask(req, res) {
  try {
    const { id } = req.params;

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
        success: false,
      });
    }

    await Task.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Task deleted successfully",
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
}

export async function updateTaskStatus(
  req,
  res
) {
  try {
    const { id } = req.params;

    const { status } = req.body;

    // VALIDATION
    if (!status) {
      return res.status(400).json({
        message: "Status is required",
        success: false,
      });
    }

    // VALID STATUS CHECK
    const validStatuses = [
      "todo",
      "in-progress",
      "completed",
    ];

    if (
      !validStatuses.includes(
        status
      )
    ) {
      return res.status(400).json({
        message: "Invalid status",
        success: false,
      });
    }

    const task =
      await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
        success: false,
      });
    }

    // OPTIONAL SECURITY
    // ONLY ASSIGNED USER CAN UPDATE STATUS
    if (
      task.assignedTo.toString() !==
      req.userId
    ) {
      return res.status(403).json({
        message:
          "Access denied",
        success: false,
      });
    }

    // UPDATE STATUS
    task.status = status;

    await task.save();

    return res.status(200).json({
      message:
        "Task status updated successfully",
      success: true,
      task,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message:
        "Internal Server Error",
      success: false,
    });
  }
}