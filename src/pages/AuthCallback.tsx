import { useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/i18n/I18nProvider";

const AuthCallback = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: Location } };
  const { verifyMagicToken, completeWithTokens } = useAuth();
  const { t } = useI18n();

  useEffect(() => {
    const token = params.get("token");
    const email = params.get("email");
    const redirect = params.get("redirect");

    const accessToken = params.get("accessToken");
    const refreshToken = params.get("refreshToken");

    // Case 1: Backend redirected to FE with tokens already in URL (/magic-callback)
    if (accessToken && refreshToken) {
      completeWithTokens(accessToken, refreshToken, email || undefined);
      const target = redirect || (location?.state as any)?.from?.pathname || "/";
      navigate(target, { replace: true });
      return;
    }

    // Case 2: FE received token (manual/dev flow) -> exchange via POST /auth/verify-magic
    if (token) {
      verifyMagicToken(token, email)
        .then(() => {
          const target = redirect || (location?.state as any)?.from?.pathname || "/";
          navigate(target, { replace: true });
        })
        .catch(() => navigate("/login", { replace: true }));
    }
  }, [params, verifyMagicToken, completeWithTokens, navigate, location]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 flex items-center justify-center px-4">
      <Card className="w-full max-w-md bg-white border border-gray-200 shadow-xl p-6 text-center">
        <p className="text-gray-800">{t("auth.verifying")}</p>
      </Card>
    </div>
  );
};

export default AuthCallback;
