import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { useAuth } from "@/context/AuthContext";

const isValidEmail = (email: string) => {
  return /[^\s@]+@[^\s@]+\.[^\s@]+/.test(email);
};

const Login = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { requestMagicLink } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      toast({
        title: "อีเมลไม่ถูกต้อง",
        description: "กรุณากรอกอีเมลให้ถูกต้องรูปแบบ",
      });
      return;
    }

    try {
      setLoading(true);
      // เรียก API ส่ง magic link ที่นี่ (mock อยู่ใน AuthContext)
      await requestMagicLink(email);

      toast({
        title: "ส่งลิงก์เข้าสู่ระบบแล้ว",
        description: `กรุณาเช็คกล่องอีเมล: ${email}`,
      });

      // แนะนำให้ผู้ใช้ตรวจอีเมล แล้วค่อยกลับเข้าแอปผ่านลิงก์
      // ใน development สามารถทดสอบ flow ได้โดยใช้ Postman ตาม collection ที่ให้มา
      navigate("/login");
    } catch (err) {
      console.error(err);
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถส่งลิงก์ได้ กรุณาลองใหม่อีกครั้ง",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-100 flex items-center justify-center px-4">
      <Card className="w-full max-w-md bg-white border border-gray-200 shadow-xl p-6">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold text-white">เข้าสู่ระบบ</h1>
          <p className="text-sm text-gray-200 mt-1">เข้าสู่ระบบด้วย Magic Link ผ่านอีเมล</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-gray-800">อีเมล</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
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
            {loading ? "กำลังส่งลิงก์..." : "ส่ง Magic Link"}
          </Button>
        </form>

        <p className="text-xs text-gray-600 mt-4 text-center">
          เราจะส่งลิงก์เข้าสู่ระบบไปที่อีเมลของคุณ คลิกลิงก์นั้นเพื่อยืนยันตัวตน
        </p>
      </Card>
    </div>
  );
};

export default Login;
