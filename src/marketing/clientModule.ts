import type { ClientModule } from "@docusaurus/types";

const clientModule: ClientModule = {
  onRouteDidUpdate({ location, previousLocation }) {
    if (
      !previousLocation ||
      (location.pathname === previousLocation.pathname &&
        location.search === previousLocation.search &&
        location.hash === previousLocation.hash)
    ) return;
    if (location.pathname !== previousLocation.pathname) {
      window.rdt?.("track", "PageVisit");
    }
    setTimeout(() => {
      window.gtag?.("set", "page_path", location.pathname + location.search + location.hash);
      window.gtag?.("event", "page_view");
    });
  },
};

export default clientModule;
