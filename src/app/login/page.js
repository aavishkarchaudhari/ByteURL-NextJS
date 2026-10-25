export const metadata = {
  title: "Log In",
  description: "Log in to your ByteURL account.",
};

export default function LoginPage() {
  return (
    <div className="container mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Log In</h1>
      <p className="text-muted-foreground mt-4 text-sm">
        Authentication forms and endpoints will be wired in a later phase. No
        API calls are made here.
      </p>
    </div>
  );
}
