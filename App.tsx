import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/context/ThemeContext";
import { UserProvider, useUser } from "@/context/UserContext";
import OnboardingModal from "@/components/OnboardingModal";
import DashboardPage from "@/pages/Dashboard";
import InsightsPage from "@/pages/InsightsPage";
import ProfilePage from "@/pages/ProfilePage";
import { GraduationCap, Bell, LayoutDashboard, BarChart2, User } from "lucide-react";

const queryClient = new QueryClient();

type Tab = "dashboard" | "insights" | "profile";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
  { id: "insights", label: "Insights", icon: <BarChart2 size={16} /> },
  { id: "profile", label: "Profile", icon: <User size={16} /> },
];

function Shell() {
  const { onboarded, profile } = useUser();
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");

  const now = new Date();
  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <>
      {!onboarded && <OnboardingModal />}

      <div className="min-h-screen bg-background flex flex-col">
        <header className="sticky top-0 z-20 bg-card/90 backdrop-blur-sm border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-2.5">
                <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h1 className="font-bold text-base leading-tight">StudentHub</h1>
                  <p className="text-xs text-muted-foreground hidden sm:block">{dateStr}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {profile && (
                  <button
                    onClick={() => setActiveTab("profile")}
                    data-testid="button-header-avatar"
                    className="text-xl w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
                  >
                    {profile.avatar}
                  </button>
                )}
                <button
                  className="relative p-2 rounded-lg hover:bg-muted transition-colors"
                  data-testid="button-notifications"
                >
                  <Bell size={18} />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                </button>
              </div>
            </div>

            <div className="flex gap-1 pb-0">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  data-testid={`button-tab-${tab.id}`}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="flex-1">
          {activeTab === "dashboard" && <DashboardPage />}
          {activeTab === "insights" && <InsightsPage />}
          {activeTab === "profile" && <ProfilePage />}
        </main>
      </div>

      <Toaster />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeProvider>
          <UserProvider>
            <Shell />
          </UserProvider>
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
