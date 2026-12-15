import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppShellStyles, PageHeader, SidebarNav, SignOutModal } from "../components/AppShell";
import { IconSprite } from "../components/IconSprite";
import Icon from "../components/Icon";
import { getAuth } from "../api/auth";
import { signOut } from "../api/client";
import { useLanguage } from "../i18n.jsx";

function maskEmail(email) {
  if (!email || !email.includes("@")) return email || "-";
  const [local, domain] = email.split("@");
  const visible = local.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(local.length - 2, 3))}@${domain}`;
}

function Field({ label, value }) {
  return (
    <div>
      <p className="text-[12px] tracking-[0.03em] text-ink-soft">{label}</p>
      <p className="mt-0.5 truncate text-[14px] text-ink">{value || "-"}</p>
    </div>
  );
}

export default function AccountPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [auth] = useState(getAuth());
  const homeTo = auth?.is_admin ? "/admin" : "/home";
  const [signOutConfirmOpen, setSignOutConfirmOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleSignOut() {
    await signOut();
    navigate("/", { replace: true });
  }

  const fullName = [auth?.first_name, auth?.last_name].filter(Boolean).join(" ") || "-";
  const avatarInitial = (auth?.first_name || auth?.username || "?").trim().charAt(0).toUpperCase();
  const email = auth?.email ?? (auth?.username?.includes("@") ? auth.username : "");

  return (
    <>
      <AppShellStyles />
      <div className="flex h-screen overflow-hidden bg-gradient-to-b from-[var(--page-top)] to-[var(--page-bottom)]">
        <IconSprite />

        <SidebarNav
          homeTo={homeTo}
          active="account"
          width="w-80"
          mobileOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onSignOutClick={() => {
            setSidebarOpen(false);
            setSignOutConfirmOpen(true);
          }}
        />

        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* ปุ่มเปิดเมนู — แสดงเฉพาะจอมือถือ (เดสก์ท็อปใช้แถบเมนูซ้ายที่แสดงตลอดอยู่แล้ว) */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="fixed left-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-soft shadow-[0_6px_18px_rgba(15,23,42,0.18)] md:hidden"
            aria-label={t("openMenu")}
          >
            <Icon name="menu" style={{ fontSize: 18 }} />
          </button>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="v2-container flex w-full flex-col gap-6 px-5 pb-16 pt-16 sm:px-8 md:pt-8">
              <div className="flex w-full flex-col gap-6">
                <PageHeader
                  breadcrumb={<><button type="button" onClick={() => navigate(homeTo)} className="hover:text-ink">{t("navHome")}</button> / {t("accountTitle")}</>}
                  title={t("accountTitle")}
                  subtitle={t("accountSubtitle")}
                />

                <div className="v2-card app-card-enter overflow-hidden">
                  <div className="flex items-center gap-4 border-b border-line px-6 py-6">
                    <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[20px] font-semibold text-brand">
                      {avatarInitial}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[16px] font-semibold text-ink">{fullName}</p>
                      <p className="truncate text-[14px] text-ink-soft">{maskEmail(email)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 gap-y-5 p-6 sm:grid-cols-3">
                    <Field label={t("firstNameLabel")} value={auth?.first_name} />
                    <Field label={t("lastNameLabel")} value={auth?.last_name} />
                    <Field label={t("emailLabel")} value={maskEmail(email)} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <SignOutModal
          open={signOutConfirmOpen}
          onCancel={() => setSignOutConfirmOpen(false)}
          onConfirm={handleSignOut}
        />
      </div>
    </>
  );
}
