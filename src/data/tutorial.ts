import type { ViewName } from "./types";

export interface TutorialStep {
  view: ViewName;
  mapJobs?: boolean;
  title: string;
  body: string;
}

export const TUTORIAL: TutorialStep[] = [
  {
    view: "explore",
    title: "Welcome to poppattern",
    body: "Compare 88 U.S. cities using real Census and cost-of-living data. Use the five tabs to move between Explore, Here vs. Home, 3D Map & Jobs, Street AR, and Help.",
  },
  {
    view: "explore",
    title: "Find a city",
    body: "On Explore, type a city or state in Search, pick a Region, and choose how to Sort by: purchasing power, Black population share, homeownership, or lowest rent.",
  },
  {
    view: "explore",
    title: "Open a city snapshot",
    body: "Tap a city name in the Cities list. Its snapshot shows income, cost-adjusted purchasing power, Black population share, homeownership, rent, and whether the margin of error is wider.",
  },
  {
    view: "explore",
    title: "Try the Phase 2 layers",
    body: "Under Opt-in Phase 2 layers, turn on any switch. A preview card explains what that layer will show for the selected city. All layers start off.",
  },
  {
    view: "compare",
    title: "Compare Here vs. Home",
    body: "Pick where you're going under Here and where you're from under Home. See both cities side by side with the difference, plus charts. Swap flips the two cities.",
  },
  {
    view: "map",
    mapJobs: false,
    title: "Explore the U.S. map",
    body: "On 3D Map & Jobs, tap a city dot to select it. Switch the metric, pick a Region to zoom in, or use Zoom in, Zoom out, and Reset. Amber dots are the top quarter for that metric.",
  },
  {
    view: "map",
    mapJobs: true,
    title: "Preview job clusters",
    body: "Turn on LEHD/LODES Job Clusters (Phase 2). Violet beacons appear on the map, and a preview card explains the planned job-cluster layer.",
  },
  {
    view: "ar",
    title: "See street-level AR",
    body: "The first time you open Street AR, you'll be asked to allow your camera and location. Tap Allow and continue, or Not now. Once allowed, switch between Atlanta, Charlotte vs. Chicago, and Houston to see the 3D street-level AR concept previews, followed by the plan for AR smart glasses.",
  },
  {
    view: "help",
    title: "Find answers in Help",
    body: "On Help, read where the data comes from, what margin of error and purchasing power mean, and how your privacy is protected. You can manage Street AR access or tap Replay the walkthrough to start this tour again.",
  },
];

export const TAB_HREF: Record<ViewName, "/explore" | "/compare" | "/map" | "/ar" | "/help"> = {
  explore: "/explore",
  compare: "/compare",
  map: "/map",
  ar: "/ar",
  help: "/help",
};
