import AgentAuthLayout from "./components/auth/AgentAuthLayout";
import AgentRegisterForm from "./components/auth/AgentRegisterForm";


export default function AgentRegisterPage() {
  return (
    <AgentAuthLayout
      eyebrow="Agent account setup"
      title="Create your Agent account"
      description="Register to submit transit records, add truck or container items, and provide the supporting documents for your operations."
      footer={(
        <p className="mt-6 flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-500">
          Your password is private. OGW KAY IMPEX staff will never need you to disclose it.
        </p>
      )}
    >
      <AgentRegisterForm />
    </AgentAuthLayout>
  );
}
