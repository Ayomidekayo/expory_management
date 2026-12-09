
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import type { ReactNode } from "react";

const en = {
  "Create Agent Transit": "Create Agent Transit",
  "Transit information": "Transit information",
  "Only the essential details for this transit record.":
    "Only the essential details for this transit record.",
  "Shipment number / reference": "Shipment number / reference",
  "Optional shipment reference": "Optional shipment reference",
  "Transit date *": "Transit date *",
  "Goods name *": "Goods name *",
  "Name of goods": "Name of goods",
  "Owner name *": "Owner name *",
  "Owner / customer name": "Owner / customer name",
  "Assigned Agent ID": "Assigned Agent ID",
  "staff/admin only": "staff/admin only",
  "Registered Agent user ID": "Registered Agent user ID",
  "Only needed when staff create a record for an Agent.":
    "Only needed when staff create a record for an Agent.",
  "Please enter the registered Agent user ID.":
    "Please enter the registered Agent user ID.",

  "Transit items": "Transit items",
  "Goods descriptions and pricing are recorded separately for each truck or container.":
    "Goods descriptions and pricing are recorded separately for each truck or container.",
  "Add truck": "Add truck",
  "Add container": "Add container",
  "Transit item {{number}}": "Transit item {{number}}",
  "Truck and route information": "Truck and route information",
  "Container and route information": "Container and route information",
  "Remove": "Remove",

  "Item type": "Item type",
  "Truck": "Truck",
  "Container": "Container",
  "Transit number *": "Transit number *",
  "Enter the transit number": "Enter the transit number",
  "Transport mode": "Transport mode",
  "Road": "Road",
  "Sea": "Sea",
  "Air": "Air",
  "Rail": "Rail",

  "Truck name": "Truck name",
  "Truck / vehicle name": "Truck / vehicle name",
  "Front plate number *": "Front plate number *",
  "Front plate number": "Front plate number",
  "Back plate number *": "Back plate number *",
  "Back plate number": "Back plate number",

  "Container name": "Container name",
  "Container number *": "Container number *",
  "e.g. ABCU1234567": "e.g. ABCU1234567",
  "Seal number": "Seal number",
  "Container type": "Container type",
  "Select container type": "Select container type",
  "Dry": "Dry",
  "Reefer": "Reefer",
  "Open top": "Open top",
  "Flat rack": "Flat rack",
  "Tank": "Tank",
  "Container size": "Container size",
  "Select size": "Select size",
  "20 ft": "20 ft",
  "40 ft": "40 ft",
  "40 ft high cube": "40 ft high cube",
  "45 ft": "45 ft",

  "Origin *": "Origin *",
  "Enter origin": "Enter origin",
  "Destination *": "Destination *",
  "Enter destination": "Enter destination",
  "Transporter": "Transporter",
  "Transport company / driver": "Transport company / driver",
  "Transit invoice": "Transit invoice",
  "Invoice reference": "Invoice reference",
  "Agent number": "Agent number",
  "Agent reference": "Agent reference",

  "Quantity *": "Quantity *",
  "Enter quantity": "Enter quantity",
  "Unit price *": "Unit price *",
  "Enter unit price": "Enter unit price",
  "Total item price": "Total item price",
  "Calculated automatically": "Calculated automatically",
  "Quantity × unit price. The server calculates and saves the final amount.":
    "Quantity × unit price. The server calculates and saves the final amount.",
  "Currency": "Currency",

  "Goods description": "Goods description",
  "Describe the goods in this truck or container":
    "Describe the goods in this truck or container",

  "The date each item is added is recorded automatically. Agents can request corrections after submission.":
    "The date each item is added is recorded automatically. Agents can request corrections after submission.",
  "Saving transit...": "Saving transit...",
};

const fr = {
  "Create Agent Transit": "Créer un transit d'agent",
  "Transit information": "Informations sur le transit",
  "Only the essential details for this transit record.":
    "Renseignez uniquement les informations essentielles de ce transit.",
  "Shipment number / reference": "Numéro / référence d'expédition",
  "Optional shipment reference": "Référence d'expédition facultative",
  "Transit date *": "Date du transit *",
  "Goods name *": "Nom des marchandises *",
  "Name of goods": "Nom des marchandises",
  "Owner name *": "Nom du propriétaire *",
  "Owner / customer name": "Nom du propriétaire / client",
  "Assigned Agent ID": "Identifiant de l'agent attribué",
  "staff/admin only": "Personnel / administrateur uniquement",
  "Registered Agent user ID": "Identifiant utilisateur de l'agent",
  "Only needed when staff create a record for an Agent.":
    "Nécessaire uniquement lorsque le personnel crée un dossier pour un agent.",
  "Please enter the registered Agent user ID.":
    "Veuillez saisir l'identifiant de l'agent enregistré.",

  "Transit items": "Éléments du transit",
  "Goods descriptions and pricing are recorded separately for each truck or container.":
    "La description des marchandises et les tarifs sont enregistrés séparément pour chaque camion ou conteneur.",
  "Add truck": "Ajouter un camion",
  "Add container": "Ajouter un conteneur",
  "Transit item {{number}}": "Élément de transit {{number}}",
  "Truck and route information": "Informations sur le camion et l'itinéraire",
  "Container and route information": "Informations sur le conteneur et l'itinéraire",
  "Remove": "Supprimer",

  "Item type": "Type d'élément",
  "Truck": "Camion",
  "Container": "Conteneur",
  "Transit number *": "Numéro de transit *",
  "Enter the transit number": "Saisir le numéro de transit",
  "Transport mode": "Mode de transport",
  "Road": "Route",
  "Sea": "Mer",
  "Air": "Air",
  "Rail": "Rail",

  "Truck name": "Nom du camion",
  "Truck / vehicle name": "Nom du camion / véhicule",
  "Front plate number *": "Immatriculation avant *",
  "Front plate number": "Numéro de plaque avant",
  "Back plate number *": "Immatriculation arrière *",
  "Back plate number": "Numéro de plaque arrière",

  "Container name": "Nom du conteneur",
  "Container number *": "Numéro du conteneur *",
  "e.g. ABCU1234567": "Ex. ABCU1234567",
  "Seal number": "Numéro de scellé",
  "Container type": "Type de conteneur",
  "Select container type": "Sélectionner le type de conteneur",
  "Dry": "Sec",
  "Reefer": "Réfrigéré",
  "Open top": "Toit ouvert",
  "Flat rack": "Plate-forme",
  "Tank": "Citerne",
  "Container size": "Taille du conteneur",
  "Select size": "Sélectionner une taille",
  "20 ft": "20 pieds",
  "40 ft": "40 pieds",
  "40 ft high cube": "40 pieds high cube",
  "45 ft": "45 pieds",

  "Origin *": "Origine *",
  "Enter origin": "Saisir le lieu d'origine",
  "Destination *": "Destination *",
  "Enter destination": "Saisir la destination",
  "Transporter": "Transporteur",
  "Transport company / driver": "Entreprise de transport / chauffeur",
  "Transit invoice": "Facture de transit",
  "Invoice reference": "Référence de facture",
  "Agent number": "Numéro d'agent",
  "Agent reference": "Référence de l'agent",

  "Quantity *": "Quantité *",
  "Enter quantity": "Saisir la quantité",
  "Unit price *": "Prix unitaire *",
  "Enter unit price": "Saisir le prix unitaire",
  "Total item price": "Prix total de l'élément",
  "Calculated automatically": "Calculé automatiquement",
  "Quantity × unit price. The server calculates and saves the final amount.":
    "Quantité × prix unitaire. Le serveur calcule et enregistre le montant final.",
  "Currency": "Devise",

  "Goods description": "Description des marchandises",
  "Describe the goods in this truck or container":
    "Décrire les marchandises dans ce camion ou conteneur",

  "The date each item is added is recorded automatically. Agents can request corrections after submission.":
    "La date d'ajout de chaque élément est enregistrée automatiquement. Les agents peuvent demander une correction après soumission.",
  "Saving transit...": "Enregistrement du transit...",
};

// Translation dictionaries are separate from the i18next instance.
export const agentTransitTranslations = {
  en,
  fr,
} as const;

// This is the actual i18next instance.
export const agentTransitI18n = createInstance();

void agentTransitI18n.init({
  lng: "en",
  fallbackLng: "en",
  defaultNS: "agentTransit",
  ns: ["agentTransit"],
  resources: {
    en: {
      agentTransit: en,
    },
    fr: {
      agentTransit: fr,
    },
  },
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export function AgentTransitI18nProvider({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <I18nextProvider i18n={agentTransitI18n}>
      {children}
    </I18nextProvider>
  );
}
