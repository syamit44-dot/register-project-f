import Icon from "./Icon";
import RegistrationDetailView from "./RegistrationDetailView";
import Modal from "./Modal";
import { useLanguage } from "../i18n.jsx";

export default function RegistrationModal({
  registration,
  onClose,
  onApprove,
  onReject,
  onEdit,
  canModerate = true,
  pending = false,
  error,
  title,
}) {
  const { t } = useLanguage();
  if (!registration) return null;
  const { id, status } = registration;
  const editable = status !== "approved" && status !== "pushed";

  return (
    <Modal onClose={onClose} pending={pending} aria-labelledby="farm-details-title" className="max-w-[960px] overflow-hidden rounded-control">
      <div className="flex max-h-[90dvh] flex-col">
        <div className="bg-brand-dark px-6 py-4">
          <h3 id="farm-details-title" className="flex items-center gap-2 text-base font-semibold text-white">
            <Icon name="clipboard-text" />
            {title ?? t("modalTitle")}
          </h3>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          <RegistrationDetailView data={registration} />
        </div>

        {error && <p role="alert" className="px-6 py-2 text-sm text-alert">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-strong px-6 py-4">
          <button type="button" disabled={pending} onClick={onClose} className="inline-flex items-center gap-2 rounded-control border border-line-strong px-4 py-2 text-sm font-medium text-ink hover:bg-brand-tint">
            <Icon name="x" />
            {t("close")}
          </button>
          {editable && (
            <div className="flex flex-wrap gap-2.5">
              <button type="button" disabled={pending} onClick={() => onEdit(id)} className="inline-flex items-center gap-1.5 rounded-control border border-line-strong px-4 py-2 text-sm font-medium text-ink hover:bg-brand-tint">
                <Icon name="edit" style={{ fontSize: 14 }} />
                {t("edit")}
              </button>
              {canModerate && (
                <>
                  <button type="button" disabled={pending} onClick={() => onReject(id)} className="inline-flex items-center gap-2 rounded-control border border-alert-tint px-4 py-2 text-sm font-medium text-alert hover:bg-alert-tint">
                    <Icon name="x" />
                    {t("reject")}
                  </button>
                  <button type="button" disabled={pending} onClick={() => onApprove(id)} className="inline-flex items-center gap-2 rounded-control bg-brand-dark px-4 py-2 text-sm font-semibold text-white">
                    <Icon name="circle-check" />
                    {t("approve")}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
