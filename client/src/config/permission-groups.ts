import {
  PERMISSIONS,
  type Permission,
} from "./permissions";

export interface PermissionDefinition {
  key: Permission;
  label: string;
}

export interface PermissionGroup {
  title: string;
  permissions: PermissionDefinition[];
}

export const permissionGroups: PermissionGroup[] = [
  {
    title: "Overview",
    permissions: [
      { key: PERMISSIONS.VIEW_DASHBOARD, label: "View Dashboard" },
    ],
  },
  {
    title: "Clients",
    permissions: [
      { key: PERMISSIONS.VIEW_CLIENTS, label: "View Clients" },
      { key: PERMISSIONS.CREATE_CLIENT, label: "Create Clients" },
      { key: PERMISSIONS.EDIT_CLIENT, label: "Edit Clients" },
      { key: PERMISSIONS.DELETE_CLIENT, label: "Delete Clients" },
    ],
  },
  {
    title: "Exporters",
    permissions: [
      { key: PERMISSIONS.VIEW_EXPORTERS, label: "View Exporters" },
      { key: PERMISSIONS.CREATE_EXPORTER, label: "Create Exporters" },
      { key: PERMISSIONS.EDIT_EXPORTER, label: "Edit Exporters" },
      { key: PERMISSIONS.DELETE_EXPORTER, label: "Delete Exporters" },
    ],
  },
  {
    title: "Consignees",
    permissions: [
      { key: PERMISSIONS.VIEW_CONSIGNEES, label: "View Consignees" },
      { key: PERMISSIONS.CREATE_CONSIGNEE, label: "Create Consignees" },
      { key: PERMISSIONS.EDIT_CONSIGNEE, label: "Edit Consignees" },
      { key: PERMISSIONS.DELETE_CONSIGNEE, label: "Delete Consignees" },
    ],
  },
  {
    title: "Allocations",
    permissions: [
      { key: PERMISSIONS.VIEW_ALLOCATIONS, label: "View Allocations" },
      { key: PERMISSIONS.CREATE_ALLOCATION, label: "Create Allocations" },
      { key: PERMISSIONS.EDIT_ALLOCATION, label: "Edit Allocations" },
      { key: PERMISSIONS.DELETE_ALLOCATION, label: "Delete Allocations" },
    ],
  },
  {
    title: "Shipments",
    permissions: [
      { key: PERMISSIONS.VIEW_SHIPMENTS, label: "View Shipments" },
      { key: PERMISSIONS.CREATE_SHIPMENT, label: "Create Shipments" },
      { key: PERMISSIONS.EDIT_SHIPMENT, label: "Edit Shipments" },
      { key: PERMISSIONS.DELETE_SHIPMENT, label: "Delete Shipments" },
    ],
  },
  {
    title: "Containers",
    permissions: [
      { key: PERMISSIONS.VIEW_CONTAINERS, label: "View Containers" },
      { key: PERMISSIONS.CREATE_CONTAINER, label: "Create Containers" },
      { key: PERMISSIONS.EDIT_CONTAINER, label: "Edit Containers" },
      { key: PERMISSIONS.DELETE_CONTAINER, label: "Delete Containers" },
    ],
  },
  {
    title: "Transits",
    permissions: [
      { key: PERMISSIONS.VIEW_TRANSITS, label: "View Transits" },
      { key: PERMISSIONS.CREATE_TRANSIT, label: "Create Transits" },
      { key: PERMISSIONS.EDIT_TRANSIT, label: "Edit Transits" },
      { key: PERMISSIONS.DELETE_TRANSIT, label: "Delete Transits" },
    ],
  },
  {
    title: "Invoices",
    permissions: [
      { key: PERMISSIONS.VIEW_INVOICES, label: "View Invoices" },
      { key: PERMISSIONS.CREATE_INVOICE, label: "Create Invoices" },
      { key: PERMISSIONS.EDIT_INVOICE, label: "Edit Invoices" },
      { key: PERMISSIONS.DELETE_INVOICE, label: "Delete Invoices" },
    ],
  },
  {
    title: "Packing Lists",
    permissions: [
      { key: PERMISSIONS.VIEW_PACKING_LISTS, label: "View Packing Lists" },
      { key: PERMISSIONS.CREATE_PACKING_LIST, label: "Create Packing Lists" },
      { key: PERMISSIONS.EDIT_PACKING_LIST, label: "Edit Packing Lists" },
      { key: PERMISSIONS.DELETE_PACKING_LIST, label: "Delete Packing Lists" },
    ],
  },
  {
    title: "Documents",
    permissions: [
      { key: PERMISSIONS.VIEW_DOCUMENTS, label: "View Documents" },
      { key: PERMISSIONS.UPLOAD_DOCUMENT, label: "Upload Documents" },
      { key: PERMISSIONS.EDIT_DOCUMENT, label: "Edit Documents" },
      { key: PERMISSIONS.DELETE_DOCUMENT, label: "Delete Documents" },
    ],
  },
  {
    title: "Gates",
    permissions: [
      { key: PERMISSIONS.VIEW_GATES, label: "View Gates" },
      { key: PERMISSIONS.CREATE_GATE, label: "Create Gate Movements" },
      { key: PERMISSIONS.EDIT_GATE, label: "Edit Gate Movements" },
      { key: PERMISSIONS.DELETE_GATE, label: "Delete Gate Movements" },
    ],
  },
  {
    title: "Quotations & Rate Cards",
    permissions: [
      { key: PERMISSIONS.MANAGE_RATE_CARDS, label: "Manage Rate Cards" },
      { key: PERMISSIONS.REVIEW_QUOTATIONS, label: "Review Quotations" },
    ],
  },
  {
    title: "Transport",
    permissions: [
      { key: PERMISSIONS.VIEW_TRANSPORTS, label: "View Transports" },
      { key: PERMISSIONS.CREATE_TRANSPORT, label: "Create Transports" },
      { key: PERMISSIONS.EDIT_TRANSPORT, label: "Edit Transports" },
      { key: PERMISSIONS.DELETE_TRANSPORT, label: "Delete Transports" },
      { key: PERMISSIONS.LOCK_TRANSPORT_ITEMS, label: "Lock Transport Items" },
      { key: PERMISSIONS.LOCK_TRANSPORT_COLUMNS, label: "Manage Transport Column Locks" },
      { key: PERMISSIONS.MANAGE_TRANSPORT_PAYMENTS, label: "Manage Transport Payments" },
    ],
  },
  {
    title: "Transporter",
    permissions: [
      { key: PERMISSIONS.VIEW_TRANSPORTERS, label: "View Transporters" },
      { key: PERMISSIONS.CREATE_TRANSPORTER, label: "Create Transporters" },
      { key: PERMISSIONS.EDIT_TRANSPORTER, label: "Edit Transporters" },
      { key: PERMISSIONS.DELETE_TRANSPORTER, label: "Delete Transporters" },
      { key: PERMISSIONS.LOCK_TRANSPORTER_ITEMS, label: "Lock Transporter Items" },
      { key: PERMISSIONS.LOCK_TRANSPORTER_COLUMNS, label: "Manage Transporter Column Locks" },
      { key: PERMISSIONS.MANAGE_TRANSPORTER_PAYMENTS, label: "Manage Transporter Payments" },
    ],
  },
  {
    title: "Transit Movements",
    permissions: [
      { key: PERMISSIONS.VIEW_TRANSIT_MOVEMENTS, label: "View Transit Movements" },
      { key: PERMISSIONS.CREATE_TRANSIT_MOVEMENT, label: "Create Transit Movements" },
      { key: PERMISSIONS.EDIT_TRANSIT_MOVEMENT, label: "Edit Transit Movements" },
      { key: PERMISSIONS.DELETE_TRANSIT_MOVEMENT, label: "Delete Transit Movements" },
      { key: PERMISSIONS.LOCK_TRANSIT_MOVEMENT_ITEMS, label: "Lock Transit Movement Items" },
      { key: PERMISSIONS.LOCK_TRANSIT_MOVEMENT_COLUMNS, label: "Manage Transit Movement Column Locks" },
      { key: PERMISSIONS.MANAGE_TRANSIT_MOVEMENT_PAYMENTS, label: "Manage Transit Movement Payments" },
    ],
  },
  {
    title: "Agent Transit",
    permissions: [
      { key: PERMISSIONS.VIEW_AGENT_TRANSITS, label: "View Agent Transits" },
      { key: PERMISSIONS.VIEW_ALL_AGENT_TRANSITS, label: "View All Agents' Transits" },
      { key: PERMISSIONS.CREATE_AGENT_TRANSIT, label: "Create Agent Transit Records" },
      { key: PERMISSIONS.CREATE_AGENT_TRANSIT_ITEM, label: "Add Items to Agent Transits" },
      { key: PERMISSIONS.EDIT_AGENT_TRANSIT, label: "Edit Agent Transit Records" },
      { key: PERMISSIONS.DELETE_AGENT_TRANSIT, label: "Delete Agent Transit Records" },
      { key: PERMISSIONS.DELETE_AGENT_TRANSIT_ITEM, label: "Delete Agent Transit Items" },
      { key: PERMISSIONS.REQUEST_AGENT_TRANSIT_ITEM_EDIT, label: "Request Agent Transit Item Changes" },
      { key: PERMISSIONS.REVIEW_AGENT_TRANSIT_ITEM_EDITS, label: "Review Agent Transit Item Change Requests" },
      { key: PERMISSIONS.VIEW_AGENT_TRANSIT_PAYMENTS, label: "View Agent Transit Payments" },
      { key: PERMISSIONS.MANAGE_AGENT_TRANSIT_PAYMENTS, label: "Manage Agent Transit Payments" },
      { key: PERMISSIONS.MANAGE_AGENT_TRANSIT_ITEM_LOCKS, label: "Manage Agent Transit Item Locks" },
      { key: PERMISSIONS.UPLOAD_AGENT_TRANSIT_DOCUMENT, label: "Upload Agent Transit Documents" },
      { key: PERMISSIONS.DELETE_AGENT_TRANSIT_DOCUMENT, label: "Delete Agent Transit Documents" },
    ],
  },
  {
    title: "Terminal Loading",
    permissions: [
      { key: PERMISSIONS.VIEW_TERMINAL_LOADINGS, label: "View Terminal Loading Records" },
      { key: PERMISSIONS.CREATE_TERMINAL_LOADING, label: "Create Terminal Loading Records" },
      { key: PERMISSIONS.EDIT_TERMINAL_LOADING, label: "Edit Terminal Loading Records" },
      { key: PERMISSIONS.CLOSE_TERMINAL_LOADING, label: "Close Terminal Loading Records" },
      { key: PERMISSIONS.CHANGE_TERMINAL_LOADING_ITEM_STATUS, label: "Change Terminal Loading Item Status" },
      { key: PERMISSIONS.MANAGE_TERMINAL_LOADING_ITEMS, label: "Manage Terminal Loading Items" },
      { key: PERMISSIONS.DELETE_TERMINAL_LOADING_ITEM, label: "Delete Terminal Loading Items" },
      { key: PERMISSIONS.VIEW_TERMINAL_LOADING_ITEM_DOCUMENTS, label: "View Terminal Loading Item Documents" },
    ],
  },
  {
    title: "User Management",
    permissions: [
      { key: PERMISSIONS.VIEW_USERS, label: "View Users" },
      { key: PERMISSIONS.CREATE_USER, label: "Create Users" },
      { key: PERMISSIONS.EDIT_USER, label: "Edit Users" },
      { key: PERMISSIONS.DELETE_USER, label: "Delete Users" },
      { key: PERMISSIONS.MANAGE_PERMISSIONS, label: "Manage User Permissions" },
    ],
  },
];
