import { Project } from "../models/projectModel.js";

// CREATE PROJECT
export async function createProject(req, res) {
  try {
    const { title, description, dueDate, members } = req.body;

    if (!title || !description || !dueDate) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    // ADD ADMIN ALSO
    const finalMembers = [...new Set([...members, req.userId])];

    const project = await Project.create({
      title,
      description,
      dueDate,
      owner: req.userId,
      members: finalMembers,
    });

    return res.status(201).json({
      message: "Project created successfully",
      success: true,
      project,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
}

// GET ALL PROJECTS
export async function getAllProjects(req, res) {
  try {
    const projects = await Project.find({
      $or: [{ owner: req.userId }, { members: req.userId }],
    })
      .populate("owner", "fullName email")
      .populate("members", "fullName email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      projects,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
}

export async function getMyProjects(
  req,
  res
) {
  try {
    const projects =
      await Project.find({
        members: req.userId,
      })
        .populate(
          "owner",
          "fullName email role"
        )
        .populate(
          "members",
          "fullName email role"
        )
        .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      projects,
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

// GET SINGLE PROJECT
export async function getProjectById(req, res) {
  try {
    const { id } = req.params;

    const project = await Project.findById(id)
      .populate("owner", "fullName email")
      .populate("members", "fullName email");

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
        success: false,
      });
    }

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
}

// UPDATE PROJECT
export async function updateProject(req, res) {
  try {
    const { id } = req.params;

    const { title, description, dueDate, status, members } = req.body;

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
        success: false,
      });
    }

    if (project.owner.toString() !== req.userId) {
      return res.status(403).json({
        message: "Unauthorized",
        success: false,
      });
    }

    project.title = title || project.title;
    project.description = description || project.description;
    project.dueDate = dueDate || project.dueDate;
    project.status = status || project.status;

    if (members) {
      project.members = members;
    }

    await project.save();

    return res.status(200).json({
      message: "Project updated successfully",
      success: true,
      project,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
}

// DELETE PROJECT
export async function deleteProject(req, res) {
  try {
    const { id } = req.params;

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
        success: false,
      });
    }

    if (project.owner.toString() !== req.userId) {
      return res.status(403).json({
        message: "Unauthorized",
        success: false,
      });
    }

    await Project.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Project deleted successfully",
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


export async function updateProjectStatus(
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
    if (
      status !== "active" &&
      status !== "completed"
    ) {
      return res.status(400).json({
        message: "Invalid status",
        success: false,
      });
    }

    const project =
      await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
        success: false,
      });
    }

    // OPTIONAL SECURITY CHECK
    // ONLY PROJECT MEMBERS CAN UPDATE STATUS
    const isMember =
      project.members.includes(
        req.userId
      );

    if (!isMember) {
      return res.status(403).json({
        message:
          "Access denied",
        success: false,
      });
    }

    // UPDATE STATUS
    project.status = status;

    await project.save();

    return res.status(200).json({
      message:
        "Project status updated successfully",
      success: true,
      project,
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