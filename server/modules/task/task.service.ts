import "server-only";
import { taskRepository } from "./task.repository";
import { badRequest, conflict, forbidden, notFound } from "@/lib/errors";
import type {
  CreateTaskInput,
  ReviewTaskInput,
  UpdateTaskStatusInput,
} from "@/schemas/task.schema";
import type { CreateTaskUpdateInput } from "@/schemas/task-update.schema";

type Status = UpdateTaskStatusInput["status"];

const ATTACHE_TRANSITIONS: Partial<Record<Status, Status[]>> = {
  ASSIGNED: ["IN_PROGRESS"],
  IN_PROGRESS: ["SUBMITTED"],
  RETURNED: ["IN_PROGRESS"],
};

export const taskService = {
  async createTask(supervisorId: string, input: CreateTaskInput) {
    const placement = await taskRepository.findActivePlacement(
      supervisorId,
      input.attacheId,
    );
    if (!placement) throw badRequest("Attaché has no active placement with you");

    return taskRepository.create({
      supervisorId,
      attacheId: input.attacheId,
      placementId: placement.id,
      title: input.title,
      description: input.description,
      priority: input.priority,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
    });
  },

  async listTasks(userId: string, role: "SUPERVISOR" | "ATTACHE") {
    return role === "SUPERVISOR"
      ? taskRepository.listBySupervisor(userId)
      : taskRepository.listByAttache(userId);
  },

  async getTask(
    taskId: string,
    userId: string,
    role: "ADMIN" | "SUPERVISOR" | "ATTACHE",
  ) {
    const task = await taskRepository.findById(taskId);
    if (!task) throw notFound();

    if (role === "SUPERVISOR" && task.supervisorId !== userId) throw forbidden();
    if (role === "ATTACHE" && task.attacheId !== userId) throw forbidden();

    return task;
  },

  async updateStatus(
    taskId: string,
    attacheId: string,
    input: UpdateTaskStatusInput,
  ) {
    const task = await taskRepository.findById(taskId);
    if (!task) throw notFound();
    if (task.attacheId !== attacheId) throw forbidden();

    const allowed = ATTACHE_TRANSITIONS[task.status as Status] ?? [];
    if (!allowed.includes(input.status)) {
      throw badRequest(`Cannot go from ${task.status} to ${input.status}`);
    }

    // Guard against a concurrent change between the read above and this write.
    const moved = await taskRepository.transition(
      taskId,
      [task.status as Status],
      input.status,
    );
    if (!moved) throw conflict("Task was changed by someone else. Refresh and retry.");

    return taskRepository.findById(taskId);
  },

  async addProgressUpdate(
    taskId: string,
    attacheId: string,
    input: CreateTaskUpdateInput,
  ) {
    const task = await taskRepository.findById(taskId);
    if (!task) throw notFound();
    if (task.attacheId !== attacheId) throw forbidden();
    if (task.status !== "IN_PROGRESS") {
      throw badRequest("Progress can only be logged while the task is in progress");
    }

    return taskRepository.addUpdate({
      taskId,
      attacheId,
      progressNote: input.progressNote,
      challengeBlocker: input.challengeBlocker,
    });
  },

  async reviewTask(
    taskId: string,
    supervisorId: string,
    input: ReviewTaskInput,
  ) {
    const task = await taskRepository.findById(taskId);
    if (!task) throw notFound();
    if (task.supervisorId !== supervisorId) throw forbidden();
    if (task.status !== "SUBMITTED") {
      throw badRequest("Task must be submitted before review");
    }

    const reviewed = await taskRepository.review({
      taskId,
      supervisorId,
      decision: input.decision,
      feedback: input.feedback,
    });
    if (!reviewed) throw conflict("Task was already reviewed.");
    return reviewed;
  },

  async listAllTasks() {
    return taskRepository.listAll();
  },
};
