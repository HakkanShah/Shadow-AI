"use client";

import ThemeToggle from "../ThemeToggle";
import Logo from "../ShadowLogo";
import Link from "next/link";
import { useEffect, useMemo, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { AdminUserDetail, AdminUserSummary, BillingPlan } from "@/types/admin";
import styles from "./AdminDashboard.module.css";

type Props = {
  adminLabel: string;
};

type UsersApiResponse = {
  users?: AdminUserSummary[];
  error?: string;
};

type UserDetailApiResponse = {
  detail?: AdminUserDetail;
  error?: string;
};

const prettyValue = (value: unknown): string => {
  if (value === null || value === undefined) return "-";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  return JSON.stringify(value);
};

const getPlanClassName = (plan: BillingPlan): string => {
  if (plan === "lifetime") return styles.planLifetime;
  if (plan === "monthly" || plan === "semiannual" || plan === "yearly")
    return styles.planPaid;
  return styles.planFree;
};

export default function AdminDashboard({ adminLabel }: Props) {
  const router = useRouter();
  const auth = useMemo(() => getFirebaseAuth(), []);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("Account");
  const [message, setMessage] = useState("");
  const request = useRef(0);
  const listRequest = useRef(0);
  const previous = useRef<HTMLButtonElement | null>(null);
  const back = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [plan, setPlan] = useState<BillingPlan>("free");
  const [note, setNote] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [savingBilling, setSavingBilling] = useState(false);
  const [savingStatus, setSavingStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saving = savingStatus || savingBilling;
  const loadUsers = async (searchText = "") => {
    const id = ++listRequest.current;
    setLoadingUsers(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("limit", "100");
      if (searchText.trim()) params.set("search", searchText.trim());
      const response = await fetch(`/api/admin/users?${params.toString()}`);
      const payload = (await response.json()) as UsersApiResponse;
      if (!response.ok)
        throw new Error(payload.error || "FAILED_TO_LOAD_USERS");
      if (id !== listRequest.current) return;
      const nextUsers = payload.users || [];
      setAppliedQuery(searchText);
      setUsers(nextUsers);

      setSelectedUid((current) =>
        nextUsers.some((u) => u.uid === current)
          ? current
          : (nextUsers[0]?.uid ?? null),
      );
    } catch (caught) {
      if (id !== listRequest.current) return;
      setError(String(caught).replace("Error: ", ""));
    } finally {
      if (id === listRequest.current) setLoadingUsers(false);
    }
  };

  const loadDetail = async (uid: string) => {
    if (!uid) return;
    const id = ++request.current;
    setLoadingDetail(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(uid)}`,
      );
      const payload = (await response.json()) as UserDetailApiResponse;
      if (!response.ok || !payload.detail) {
        throw new Error(payload.error || "FAILED_TO_LOAD_USER");
      }
      if (id !== request.current) return;
      setDetail(payload.detail);
      setPlan(payload.detail.user.billingPlan);
      setNote(
        typeof payload.detail.billingRaw?.note === "string"
          ? payload.detail.billingRaw.note
          : "",
      );
    } catch (caught) {
      if (id !== request.current) return;
      setError(String(caught).replace("Error: ", ""));
    } finally {
      if (id === request.current) setLoadingDetail(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  useEffect(() => {
    if (selectedUid) void loadDetail(selectedUid);
    else {
      request.current++;
      setLoadingDetail(false);
      setDetail(null);
    }
  }, [selectedUid]);

  useEffect(() => {
    if (!matchMedia("(max-width:1050px)").matches) return;
    if (open) back.current?.focus();
    else previous.current?.focus();
  }, [open]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "DELETE" }).catch(() => {});
    await signOut(auth).catch(() => {});
    router.push("/admin/login");
    router.refresh();
  };

  const saveBilling = async () => {
    if (!selectedUid) return;
    setMessage("");
    setSavingBilling(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(selectedUid)}/billing`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan, note }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok)
        throw new Error(payload?.error || "FAILED_TO_SAVE_BILLING");
      setMessage("Billing saved.");
      await Promise.all([loadUsers(appliedQuery), loadDetail(selectedUid)]);
    } catch (caught) {
      setError(String(caught).replace("Error: ", ""));
    } finally {
      setSavingBilling(false);
    }
  };

  const saveStatus = async (disabled: boolean) => {
    if (!selectedUid) return;
    if (
      disabled &&
      !window.confirm(
        "Disable access for " + (detail?.user.email || selectedUid) + "?",
      )
    )
      return;
    setMessage("");
    setSavingStatus(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/users/${encodeURIComponent(selectedUid)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ disabled }),
        },
      );
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!response.ok)
        throw new Error(payload?.error || "FAILED_TO_SAVE_STATUS");
      setMessage(disabled ? "Account disabled." : "Account enabled.");
      await Promise.all([loadUsers(appliedQuery), loadDetail(selectedUid)]);
    } catch (caught) {
      setError(String(caught).replace("Error: ", ""));
    } finally {
      setSavingStatus(false);
    }
  };

  const selectedUser = detail?.user.uid === selectedUid ? detail.user : null;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link className={styles.kicker} href="/">
            <Logo size={31} />
            Shadow
          </Link>
          <h1>User management</h1>
          <p className={styles.subline}>Signed in as {adminLabel}</p>
        </div>
        <div className={styles.headerActions}>
          <ThemeToggle />
          <button
            type="button"
            className={styles.logout}
            onClick={() => void handleLogout()}
          >
            Sign out
          </button>
        </div>
      </header>

      {error ? (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      ) : null}

      <main className={styles.grid} data-open={open}>
        <section className={styles.usersPane}>
          <div className={styles.usersPaneTop}>
            <h2>Users</h2>
            <button
              type="button"
              className={styles.refresh}
              onClick={() => {
                void loadUsers(appliedQuery);
                if (selectedUid) void loadDetail(selectedUid);
              }}
              disabled={loadingUsers || saving}
            >
              {loadingUsers ? "Refreshing..." : "Refresh"}
            </button>
          </div>
          <form
            className={styles.searchRow}
            onSubmit={(event) => {
              event.preventDefault();
              if (!saving && !loadingUsers) {
                setMessage("");
                setTab("Account");
                void loadUsers(query);
              }
            }}
          >
            <input
              type="search"
              aria-label="Search users"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Email, ID or name"
            />
            <button type="submit" disabled={loadingUsers || saving}>
              Search
            </button>
          </form>
          <div className={styles.userList}>
            {users.map((user) => (
              <button
                type="button"
                key={user.uid}
                aria-pressed={selectedUid === user.uid}
                className={`${styles.userItem} ${
                  selectedUid === user.uid ? styles.userItemActive : ""
                }`}
                disabled={saving || loadingUsers}
                onClick={(event) => {
                  previous.current = event.currentTarget;
                  setTab("Account");
                  setMessage("");
                  setOpen(true);
                  if (
                    selectedUid === user.uid &&
                    !selectedUser &&
                    !loadingDetail
                  )
                    void loadDetail(user.uid);
                  setSelectedUid(user.uid);
                }}
              >
                <div className={styles.userHead}>
                  <strong>{user.displayName || user.email || user.uid}</strong>
                  <span className={getPlanClassName(user.billingPlan)}>
                    {user.billingPlan}
                  </span>
                </div>
                <p>
                  {user.disabled ? "Disabled · " : ""}
                  {user.displayName && user.email ? user.email : user.uid}
                </p>
              </button>
            ))}
            {!loadingUsers && users.length === 0 ? (
              <p className={styles.empty}>No users found.</p>
            ) : null}
          </div>
        </section>

        <section className={styles.detailPane}>
          <button
            className={styles.back}
            ref={back}
            disabled={saving}
            onClick={() => setOpen(false)}
          >
            ← All users
          </button>
          {!selectedUser ? (
            <p className={styles.empty}>
              {loadingDetail
                ? "Loading user…"
                : "Select a user to view details."}
            </p>
          ) : (
            <>
              <div className={styles.detailHeader}>
                <h2>
                  {selectedUser.displayName ||
                    selectedUser.email ||
                    selectedUser.uid}
                </h2>
                <p className={styles.mono}>{selectedUser.uid}</p>
              </div>

              <div className={styles.tabs}>
                {["Account", "Billing", "Activity"].map((name) => (
                  <button
                    key={name}
                    aria-pressed={tab === name}
                    disabled={saving}
                    onClick={() => {
                      setMessage("");
                      setTab(name);
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
              {message && !error && (
                <p className={styles.success} role="status">
                  {message}
                </p>
              )}
              <div hidden={tab !== "Account"} className={styles.card}>
                <h3>Account status</h3>
                <p>Email: {selectedUser.email || "-"}</p>
                <p>Provider: {selectedUser.providerId || "-"}</p>
                <p>
                  Email Verified: {selectedUser.emailVerified ? "Yes" : "No"}
                </p>
                <p>Last Sign-In: {selectedUser.lastSignInTime || "-"}</p>
                <p>Disabled: {selectedUser.disabled ? "Yes" : "No"}</p>
                <div className={styles.row}>
                  <button
                    type="button"
                    className={styles.disableBtn}
                    onClick={() => void saveStatus(!selectedUser.disabled)}
                    disabled={saving || loadingDetail || loadingUsers}
                  >
                    {savingStatus
                      ? "Saving..."
                      : selectedUser.disabled
                        ? "Enable User"
                        : "Disable User"}
                  </button>
                </div>
              </div>

              <div hidden={tab !== "Billing"} className={styles.card}>
                <h3>Manual billing</h3>
                <p>Current Plan: {selectedUser.billingPlan}</p>
                <p>Activated At: {selectedUser.billingActivatedAt || "-"}</p>
                <p>Expires At: {selectedUser.billingExpiresAt || "-"}</p>
                <div className={styles.formGrid}>
                  <label>
                    Plan
                    <select
                      disabled={saving || loadingDetail || loadingUsers}
                      value={plan}
                      onChange={(event) =>
                        setPlan(event.target.value as BillingPlan)
                      }
                    >
                      <option value="free">Free</option>
                      <option value="monthly">1 Month</option>
                      <option value="semiannual">6 Months</option>
                      <option value="yearly">1 Year</option>
                      <option value="lifetime">Lifetime</option>
                    </select>
                  </label>
                  <label>
                    Internal Note
                    <textarea
                      disabled={saving || loadingDetail || loadingUsers}
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Reason for this change (optional)"
                    />
                  </label>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => void saveBilling()}
                    disabled={saving || loadingDetail || loadingUsers}
                  >
                    {savingBilling ? "Saving..." : "Save Billing"}
                  </button>
                </div>
              </div>

              {tab === "Activity" &&
                (
                  [
                    ["Devices", detail?.devices],
                    ["Login events", detail?.logins],
                    ["App events", detail?.events],
                  ] as const
                ).map(([title, entries]) => (
                  <details className={styles.card} key={title}>
                    <summary>
                      {title} ({entries?.length ?? 0})
                    </summary>
                    <div className={styles.activityList}>
                      {entries?.length ? (
                        entries.map((entry) => (
                          <div key={entry.id} className={styles.activityItem}>
                            <strong>{entry.id}</strong>
                            {Object.entries(entry.data).map(([key, value]) => (
                              <p key={key}>
                                {key}: {prettyValue(value)}
                              </p>
                            ))}
                          </div>
                        ))
                      ) : (
                        <p className={styles.empty}>No records yet.</p>
                      )}
                    </div>
                  </details>
                ))}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
