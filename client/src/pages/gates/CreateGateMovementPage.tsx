import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useCreateGateMovement } from "../../hooks/gates/useGateMovements";
import GateMovementForm, { type GateMovementFormValues } from "../../components/gates/GateMovementForm";

export default function CreateGateMovementPage() {
  const navigate = useNavigate();
  const createGateMovement = useCreateGateMovement();

  function handleSubmit(values: GateMovementFormValues) {
    createGateMovement.mutate(values, {
      onSuccess: (response) => {
        // Supports either a normalized API payload or an AxiosResponse wrapper.
        const result = response as
          | { id?: string; data?: { id?: string; data?: { id?: string } } }
          | undefined;
        const createdId = result?.data?.data?.id ?? result?.data?.id ?? result?.id;
        navigate(createdId ? `/gates/${createdId}` : "/gates");
      },
    });
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 sm:space-y-6">
      <div>
        <button
          type="button"
          onClick={() => navigate("/gates")}
          className="mb-4 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-medium text-slate-500 transition hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <ArrowLeft size={17} /> Back to Gates
        </button>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Create Gate Movement</h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
          Create a gate movement for a client and date. You can add multiple truck or container entries with separate dates from the details page.
        </p>
      </div>

      <GateMovementForm
        loading={createGateMovement.isPending}
        onCancel={() => navigate("/gates")}
        onSubmit={handleSubmit}
      />

      {createGateMovement.isError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Unable to create the Gate Movement. Please check the details and try again.
        </p>
      )}
    </div>
  );
}
