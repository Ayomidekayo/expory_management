
import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

interface Props {
  compact?: boolean;
}

export default function AgentTransitLanguageSwitcher({
  compact = false,
}: Props) {
  const { i18n, t } = useTranslation("agentTransit");

  const currentLanguage = i18n.resolvedLanguage?.startsWith("fr")
    ? "fr"
    : "en";

  const changeLanguage = (language: "en" | "fr") => {
    void i18n.changeLanguage(language);
  };

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
      role="group"
      aria-label={t("Choose language")}
    >
      {!compact && (
        <span className="flex items-center gap-2 px-2 text-xs font-semibold text-slate-500">
          <Languages size={17} />
          {t("Language")}
        </span>
      )}

      <button
        type="button"
        onClick={() => changeLanguage("en")}
        aria-pressed={currentLanguage === "en"}
        className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
          currentLanguage === "en"
            ? "bg-emerald-700 text-white shadow-sm"
            : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        EN
      </button>

      <button
        type="button"
        onClick={() => changeLanguage("fr")}
        aria-pressed={currentLanguage === "fr"}
        className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
          currentLanguage === "fr"
            ? "bg-emerald-700 text-white shadow-sm"
            : "text-slate-600 hover:bg-slate-100"
        }`}
      >
        FR
      </button>
    </div>
  );
}
