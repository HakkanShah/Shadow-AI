import Link from "next/link";
import { LogOut } from "lucide-react";
import Logo from "../ShadowLogo";
import ThemeToggle from "../ThemeToggle";
import s from "./AdminHeader.module.css";

export default function AdminHeader({ onLogout }: { onLogout?: () => void }) {
  return (
    <header className={s.bar}>
      <Link href="/">
        <Logo size={40} />
        Shadow
      </Link>
      <span>Admin</span>
      <ThemeToggle />
      {onLogout && (
        <button
          className={s.logout}
          onClick={onLogout}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={17} />
          <span>Sign out</span>
        </button>
      )}
    </header>
  );
}
