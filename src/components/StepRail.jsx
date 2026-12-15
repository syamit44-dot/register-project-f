import Icon from "./Icon";
import { useLanguage } from "../i18n.jsx";

// complete[i]: every required field of step i is filled (optional fields do not count)
export default function StepRail({ current, complete = [], onGoTo }) {
  const { t } = useLanguage();

  const steps = [
    { icon: "barn", title: t("farmInformation"), hint: `${t("farmName")} / ${t("address")} / ${t("contactName")}` },
    { icon: "router", title: t("deviceInformation"), hint: `${t("platform")} / ${t("model")} / ${t("house")}` },
    { icon: "user", title: t("appUsers"), hint: `${t("Username")} / ${t("UserType")}` },
    { icon: "clipboard-text", title: t("confirmInformation"), hint: `${t("note")} / PDPA` },
  ];

  // v2: four thin progress bars, a 16px step number and the step title (no second hint line).
  // Bar: solid brand when the step is complete, faded brand for the current incomplete step, grey otherwise.
  return (
    <nav aria-label={t("registrationSteps")}>
      <ol className="m-0 grid list-none grid-cols-2 gap-x-2 gap-y-4 p-0 sm:grid-cols-4">
        {steps.map((step, i) => {
          const isActive = i === current;
          const isDone = Boolean(complete[i]);

          return (
            <li key={i} className="min-w-0">
              <button
                type="button"
                aria-current={isActive ? "step" : undefined}
                onClick={() => onGoTo(i)}
                title={step.hint}
                className="group flex w-full flex-col gap-2 rounded-control text-left outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                <span className={`block h-1 w-full rounded-full transition-colors ${isDone ? "bg-brand" : isActive ? "bg-brand opacity-40" : "bg-line group-hover:bg-line-strong"}`} />
                <span className="flex min-w-0 items-center gap-2">
                  <span className={`flex h-6 min-w-4 items-center text-[16px] font-semibold leading-none ${isDone ? "text-good" : isActive ? "text-brand" : "text-ink-soft"}`}>
                    {isDone ? <Icon name="check" style={{ fontSize: 16 }} /> : i + 1}
                  </span>
                  <span className={`truncate text-[14px] ${isActive ? "font-semibold text-ink" : isDone ? "font-medium text-ink" : "font-medium text-ink-soft"}`}>
                    {step.title}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
