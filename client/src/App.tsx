import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/notifications" component={Home} />
      <Route path="/balances" component={Home} />
      <Route path="/groups" component={Home} />
      <Route path="/group/:id" component={Home} />
      <Route path="/join/:code" component={Home} />
      <Route path="/history" component={Home} />
      <Route path="/settlements/:id" component={Home} />
      <Route path="/settlements" component={Home} />
      <Route path="/profile" component={Home} />
      <Route path="/add-expense" component={Home} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
