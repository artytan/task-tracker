-- CreateIndex
CREATE INDEX "attachment_placements_supervisorId_status_idx" ON "attachment_placements"("supervisorId", "status");

-- CreateIndex
CREATE INDEX "attachment_placements_attacheId_status_idx" ON "attachment_placements"("attacheId", "status");

-- CreateIndex
CREATE INDEX "task_reviews_taskId_idx" ON "task_reviews"("taskId");

-- CreateIndex
CREATE INDEX "task_updates_taskId_idx" ON "task_updates"("taskId");

-- CreateIndex
CREATE INDEX "tasks_supervisorId_idx" ON "tasks"("supervisorId");

-- CreateIndex
CREATE INDEX "tasks_attacheId_idx" ON "tasks"("attacheId");

-- CreateIndex
CREATE INDEX "tasks_status_idx" ON "tasks"("status");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");
