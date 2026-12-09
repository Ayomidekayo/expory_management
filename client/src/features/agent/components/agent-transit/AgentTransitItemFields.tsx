import { useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import type {
  Control,
  FieldError,
  FieldErrors,
  FieldPath,
  UseFormRegister,
  UseFormSetValue,
} from "react-hook-form";
import {
  Container,
  ChevronDown,
  Trash2,
  Truck,
} from "lucide-react";

import { Input } from "../../../../components/ui/input";
import { Label } from "../../../../components/ui/label";
import { Button } from "../../../../components/ui/button";

import type {
  AgentTransitFormValues,
  AgentTransitItemFormValues,
} from "../../validations/agent-transit-form.schema";
import {
  AGENT_TRANSIT_CURRENCY_OPTIONS,
} from "../../types/agent-transit";

type ItemFieldName = keyof AgentTransitItemFormValues;
type ItemFieldPath = FieldPath<AgentTransitFormValues>;

interface Props {
  index: number;
  control: Control<AgentTransitFormValues>;
  register: UseFormRegister<AgentTransitFormValues>;
  setValue: UseFormSetValue<AgentTransitFormValues>;
  errors: FieldErrors<AgentTransitFormValues>;
  onRemove?: () => void;
  canRemove?: boolean;
  disabled?: boolean;
  namePrefix?: `items.${number}`;
}

const inputClass =
  "h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus-visible:border-emerald-600 focus-visible:ring-2 focus-visible:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50";

const selectClass =
  "h-11 w-full appearance-none rounded-xl border border-slate-300 bg-white px-3 pr-10 text-sm text-slate-800 shadow-sm outline-none transition hover:border-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-slate-50";

export function AgentTransitItemFields({
  index,
  control,
  register,
  setValue,
  errors,
  onRemove,
  canRemove = false,
  disabled = false,
  namePrefix = `items.${index}`,
}: Props) {
  const { t } = useTranslation("agentTransit");

  const itemPath = (name: ItemFieldName): ItemFieldPath =>
    `${namePrefix}.${String(name)}` as ItemFieldPath;

  const itemType = useWatch({
    control,
    name: itemPath("itemType"),
  }) as "TRUCK" | "CONTAINER";

  const quantity = useWatch({
    control,
    name: itemPath("quantity"),
  });

  const unitPrice = useWatch({
    control,
    name: itemPath("unitPrice"),
  });

 const currencyValue = useWatch({
  control,
  name: itemPath("currency"),
});

const currency =
  typeof currencyValue === "string"
    ? currencyValue
    : "";
  const calculatedTotal =
    Number(quantity) > 0 && Number(unitPrice) > 0
      ? Number(quantity) * Number(unitPrice)
      : 0;

  const itemErrors = (
    errors.items as unknown as
      | FieldErrors<AgentTransitItemFormValues>[]
      | undefined
  )?.[index];

  const message = (name: ItemFieldName): string | undefined => {
    const error = itemErrors?.[name] as FieldError | undefined;
    return typeof error?.message === "string"
      ? error.message
      : undefined;
  };

  const field = (
    name: ItemFieldName,
    label: string,
    placeholder = "",
  ) => {
    const id = `${namePrefix}-${String(name)}`;
    const isNumber = name === "quantity" || name === "unitPrice";

    return (
      <div className="min-w-0 space-y-1.5" key={String(name)}>
        <Label htmlFor={id} className="text-sm font-semibold text-slate-700">
          {label}
        </Label>

        <Input
          id={id}
          type={isNumber ? "number" : "text"}
          min={isNumber ? "0.01" : undefined}
          step={isNumber ? "0.01" : undefined}
          className={inputClass}
          placeholder={placeholder}
          disabled={disabled}
          {...register(
            itemPath(name),
            isNumber ? { valueAsNumber: true } : undefined,
          )}
        />

        {message(name) && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {message(name)}
          </p>
        )}
      </div>
    );
  };

  const select = (
    name: ItemFieldName,
    label: string,
    options: Array<[string, string]>,
  ) => {
    const id = `${namePrefix}-${String(name)}`;

    return (
      <div className="min-w-0 space-y-1.5" key={String(name)}>
        <Label htmlFor={id} className="text-sm font-semibold text-slate-700">
          {label}
        </Label>

        <div className="relative">
          <select
            id={id}
            disabled={disabled}
            {...register(itemPath(name))}
            className={selectClass}
          >
            {options.map(([value, title]) => (
              <option value={value} key={value}>
                {title}
              </option>
            ))}
          </select>

          <ChevronDown
            size={17}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
        </div>

        {message(name) && (
          <p className="text-xs font-medium text-red-600" role="alert">
            {message(name)}
          </p>
        )}
      </div>
    );
  };

  const changeType = (next: "TRUCK" | "CONTAINER") => {
    setValue(itemPath("itemType"), next, {
      shouldDirty: true,
      shouldValidate: true,
    });

    const fieldsToReset: ItemFieldName[] =
      next === "TRUCK"
        ? [
            "containerId",
            "containerName",
            "containerNumber",
            "sealNumber",
            "containerType",
            "containerSize",
          ]
        : [
            "truckName",
            "frontPlateNumber",
            "backPlateNumber",
          ];

    fieldsToReset.forEach((name) => {
      setValue(itemPath(name), undefined as never, {
        shouldDirty: true,
        shouldValidate: false,
      });
    });
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Item heading */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-800">
            {itemType === "TRUCK" ? (
              <Truck size={21} />
            ) : (
              <Container size={21} />
            )}
          </span>

          <div className="min-w-0">
            <h3 className="font-bold text-slate-900">
              {t("Transit item {{number}}", {
                number: index + 1,
              })}
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              {itemType === "TRUCK"
                ? t("Truck and route information")
                : t("Container and route information")}
            </p>
          </div>
        </div>

        {canRemove && onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={onRemove}
            className="rounded-lg text-rose-600 hover:bg-rose-50 hover:text-rose-700"
          >
            <Trash2 className="mr-1.5 h-4 w-4" />
            {t("Remove")}
          </Button>
        )}
      </div>

      <div className="space-y-6 p-4 sm:p-5">
        {/* Item identification */}
        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            {t("Item identification")}
          </h4>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="min-w-0 space-y-1.5">
              <Label className="text-sm font-semibold text-slate-700">
                {t("Item type")}
              </Label>

              <div className="relative">
                <select
                  value={itemType}
                  disabled={disabled}
                  onChange={(event) =>
                    changeType(event.target.value as "TRUCK" | "CONTAINER")
                  }
                  className={selectClass}
                >
                  <option value="TRUCK">{t("Truck")}</option>
                  <option value="CONTAINER">{t("Container")}</option>
                </select>

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
              </div>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
              <p className="text-sm font-bold text-emerald-900">
                {t("Transit number")}
              </p>
              <p className="mt-1 text-xs leading-5 text-emerald-700">
                {t("Generated automatically when this item is saved.")}
              </p>
            </div>

            {select(
              "transportMode",
              t("Transport mode"),
              [
                ["ROAD", t("Road")],
                ["SEA", t("Sea")],
                ["AIR", t("Air")],
                ["RAIL", t("Rail")],
              ],
            )}

            {field("goodsName", t("Goods name *"), t("Enter goods name"))}
          </div>
        </div>

        {/* Truck-specific fields */}
        {itemType === "TRUCK" ? (
          <div className="space-y-3">
            <h4 className="border-b border-slate-100 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("Truck and route information")}
            </h4>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {field("truckName", t("Truck name"), t("Truck / vehicle name"))}

              {field(
                "frontPlateNumber",
                t("Front plate number *"),
                t("Front plate number"),
              )}

              {field(
                "backPlateNumber",
                t("Back plate number *"),
                t("Back plate number"),
              )}
            </div>
          </div>
        ) : (
          /* Container-specific fields */
          <div className="space-y-3">
            <h4 className="border-b border-slate-100 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              {t("Container and route information")}
            </h4>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {field(
                "containerName",
                t("Container name"),
                t("Container name"),
              )}

              {field(
                "containerNumber",
                t("Container number *"),
                t("e.g. ABCU1234567"),
              )}

              {field("sealNumber", t("Seal number"), t("Seal number"))}

              {select(
                "containerType",
                t("Container type"),
                [
                  ["", t("Select container type")],
                  ["DRY", t("Dry")],
                  ["REEFER", t("Reefer")],
                  ["OPEN_TOP", t("Open top")],
                  ["FLAT_RACK", t("Flat rack")],
                  ["TANK", t("Tank")],
                ],
              )}

              {select(
                "containerSize",
                t("Container size"),
                [
                  ["", t("Select size")],
                  ["FT20", t("20 ft")],
                  ["FT40", t("40 ft")],
                  ["FT40_HC", t("40 ft high cube")],
                  ["FT45", t("45 ft")],
                ],
              )}
            </div>
          </div>
        )}

        {/* Route information */}
        <div className="space-y-3">
          <h4 className="border-b border-slate-100 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            {t("Route information")}
          </h4>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {field("origin", t("Origin *"), t("Enter origin"))}

            {field(
              "destination",
              t("Destination *"),
              t("Enter destination"),
            )}

            {field(
              "transporter",
              t("Transporter"),
              t("Transport company / driver"),
            )}

            {field(
              "transitInvoice",
              t("Transit invoice"),
              t("Invoice reference"),
            )}

            {field(
              "agentNumber",
              t("Agent number"),
              t("Agent reference"),
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="space-y-3">
          <h4 className="border-b border-slate-100 pb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            {t("Total item price")}
          </h4>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {field("quantity", t("Quantity *"), t("Enter quantity"))}

            {field(
              "unitPrice",
              t("Unit price *"),
              t("Enter unit price"),
            )}

            {select(
              "currency",
              t("Currency"),
              AGENT_TRANSIT_CURRENCY_OPTIONS.map(({ value, label }) => [
                value,
                label,
              ]),
            )}
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              {t("Total item price")}
            </p>

            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-extrabold tabular-nums text-emerald-950">
                {calculatedTotal > 0
                  ? calculatedTotal.toLocaleString("en-NG", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : "0.00"}
              </span>

              <span className="text-sm font-bold text-emerald-800">
                {currency || ""}
              </span>
            </div>

            <p className="mt-1 text-xs text-emerald-800/80">
              {t(
                "Quantity × unit price. The server calculates and saves the final amount.",
              )}
            </p>
          </div>
        </div>

        {/* Additional goods description */}
        <div className="space-y-1.5">
          <Label className="text-sm font-semibold text-slate-700">
            {t("Goods description")}
          </Label>

          <textarea
            rows={3}
            disabled={disabled}
            placeholder={t(
              "Add additional information about the goods",
            )}
            className="w-full resize-y rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"
            {...register(itemPath("goodsDescription"))}
          />

          {message("goodsDescription") && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {message("goodsDescription")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
