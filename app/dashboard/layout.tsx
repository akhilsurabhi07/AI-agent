import Sidebar from "@/components/dashboard/Sidebar";
import PageTransition from "@/components/dashboard/PageTransition";
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{`
        .dash-main {
          flex: 1;
          padding-left: 240px;
          min-height: 100vh;
          background: var(--bg);
          width: 100%;
          box-sizing: border-box;
        }
        @media (max-width: 768px) {
          .dash-main {
            padding-left: 0;
            padding-top: 56px;
          }
        }
      `}</style>
      <div style={{ display: "flex", minHeight: "100vh", background: "var(--bg)" }}>
        <Sidebar />
        <main className="dash-main">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </>
  );
}
