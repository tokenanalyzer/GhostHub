import { Switch, Route } from "wouter";
import { Layout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Patch from "@/pages/patch";
import Diff from "@/pages/diff";
import Release from "@/pages/release";
import Settings from "@/pages/settings";
import Memory from "@/pages/memory";
import Health from "@/pages/health";
import About from "@/pages/about";
import Help from "@/pages/help";
import NotFound from "@/pages/not-found";

export default function AppRouter() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/patch" component={Patch} />
        <Route path="/diff" component={Diff} />
        <Route path="/release" component={Release} />
        <Route path="/settings" component={Settings} />
        <Route path="/memory" component={Memory} />
        <Route path="/health" component={Health} />
        <Route path="/about" component={About} />
        <Route path="/help" component={Help} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}