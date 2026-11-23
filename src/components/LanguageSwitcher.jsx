import { useTranslation } from "react-i18next";
import { Languages } from "lucide-react";

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const isSpanish = i18n.language.startsWith("es");

  return (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(isSpanish ? "en" : "es")}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9DAEA] bg-[#F4F7F9] px-3 py-2 text-sm font-medium text-[#242423] transition-colors hover:bg-[#C9DAEA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#242423]"
      aria-label={t("nav.switchLanguage")}
    >
      <Languages aria-hidden="true" className="size-4" />
      {isSpanish ? "EN" : "ES"}
    </button>
  );
}
