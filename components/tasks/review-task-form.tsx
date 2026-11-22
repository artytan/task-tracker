"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { LoaderButton } from "@/components/ui/loader-button";
import { Button } from "@/components/ui/button";
import { useReviewTask } from "@/client/mutations/task";
import { ReviewTaskSchema, type ReviewTaskInput } from "@/schemas/task.schema";

export function ReviewTaskForm({ taskId }: { taskId: string }) {
  const mutation = useReviewTask();
  const form = useForm<ReviewTaskInput>({
    resolver: zodResolver(ReviewTaskSchema),
    defaultValues: { decision: "APPROVED", feedback: "" },
  });
  const { errors } = form.formState;

  function submit(decision: "APPROVED" | "RETURNED") {
    form.setValue("decision", decision);
    form.handleSubmit((values) => {
      mutation.mutate(
        { id: taskId, input: values },
        { onSuccess: () => form.reset() },
      );
    })();
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="feedback">Feedback (required if returning)</Label>
        <Textarea
          id="feedback"
          placeholder="Explain your decision..."
          {...form.register("feedback")}
        />
        {errors.feedback && (
          <p className="text-xs text-destructive">{errors.feedback.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <LoaderButton
          type="button"
          isLoading={mutation.isPending}
          onClick={() => submit("APPROVED")}
          className="flex-1"
        >
          Approve &amp; complete
        </LoaderButton>
        <Button
          type="button"
          variant="outline"
          disabled={mutation.isPending}
          onClick={() => submit("RETURNED")}
          className="flex-1"
        >
          Return for rework
        </Button>
      </div>
    </div>
  );
}
