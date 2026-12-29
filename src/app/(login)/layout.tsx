import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-login-body",
  display: "swap",
});

export default function LoginGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${manrope.variable} login-fonts min-h-dvh w-full min-w-0 overflow-x-hidden`}
    >
      {children}
    </div>
  );
}