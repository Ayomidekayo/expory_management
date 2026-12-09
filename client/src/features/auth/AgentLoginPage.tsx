import AgentAuthLayout from "./components/auth/AgentAuthLayout";
import AgentLoginForm from "./components/auth/AgentLoginForm";


export default function AgentLoginPage() {
  return (
    <AgentAuthLayout
      eyebrow="Agent portal"
      title="Welcome back"
      description="Sign in to review your Agent Transit records, submitted documents, and item payment updates."
      footer={(
        <p className="mt-6 text-center text-xs leading-5 text-slate-400">
          This sign-in is for Agent accounts. Staff and administrators should use the main staff sign-in page.
        </p>
      )}
    >
      <AgentLoginForm />
    </AgentAuthLayout>
  );
}
