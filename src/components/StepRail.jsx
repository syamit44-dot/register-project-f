import Icon from "./Icon";
import { useLanguage } from "../i18n.jsx";

export default function StepRail({ current, completedSteps, onGoTo }) {
  const { t } = useLanguage();

  const steps = [
    { icon: "barn", title: t("farmInformation"), hint: `${t("farmName")} / ${t("address")} / ${t("contactName")}` },
    { icon: "router", title: t("deviceInformation"), hint: `${t("platform")} / ${t("model")} / ${t("house")}` },
    { icon: "user", title: t("appUsers"), hint: `${t("Username")} / ${t("UserType")}` },
    { icon: "clipboard-text", title: t("confirmInformation"), hint: `${t("note")} / PDPA` },
  ];

  // v2: four thin progress bars with a mono step number and the step title (no second hint line)
  return (
    <nav aria-label={t("registrationSteps")}>
      <ol className="m-0 grid list-none grid-cols-2 gap-x-2 gap-y-4 p-0 sm:grid-cols-4">
        {steps.map((step, i) => {
          const isActive = i === current;
          const isDone = i < completedSteps && !isActive;
          const reached = isActive || isDone;

          return (
            <li key={i} className="min-w-0">
              <button
                type="button"
                aria-current={isActive ? "step" : undefined}
                onClick={() => onGoTo(i)}
                title={step.hint}
                className="group flex w-full flex-col gap-2 rounded-control text-left outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
              >
                <span className={`block h-1 w-full rounded-full transition-colors ${reached ? "bg-brand" : "bg-line group-hover:bg-line-strong"}`} />
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className={`mono text-[12px] font-medium ${isDone ? "text-good" : isActive ? "text-brand" : "text-ink-soft"}`}>
                    {isDone ? <Icon name="check" style={{ fontSize: 12 }} /> : `0${i + 1}`}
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
