import { useEffect, useState } from "react";
import {
  Check,
  Shield,
  X,
} from "lucide-react";
import { toast } from "react-hot-toast";
import type { ManagedUser } from "../../api/user.api";
import { useUpdateUserPermissions, useUpdateUserRole, useUpdateUserStatus } from "../../hooks/user/useUsers";
import { permissionGroups } from "../../config/permission-groups";


interface UserManagementDialogProps {
  user: ManagedUser;
  onClose: () => void;
}

const roles = [
  "ADMIN",
  "STAFF",
  "OFFICER",
  "VIEWER",
];

/** These permissions control staff access to quotations and quotation review.
 * Keep them aligned with the Prisma Permission enum.
 */
const quotationPermissions = [
  { key: "VIEW_ALL_QUOTES", label: "View quotations", description: "View submitted quotation requests and their summaries." },
  { key: "REVIEW_QUOTATIONS", label: "Access quotation review", description: "Open the quotation review queue and review submissions." },
  { key: "REVIEW_QUOTE", label: "Legacy individual-review permission", description: "Compatibility permission for existing review checks. Assign REVIEW_QUOTATIONS to show the review queue in the sidebar." },
  { key: "APPROVE_QUOTE", label: "Approve quotations", description: "Approve quotations. Also grant View quotations unless the user has REVIEW_QUOTATIONS." },
  { key: "REQUEST_QUOTE_CHANGES", label: "Request quotation changes", description: "Ask exporters for corrections or missing information. Also requires view access unless the user is a reviewer." },
  { key: "REJECT_QUOTE", label: "Reject quotations", description: "Reject a quotation submission. Also requires view access unless the user is a reviewer." },
  { key: "COMPLETE_QUOTE", label: "Complete quotations", description: "Mark an approved quotation workflow as completed. Also requires view access unless the user is a reviewer." },
  { key: "ADD_QUOTE_MESSAGE", label: "Message exporters", description: "Send messages to exporters. Also grant View quotations unless the user has review access." },
  { key: "UPLOAD_QUOTE_ATTACHMENT", label: "Upload quotation documents", description: "Upload documents. Also grant View quotations unless the user has review access." },
  { key: "PRINT_QUOTE", label: "Print quotations", description: "Print or export quotation documents." },
  { key: "MANAGE_QUOTE_ASSIGNMENTS", label: "Manage quotation assignments", description: "Assign quotation work to staff members." },
] as const;

const quotationPermissionKeys = new Set<string>(
  quotationPermissions.map((permission) => permission.key),
);

/** These permissions control rate-card and pricing configuration access.
 * Keep the keys aligned with the generated Prisma Permission enum and API routes.
 */
const rateCardPermissions = [
  {
    key: "VIEW_RATE_CARDS",
    label: "View rate cards and pricing",
    description: "View rate cards, shipment configurations, pricing sections, rate components, options, weight slabs, rates, and airlines.",
  },
  {
    key: "MANAGE_RATE_CARDS",
    label: "Manage rate cards and pricing",
    description: "Create and update rate cards, configurations, pricing sections, components, options, weight slabs, rates, and airline settings. Also grants archive/activate access on routes protected by this permission.",
  },
  {
    key: "ACTIVATE_RATE_CARDS",
    label: "Activate rate cards",
    description: "Activate validated rate cards on endpoints protected by ACTIVATE_RATE_CARDS.",
  },
] as const;

const rateCardPermissionKeys = new Set<string>(
  rateCardPermissions.map((permission) => permission.key),
);


/** Agent Transit permissions. Keep these keys aligned with the Prisma Permission enum. */
const agentTransitPermissions = [
  {
    key: "VIEW_AGENT_TRANSITS",
    label: "View Agent Transit",
    description: "Open the Agent Transit module and view transit records permitted by the user's scope.",
  },
  {
    key: "VIEW_ALL_AGENT_TRANSITS",
    label: "View all agents' transits",
    description: "View transit records created by all agents, rather than being limited to the user's own records.",
  },
  {
    key: "CREATE_AGENT_TRANSIT",
    label: "Create Agent Transit records",
    description: "Create a new Agent Transit record.",
  },
  {
    key: "CREATE_AGENT_TRANSIT_ITEM",
    label: "Add transit items",
    description: "Add truck or container items to an Agent Transit record.",
  },
  {
    key: "EDIT_AGENT_TRANSIT",
    label: "Edit Agent Transit records",
    description: "Edit Agent Transit record details where permitted.",
  },
  {
    key: "DELETE_AGENT_TRANSIT",
    label: "Delete Agent Transit records",
    description: "Delete Agent Transit records where permitted.",
  },
  {
    key: "DELETE_AGENT_TRANSIT_ITEM",
    label: "Delete transit items",
    description: "Remove individual items from an Agent Transit record.",
  },
  {
    key: "REQUEST_AGENT_TRANSIT_ITEM_EDIT",
    label: "Request item changes",
    description: "Submit requests to change locked or restricted transit item details.",
  },
  {
    key: "REVIEW_AGENT_TRANSIT_ITEM_EDITS",
    label: "Review item change requests",
    description: "Approve or reject Agent Transit item change requests.",
  },
  {
    key: "VIEW_AGENT_TRANSIT_PAYMENTS",
    label: "View Agent Transit payments",
    description: "View payment history and payment summaries for transit items.",
  },
  {
    key: "MANAGE_AGENT_TRANSIT_PAYMENTS",
    label: "Manage Agent Transit payments",
    description: "Record and manage payments for Agent Transit items.",
  },
  {
    key: "MANAGE_AGENT_TRANSIT_ITEM_LOCKS",
    label: "Manage transit item locks",
    description: "Lock or unlock Agent Transit items.",
  },
  {
    key: "UPLOAD_AGENT_TRANSIT_DOCUMENT",
    label: "Upload Agent Transit documents",
    description: "Upload supporting documents to Agent Transit records or items.",
  },
  {
    key: "DELETE_AGENT_TRANSIT_DOCUMENT",
    label: "Delete Agent Transit documents",
    description: "Delete supporting documents attached to Agent Transit records or items.",
  },
] as const;

const agentTransitPermissionKeys = new Set<string>(
  agentTransitPermissions.map((permission) => permission.key),
);

/** Terminal Loading permissions. Keep these keys aligned with the Prisma Permission enum. */
const terminalLoadingPermissions = [
  {
    key: "VIEW_TERMINAL_LOADINGS",
    label: "View Terminal Loading",
    description: "Open the Terminal Loading module and view loading sessions.",
  },
  {
    key: "CREATE_TERMINAL_LOADING",
    label: "Create loading records",
    description: "Create new Terminal Loading sessions.",
  },
  {
    key: "EDIT_TERMINAL_LOADING",
    label: "Edit loading records",
    description: "Update Terminal Loading session details.",
  },
  {
    key: "CLOSE_TERMINAL_LOADING",
    label: "Close loading records",
    description: "Close a Terminal Loading session and prevent further operational changes where enforced.",
  },
  {
    key: "CHANGE_TERMINAL_LOADING_ITEM_STATUS",
    label: "Change loading item status",
    description: "Update the status of individual truck/loading items.",
  },
  {
    key: "MANAGE_TERMINAL_LOADING_ITEMS",
    label: "Manage loading items",
    description: "Add and manage trucks, shipments and container assignments in a loading session.",
  },
  {
    key: "DELETE_TERMINAL_LOADING_ITEM",
    label: "Delete loading items",
    description: "Remove individual items from a Terminal Loading session.",
  },
  {
    key: "VIEW_TERMINAL_LOADING_ITEM_DOCUMENTS",
    label: "View loading item documents",
    description: "View documents attached to individual Terminal Loading items.",
  },
] as const;

const terminalLoadingPermissionKeys = new Set<string>(
  terminalLoadingPermissions.map((permission) => permission.key),
);

const dedicatedPermissionKeys = new Set<string>([
  ...quotationPermissionKeys,
  ...rateCardPermissionKeys,
  ...agentTransitPermissionKeys,
  ...terminalLoadingPermissionKeys,
]);

export default function UserManagementDialog({
  user,
  onClose,
}: UserManagementDialogProps) {
  const [role, setRole] = useState(user.role);

  const [isActive, setIsActive] =
    useState(user.isActive);

  const [permissions, setPermissions] =
    useState<string[]>(
      user.permissions ?? []
    );

  const updatePermissions =
    useUpdateUserPermissions();

  const updateRole =
    useUpdateUserRole();

  const updateStatus =
    useUpdateUserStatus();

  useEffect(() => {
    setRole(user.role);
    setIsActive(user.isActive);
    setPermissions(user.permissions ?? []);
  }, [user]);

  const togglePermission = (permission: string) => {
    setPermissions((current) => {
      const isSelected = current.includes(permission);

      if (isSelected) {
        const next = current.filter((item) => item !== permission);

        // Rate-card write/activation endpoints also need read access.
        if (permission === "VIEW_RATE_CARDS") {
          return next.filter(
            (item) =>
              item !== "MANAGE_RATE_CARDS" &&
              item !== "ACTIVATE_RATE_CARDS",
          );
        }

        // A module's main view permission is the entry point for its capabilities.
        // Remove dependent permissions when that entry point is revoked.
        if (permission === "VIEW_AGENT_TRANSITS") {
          return next.filter((item) => !agentTransitPermissionKeys.has(item));
        }

        if (permission === "VIEW_TERMINAL_LOADINGS") {
          return next.filter((item) => !terminalLoadingPermissionKeys.has(item));
        }

        if (permission === "VIEW_AGENT_TRANSIT_PAYMENTS") {
          return next.filter((item) => item !== "MANAGE_AGENT_TRANSIT_PAYMENTS");
        }

        return next;
      }

      const next = [...current, permission];

      // Grant rate-card read access when pricing management or activation is granted.
      if (
        (permission === "MANAGE_RATE_CARDS" ||
          permission === "ACTIVATE_RATE_CARDS") &&
        !next.includes("VIEW_RATE_CARDS")
      ) {
        next.push("VIEW_RATE_CARDS");
      }

      // Agent Transit capabilities require module access. Payment management also
      // grants payment visibility so the user can verify recorded transactions.
      if (
        agentTransitPermissionKeys.has(permission) &&
        permission !== "VIEW_AGENT_TRANSITS" &&
        !next.includes("VIEW_AGENT_TRANSITS")
      ) {
        next.push("VIEW_AGENT_TRANSITS");
      }

      if (
        permission === "MANAGE_AGENT_TRANSIT_PAYMENTS" &&
        !next.includes("VIEW_AGENT_TRANSIT_PAYMENTS")
      ) {
        next.push("VIEW_AGENT_TRANSIT_PAYMENTS");
      }

      // Terminal Loading capabilities require access to the module itself.
      if (
        terminalLoadingPermissionKeys.has(permission) &&
        permission !== "VIEW_TERMINAL_LOADINGS" &&
        !next.includes("VIEW_TERMINAL_LOADINGS")
      ) {
        next.push("VIEW_TERMINAL_LOADINGS");
      }

      return next;
    });
  };

  const selectAll = () => {
    const allPermissions = Array.from(new Set([
      ...permissionGroups.flatMap((group) =>
        group.permissions.map((permission) => permission.key)
      ),
      ...quotationPermissions.map((permission) => permission.key),
      ...rateCardPermissions.map((permission) => permission.key),
      ...agentTransitPermissions.map((permission) => permission.key),
      ...terminalLoadingPermissions.map((permission) => permission.key),
    ]));

    setPermissions(allPermissions);
  };

  const clearAll = () => {
    setPermissions([]);
  };

  const handleSave = async () => {
    try {
      if (role !== user.role) {
        await updateRole.mutateAsync({
          userId: user.id,
          role,
        });
      }

      if (isActive !== user.isActive) {
        await updateStatus.mutateAsync({
          userId: user.id,
          isActive,
        });
      }

      await updatePermissions.mutateAsync({
        userId: user.id,
        permissions,
      });

      toast.success(
        "User settings updated successfully."
      );

      onClose();
    } catch {
      toast.error(
        "Unable to update user settings."
      );
    }
  };

  const isSaving =
    updateRole.isPending ||
    updateStatus.isPending ||
    updatePermissions.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:max-h-[92vh] sm:rounded-2xl">

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Shield size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Manage User
              </h2>

              <p className="break-words text-sm text-slate-500">
                {user.name} · {user.email}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={20} />
          </button>
        </div>

        {/* User settings */}
        <div className="grid gap-4 border-b bg-slate-50 px-6 py-5 md:grid-cols-2">

          {/* Role */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Role
            </label>

            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value)
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            >
              {roles.map((item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Account Status
            </label>

            <button
              type="button"
              onClick={() =>
                setIsActive(
                  (current) => !current
                )
              }
              className={`flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              <span>
                {isActive
                  ? "Active"
                  : "Inactive"}
              </span>

              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  isActive
                    ? "bg-emerald-500"
                    : "bg-red-500"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Permission toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b px-6 py-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-slate-800">
              Permissions
            </h3>

            <p className="text-sm text-slate-500">
              {permissions.length} permissions selected
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={selectAll}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Select All
            </button>

            <button
              type="button"
              onClick={clearAll}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear All
            </button>
          </div>
        </div>

        {/* Permissions */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="space-y-5">
            {/* Dedicated quotation permissions: admins can grant viewing and review access independently. */}
            <section className="overflow-hidden rounded-xl border border-emerald-200 bg-white">
              <div className="border-b border-emerald-100 bg-emerald-50 px-4 py-3">
                <h4 className="font-semibold text-emerald-950">Quotation access & review</h4>
                <p className="mt-1 text-xs leading-5 text-emerald-800">Grant only the quotation capabilities this staff member needs. Viewing and reviewing are separate permissions.</p>
              </div>
              <div className="grid gap-0 divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
                {quotationPermissions.map((permission) => {
                  const checked = permissions.includes(permission.key);
                  return (
                    <button
                      key={permission.key}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => togglePermission(permission.key)}
                      className={`flex min-w-0 items-start gap-3 border-b border-slate-100 px-4 py-4 text-left transition last:border-b-0 hover:bg-emerald-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 ${checked ? "bg-emerald-50/60" : "bg-white"}`}
                    >
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${checked ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white text-transparent"}`}>
                        <Check size={15} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-800">{permission.label}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">{permission.description}</span>
                        <span className="mt-1 block break-all text-[10px] font-medium uppercase tracking-wide text-slate-400">{permission.key}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Dedicated rate-card permissions: reading, managing, and activation are separate capabilities. */}
            <section className="overflow-hidden rounded-xl border border-sky-200 bg-white">
              <div className="border-b border-sky-100 bg-sky-50 px-4 py-3">
                <h4 className="font-semibold text-sky-950">Rate cards & pricing management</h4>
                <p className="mt-1 text-xs leading-5 text-sky-800">
                  Grant pricing access separately from quotation review. For full rate-card management, grant both View rate cards and Manage rate cards because the API protects read and write operations separately.
                </p>
              </div>
              <div className="grid gap-0 divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
                {rateCardPermissions.map((permission) => {
                  const checked = permissions.includes(permission.key);
                  return (
                    <button
                      key={permission.key}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => togglePermission(permission.key)}
                      className={`flex min-w-0 items-start gap-3 border-b border-slate-100 px-4 py-4 text-left transition last:border-b-0 hover:bg-sky-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${checked ? "bg-sky-50/60" : "bg-white"}`}
                    >
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${checked ? "border-sky-600 bg-sky-600 text-white" : "border-slate-300 bg-white text-transparent"}`}>
                        <Check size={15} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-800">{permission.label}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">{permission.description}</span>
                        <span className="mt-1 block break-all text-[10px] font-medium uppercase tracking-wide text-slate-400">{permission.key}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Dedicated Agent Transit permissions */}
            <section className="overflow-hidden rounded-xl border border-violet-200 bg-white">
              <div className="border-b border-violet-100 bg-violet-50 px-4 py-3">
                <h4 className="font-semibold text-violet-950">Agent Transit access</h4>
                <p className="mt-1 text-xs leading-5 text-violet-800">
                  Control which staff can access Agent Transit, create and manage records, review item changes, handle payments, manage locks and work with documents. Grant "View all agents' transits" only to staff who need organisation-wide visibility.
                </p>
              </div>
              <div className="grid gap-0 divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
                {agentTransitPermissions.map((permission) => {
                  const checked = permissions.includes(permission.key);
                  return (
                    <button
                      key={permission.key}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => togglePermission(permission.key)}
                      className={`flex min-w-0 items-start gap-3 border-b border-slate-100 px-4 py-4 text-left transition last:border-b-0 hover:bg-violet-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-500 ${checked ? "bg-violet-50/60" : "bg-white"}`}
                    >
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${checked ? "border-violet-600 bg-violet-600 text-white" : "border-slate-300 bg-white text-transparent"}`}>
                        <Check size={15} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-800">{permission.label}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">{permission.description}</span>
                        <span className="mt-1 block break-all text-[10px] font-medium uppercase tracking-wide text-slate-400">{permission.key}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Dedicated Terminal Loading permissions */}
            <section className="overflow-hidden rounded-xl border border-amber-200 bg-white">
              <div className="border-b border-amber-100 bg-amber-50 px-4 py-3">
                <h4 className="font-semibold text-amber-950">Terminal Loading access</h4>
                <p className="mt-1 text-xs leading-5 text-amber-800">
                  Control access to loading sessions, session administration, truck and container items, item status and supporting documents.
                </p>
              </div>
              <div className="grid gap-0 divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
                {terminalLoadingPermissions.map((permission) => {
                  const checked = permissions.includes(permission.key);
                  return (
                    <button
                      key={permission.key}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => togglePermission(permission.key)}
                      className={`flex min-w-0 items-start gap-3 border-b border-slate-100 px-4 py-4 text-left transition last:border-b-0 hover:bg-amber-50/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 ${checked ? "bg-amber-50/60" : "bg-white"}`}
                    >
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${checked ? "border-amber-600 bg-amber-600 text-white" : "border-slate-300 bg-white text-transparent"}`}>
                        <Check size={15} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-slate-800">{permission.label}</span>
                        <span className="mt-1 block text-xs leading-5 text-slate-500">{permission.description}</span>
                        <span className="mt-1 block break-all text-[10px] font-medium uppercase tracking-wide text-slate-400">{permission.key}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {permissionGroups.map((group) => {
              const visiblePermissions = group.permissions.filter(
                (permission) => !dedicatedPermissionKeys.has(permission.key),
              );
              if (visiblePermissions.length === 0) return null;
              return (
                <section
                  key={group.title}
                  className="overflow-hidden rounded-xl border border-slate-200"
                >
                  <div className="border-b bg-slate-50 px-4 py-3">
                    <h4 className="font-semibold text-slate-800">
                      {group.title}
                    </h4>
                  </div>

                  <div className="grid gap-0 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
                    {visiblePermissions.map(
                      (permission) => {
                        const checked =
                          permissions.includes(
                            permission.key
                          );

                        return (
                          <button
                            key={
                              permission.key
                            }
                            type="button"
                            onClick={() =>
                              togglePermission(
                                permission.key
                              )
                            }
                            className="flex items-center justify-between border-b px-4 py-4 text-left transition last:border-b-0 hover:bg-slate-50"
                          >
                            <div>
                              <p className="text-sm font-medium text-slate-800">
                                {
                                  permission.label
                                }
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {
                                  permission.key
                                }
                              </p>
                            </div>

                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                                checked
                                  ? "border-emerald-600 bg-emerald-600 text-white"
                                  : "border-slate-300 bg-white"
                              }`}
                            >
                              {checked && (
                                <Check
                                  size={15}
                                />
                              )}
                            </span>
                          </button>
                        );
                      }
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse justify-end gap-2 border-t bg-white px-4 py-4 sm:flex-row sm:gap-3 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="min-h-11 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="min-h-11 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving
              ? "Saving..."
              : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}