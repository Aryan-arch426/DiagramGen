import { isAuthConfigured, isGoogleConfigured, isEmailConfigured } from "@/lib/auth-config";
import App from "@/components/App";

export const dynamic = "force-dynamic";

export default function Page() {
  const authConfigured = isAuthConfigured(process.env);
  return <App authConfigured={authConfigured} googleEnabled={isGoogleConfigured(process.env)} emailEnabled={isEmailConfigured(process.env)} />;
}
