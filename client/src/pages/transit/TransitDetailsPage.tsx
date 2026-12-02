
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  Pencil,
  Trash2,
} from "lucide-react";

import { Button } from "../../components/ui/button";

import { useTransit } from "../../hooks/transit/useTransit";
import { useDeleteTransit } from "../../hooks/transit/useDeleteTransit";

import PricingInformationCard from "../../components/transit/details/PricingInformationCard";
import TransitInformationCard from "../../components/transit/details/TransitInformationCard";
import ShipmentInformationCard from "../../components/transit/details/ShipmentInformationCard";
import TransitDocumentsCard from "../../components/transit/details/TransitDocumentsCard";

export default function TransitDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useTransit(id);
  const deleteMutation = useDeleteTransit();

  const handleDelete = async () => {
    if (!id) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this transit record? This action cannot be undone.",
    );

    if (!confirmed) return;

    try {
      await deleteMutation.mutateAsync(id);
      navigate("/transits");
    } catch (error) {
      console.error("Failed to delete transit:", error);
    }
  };

  if (isLoading) {
    return <p className="p-4 text-muted-foreground">Loading transit details...</p>;
  }

  if (!data) {
    return (
      <div className="space-y-4">
        <p className="text-muted-foreground">Transit not found.</p>
        <Button variant="outline" onClick={() => navigate("/transits")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Transits
        </Button>
      </div>
    );
  }

  const transit = data;

  return (
    <div className="space-y-6">
      {/* Header and actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="rounded-xl"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {transit.transitNumber}
            </h1>

            <p className="text-sm text-muted-foreground">
              Transit Details
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to={`/transits/${id}/edit`}>
            <Button className="bg-green-700 hover:bg-green-800">
              <Pencil className="mr-2 h-4 w-4" />
              Edit Transit
            </Button>
          </Link>

          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            {deleteMutation.isPending ? "Deleting..." : "Delete Transit"}
          </Button>
        </div>
      </div>

      {/* Existing information cards */}
      <div className="grid gap-6 lg:grid-cols-2">
        <TransitInformationCard transit={transit} />

        <ShipmentInformationCard transit={transit} />

        <PricingInformationCard transit={transit} />

        <TransitDocumentsCard transit={transit} />
      </div>
    </div>
  );
}
