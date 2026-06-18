import { Logo } from "@/components/brand";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <Logo href="/" className="text-primary-foreground [&_span]:bg-primary-foreground [&_span]:text-primary" />
        <div className="max-w-md">
          <p className="text-2xl font-medium leading-snug tracking-tight">
            &ldquo;The work that usually goes invisible is exactly what you
            forget at review time.&rdquo;
          </p>
          <p className="mt-4 text-sm text-primary-foreground/70">
            WorkProof keeps a private, structured record of your impact — so you
            walk into reviews, promotions, and raises with evidence, not
            last-minute memory.
          </p>
        </div>
        <div className="text-sm text-primary-foreground/60">
          Private by default. Your wins are yours.
        </div>
      </div>
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo href="/" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
