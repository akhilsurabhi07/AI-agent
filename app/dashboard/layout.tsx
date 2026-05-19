import Sidebar from "@/components/dashboard/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#efece7" }}>
      <Sidebar />
      <main
        style={{
          flex: 1,
          paddingLeft: 240,
          minHeight: "100vh",
          background: "#efece7",
          width: "100%",
        }}
      >
        {children}
      </main>
    </div>
  );
}
