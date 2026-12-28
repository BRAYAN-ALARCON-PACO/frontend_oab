export default function LoginGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh w-full min-w-0 overflow-x-hidden">{children}</div>
  );
}