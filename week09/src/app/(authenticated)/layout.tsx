import type { ReactNode } from "react";
import { AccountGate } from "../../components/auth/account-gate";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return <AccountGate>{children}</AccountGate>;
}
