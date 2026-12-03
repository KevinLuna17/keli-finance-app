import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { DEFAULT_CURRENCY, SUPPORTED_CURRENCIES } from "@/lib/currencies";
import {
  workspaceFormSchema,
  WorkspaceFormValues,
} from "@/lib/validations/workspace-form.schema";
import {
  createWorkspace,
  deleteWorkspace,
  updateWorkspace,
} from "@/services/workspaces/workspace.service";
import type {
  CurrentWorkspace,
  Workspace,
} from "@/services/workspaces/workspace.types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@clerk/expo";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

type UseWorkspaceFormMode = "create" | "edit";

type WorkspaceFormTarget = Pick<Workspace, "id" | "name">;

type UseWorkspaceFormOptions = {
  mode: UseWorkspaceFormMode;
  workspace?: WorkspaceFormTarget | CurrentWorkspace | null;
  /** In create mode it receives the new workspace. */
  onSuccess?: (createdWorkspace?: Workspace) => void | Promise<void>;
  onDeleted?: () => void | Promise<void>;
};

export function useWorkspaceForm({
  mode,
  workspace,
  onSuccess,
  onDeleted,
}: UseWorkspaceFormOptions) {
  const { getToken } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const form = useForm<WorkspaceFormValues>({
    resolver: zodResolver(workspaceFormSchema),
    defaultValues: { name: "", currency: DEFAULT_CURRENCY },
    mode: "onChange",
  });

  useEffect(() => {
    if (mode === "edit" && workspace) {
      form.reset({
        name: workspace.name,
        currency: "currency" in workspace && SUPPORTED_CURRENCIES.includes(workspace.currency as typeof SUPPORTED_CURRENCIES[number])
          ? (workspace.currency as typeof SUPPORTED_CURRENCIES[number])
          : DEFAULT_CURRENCY,
      });
    }
  }, [form, mode, workspace]);

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null);

    try {
      if (mode === "create") {
        const createdWorkspace = await createWorkspace(() => getToken(), {
          name: values.name,
          currency: values.currency,
        });
        await onSuccess?.(createdWorkspace);
        return;
      }

      if (workspace) {
        await updateWorkspace(() => getToken(), workspace.id, {
          name: values.name,
        });
      }

      await onSuccess?.();
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(
            error,
            mode === "create"
              ? "errors.createWorkspace"
              : "errors.updateWorkspace",
          ),
      );
    }
  });

  const onDelete = async () => {
    if (!workspace) {
      return;
    }

    setSubmitError(null);
    setIsDeleting(true);

    try {
      await deleteWorkspace(() => getToken(), workspace.id);
      await onDeleted?.();
    } catch (error) {
      setSubmitError(
        getApiErrorMessage(error, "errors.deleteWorkspace"),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const { isSubmitting, isValid, isDirty } = form.formState;
  const isSubmitDisabled =
    isSubmitting ||
    isDeleting ||
    !isValid ||
    (mode === "edit" && !isDirty);

  return {
    form,
    onSubmit,
    onDelete,
    submitError,
    isSubmitting,
    isDeleting,
    isSubmitDisabled,
  };
}
