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
    body: "Compare 88 U.S. cities using real Census and cost-of-living data. Optional first-open questions can tailor which numbers show first. poppattern is information only, never a recommendation of where to live.",
  },
  {
    view: "explore",
    title: "Find a city",
    body: "On Explore, search for a city or state, or spin the city wheel by swiping up or down. A short swipe moves one city. The region chips stay at the top and narrow the wheel. Tap the center card or View to open that city's story. Back returns to the same city on the wheel. Saved chips jump back to cities you kept on this device.",
  },
  {
    view: "explore",
    title: "Read the city story",
    body: "Open a city from the wheel or search. The story view starts with three plain-language sentences, then headline figures. Save, Share, and Compare sit under the story. Tap the source line to see margins of error. Back returns to the wheel.",
  },
  {
    view: "explore",
    title: "Reliability flags",
    body: "If a figure is less precise, poppattern labels it Use caution: less precise. If it is not reliable enough, the app says Not enough reliable data to show this. Hidden figures are never treated as zero.",
  },
  {
    view: "compare",
    title: "Compare Here vs. Home",
    body: "Pick where you're going under Here and where you're from under Home. If you named a home city in the optional questions, Home is already filled in. A difference appears only when both figures are fully reliable and statistically clear.",
  },
  {
    view: "map",
    mapJobs: false,
    title: "Explore the U.S. map",
    body: "On 3D Map & Jobs, tap a city dot to select it. Switch the metric, pick a Region to zoom in, or use Zoom in, Zoom out, and Reset. Amber dots are the top quarter of fully reliable figures for that metric.",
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
    body: "The first time you open Street AR, you'll be asked to allow your camera and location. Tap Allow and continue, or Not now. Once allowed, switch between Atlanta, Charlotte vs. Chicago, and Houston to see the 3D street-level AR concept previews.",
  },
  {
    view: "help",
    title: "Find answers in Help",
    body: "On Help, read where the data comes from, the reliability rule, and how privacy works. You can change the optional first-open answers, manage Street AR access, or tap Replay the walkthrough.",
  },
];

export const TAB_HREF: Record<ViewName, "/explore" | "/compare" | "/map" | "/ar" | "/help"> = {
  explore: "/explore",
  compare: "/compare",
  map: "/map",
  ar: "/ar",
  help: "/help",
};
