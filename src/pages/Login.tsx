import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useI18n } from "@/i18n/I18nProvider";

const isValidEmail = (email: string) => {
  return /[^\s@]+@[^\s@]+\.[^\s@]+/.test(email);
};

const Login = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { requestMagicLink } = useAuth();
  const { t } = useI18n();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      toast({
        title: t("login.invalidEmail"),
        description: t("login.invalidEmailDesc"),
      });
      return;
    }

    try {
      setLoading(true);
      // เรียก API ส่ง magic link ที่นี่ (mock อยู่ใน AuthContext)
      await requestMagicLink(email);

      toast({
        title: t("login.sentTitle"),
        description: t("login.sentDesc", { email }),
      });

      // แนะนำให้ผู้ใช้ตรวจอีเมล แล้วค่อยกลับเข้าแอปผ่านลิงก์
      // ใน development สามารถทดสอบ flow ได้โดยใช้ Postman ตาม collection ที่ให้มา
      navigate("/login");
    } catch (err) {
      console.error(err);
      toast({
        title: t("login.errorTitle"),
        description: t("login.errorDesc"),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 flex items-center justify-center px-4">
      <Card className="w-full max-w-md bg-white border border-gray-200 shadow-xl p-6">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">{t("login.title")}</h1>
          <p className="text-sm text-gray-600 mt-1">{t("login.subtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-800">{t("login.emailLabel")}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t("login.emailPlaceholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className=""
              autoComplete="email"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={loading || !email}
            className="w-full"
          >
            {loading ? t("login.sending") : t("login.submit")}
          </Button>
        </form>

        <p className="text-xs text-gray-600 mt-4 text-center">{t("login.subtitle")}</p>
      </Card>
    </div>
  );
};

export default Login;
