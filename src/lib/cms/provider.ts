import type { HomePageContent } from "./types";

export interface CmsProvider {
  getHomePage(): Promise<HomePageContent>;
}
