import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export function Layout({ children }) {
  return (
    <div className="mx-auto grid min-h-screen max-w-[1600px] gap-6 p-4 lg:grid-cols-[320px,1fr] lg:p-6">
      <Sidebar />
      <div className="flex min-h-0 flex-col gap-6">
        <Header />
        <main className="min-h-0">{children}</main>
      </div>
    </div>
  );
}
