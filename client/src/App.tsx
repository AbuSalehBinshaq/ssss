import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import NewsManagement from "@/pages/news-management";
import TeamsManagement from "@/pages/teams-management";
import PlayersManagement from "@/pages/players-management";
import MatchesManagement from "@/pages/matches-management";
import TransfersManagement from "@/pages/transfers-management";
import UsersManagement from "@/pages/users-management";
import Settings from "@/pages/settings";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/login" component={Login} />
        </>
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/news" component={NewsManagement} />
          <Route path="/teams" component={TeamsManagement} />
          <Route path="/players" component={PlayersManagement} />
          <Route path="/matches" component={MatchesManagement} />
          <Route path="/transfers" component={TransfersManagement} />
          <Route path="/users" component={UsersManagement} />
          <Route path="/settings" component={Settings} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
