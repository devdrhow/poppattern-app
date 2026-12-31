import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { TUTORIAL, TAB_HREF } from "@/data/tutorial";
import type {
  ArPermission,
  ArScene,
  LifeStage,
  MapLayer,
  MapMetric,
  RegionFilter,
  SortKey,
  ViewName,
} from "@/data/types";

const TOUR_KEY = "poppattern.tourSeen";
const ONBOARD_KEY = "poppattern.onboarding";
const SAVED_KEY = "poppattern.saved";

interface OnboardingRecord {
  done: boolean;
  stage: LifeStage;
  homeId: string | null;
}

interface AppStateValue {
  query: string;
  setQuery: (v: string) => void;
  exRegion: RegionFilter;
  setExRegion: (v: RegionFilter) => void;
  sort: SortKey;
  setSort: (v: SortKey) => void;
  exSelected: string;
  setExSelected: (v: string) => void;
  layers: Record<string, boolean>;
  setLayer: (key: string, value: boolean) => void;
  hereId: string;
  homeId: string;
  setHereId: (v: string) => void;
  setHomeId: (v: string) => void;
  swapCompare: () => void;
  compareCity: (id: string) => void;
  mapMetric: MapMetric;
  setMapMetric: (v: MapMetric) => void;
  mapLayer: MapLayer;
  setMapLayer: (v: MapLayer) => void;
  mapRegion: RegionFilter;
  setMapRegion: (v: RegionFilter) => void;
  mapSelected: string;
  setMapSelected: (v: string) => void;
  mapZoom: number;
  setMapZoom: (v: number) => void;
  scene: ArScene;
  setScene: (v: ArScene) => void;
  arPermission: ArPermission;
  setArPermission: (v: ArPermission) => void;
  privacyFirst: boolean;
  setPrivacyFirst: (v: boolean) => void;
  tourOpen: boolean;
  tourStep: number;
  openTab: (view: ViewName) => void;
  openPrivacy: () => void;
  goToStep: (step: number) => void;
  closeTour: () => void;
  nextStep: () => void;
  reopenTour: () => void;
  stage: LifeStage;
  setStage: (v: LifeStage) => void;
  onboardingOpen: boolean;
  completeOnboarding: (stage: LifeStage, homeId: string | null) => void;
  skipOnboarding: () => void;
  reopenOnboarding: () => void;
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSave: (id: string) => void;
  removeSaved: (id: string) => void;
  undoRemove: () => void;
  lastRemoved: string | null;
  savedOpen: boolean;
  setSavedOpen: (v: boolean) => void;
  shareCityId: string | null;
  setShareCityId: (v: string | null) => void;
  detailsOpen: boolean;
  setDetailsOpen: (v: boolean) => void;
  prefsReady: boolean;
}

const AppStateContext = createContext<AppStateValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [exRegion, setExRegion] = useState<RegionFilter>("All");
  const [sort, setSort] = useState<SortKey>("npp");
  const [exSelected, setExSelected] = useState("Atlanta, GA");
  const [layers, setLayers] = useState<Record<string, boolean>>({});
  const [hereId, setHereId] = useState("Charlotte, NC");
  const [homeId, setHomeId] = useState("Chicago, IL");
  const [mapMetric, setMapMetric] = useState<MapMetric>("npp");
  const [mapLayer, setMapLayer] = useState<MapLayer>("cities");
  const [mapRegion, setMapRegion] = useState<RegionFilter>("All");
  const [mapSelected, setMapSelected] = useState("Atlanta, GA");
  const [mapZoom, setMapZoom] = useState(1);
  const [scene, setScene] = useState<ArScene>("atlanta");
  const [arPermission, setArPermission] = useState<ArPermission>("ask");
  const [privacyFirst, setPrivacyFirst] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [tourSeen, setTourSeen] = useState(true);
  const [stage, setStageState] = useState<LifeStage>("all");
  const [onboardingDone, setOnboardingDone] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [lastRemoved, setLastRemoved] = useState<string | null>(null);
  const [savedOpen, setSavedOpen] = useState(false);
  const [shareCityId, setShareCityId] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [prefsReady, setPrefsReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([AsyncStorage.getItem(TOUR_KEY), AsyncStorage.getItem(ONBOARD_KEY), AsyncStorage.getItem(SAVED_KEY)])
      .then(([tour, onboard, saved]) => {
        if (cancelled) return;
        const seen = tour === "1";
        setTourSeen(seen);
        let done = false;
        if (onboard) {
          try {
            const parsed = JSON.parse(onboard) as OnboardingRecord;
            done = !!parsed.done;
            setOnboardingDone(done);
            if (parsed.stage) setStageState(parsed.stage);
            if (parsed.homeId) setHomeId(parsed.homeId);
          } catch {
            setOnboardingDone(false);
          }
        } else {
          setOnboardingDone(false);
        }
        if (done && !seen) setTourOpen(true);
        if (saved) {
          try {
            const parsed = JSON.parse(saved) as string[];
            if (Array.isArray(parsed)) setSavedIds(parsed);
          } catch {
            setSavedIds([]);
          }
        }
        setPrefsReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setOnboardingDone(false);
          setTourSeen(false);
          setPrefsReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistTourSeen = useCallback(() => {
    setTourSeen(true);
    AsyncStorage.setItem(TOUR_KEY, "1").catch(() => undefined);
  }, []);

  const persistOnboarding = useCallback((record: OnboardingRecord) => {
    AsyncStorage.setItem(ONBOARD_KEY, JSON.stringify(record)).catch(() => undefined);
  }, []);

  const persistSaved = useCallback((ids: string[]) => {
    AsyncStorage.setItem(SAVED_KEY, JSON.stringify(ids)).catch(() => undefined);
  }, []);

  const setLayer = useCallback((key: string, value: boolean) => {
    setLayers((prev) => ({ ...prev, [key]: value }));
  }, []);

  const swapCompare = useCallback(() => {
    setHereId(homeId);
    setHomeId(hereId);
  }, [hereId, homeId]);

  const openTab = useCallback(
    (view: ViewName) => {
      setPrivacyFirst(false);
      router.push(TAB_HREF[view]);
    },
    [router],
  );

  const compareCity = useCallback(
    (id: string) => {
      setHereId(id);
      setPrivacyFirst(false);
      router.push("/compare");
    },
    [router],
  );

  const openPrivacy = useCallback(() => {
    setTourOpen(false);
    setPrivacyFirst(true);
    router.push("/help");
  }, [router]);

  const goToStep = useCallback(
    (step: number) => {
      const clamped = Math.max(0, Math.min(step, TUTORIAL.length - 1));
      const current = TUTORIAL[clamped];
      setTourStep(clamped);
      setPrivacyFirst(false);
      if (current.mapJobs !== undefined) setMapLayer(current.mapJobs ? "jobs" : "cities");
      router.push(TAB_HREF[current.view]);
    },
    [router],
  );

  const closeTour = useCallback(() => {
    setTourOpen(false);
    persistTourSeen();
  }, [persistTourSeen]);

  const nextStep = useCallback(() => {
    if (tourStep >= TUTORIAL.length - 1) closeTour();
    else goToStep(tourStep + 1);
  }, [closeTour, goToStep, tourStep]);

  const reopenTour = useCallback(() => {
    setTourOpen(true);
    goToStep(0);
  }, [goToStep]);

  const setStage = useCallback(
    (next: LifeStage) => {
      setStageState(next);
      persistOnboarding({ done: true, stage: next, homeId });
    },
    [homeId, persistOnboarding],
  );

  const completeOnboarding = useCallback(
    (nextStage: LifeStage, nextHome: string | null) => {
      setStageState(nextStage);
      if (nextHome) setHomeId(nextHome);
      setOnboardingDone(true);
      persistOnboarding({ done: true, stage: nextStage, homeId: nextHome });
      if (!tourSeen) setTourOpen(true);
    },
    [persistOnboarding, tourSeen],
  );

  const skipOnboarding = useCallback(() => {
    setOnboardingDone(true);
    persistOnboarding({ done: true, stage, homeId: null });
    if (!tourSeen) setTourOpen(true);
  }, [persistOnboarding, stage, tourSeen]);

  const reopenOnboarding = useCallback(() => {
    setOnboardingDone(false);
    setTourOpen(false);
  }, []);

  const toggleSave = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
        persistSaved(next);
        return next;
      });
      setLastRemoved(null);
    },
    [persistSaved],
  );

  const removeSaved = useCallback(
    (id: string) => {
      setSavedIds((prev) => {
        const next = prev.filter((item) => item !== id);
        persistSaved(next);
        return next;
      });
      setLastRemoved(id);
    },
    [persistSaved],
  );

  const undoRemove = useCallback(() => {
    if (!lastRemoved) return;
    setSavedIds((prev) => {
      if (prev.includes(lastRemoved)) return prev;
      const next = [...prev, lastRemoved];
      persistSaved(next);
      return next;
    });
    setLastRemoved(null);
  }, [lastRemoved, persistSaved]);

  const value = useMemo<AppStateValue>(
    () => ({
      query,
      setQuery,
      exRegion,
      setExRegion,
      sort,
      setSort,
      exSelected,
      setExSelected,
      layers,
      setLayer,
      hereId,
      homeId,
      setHereId,
      setHomeId,
      swapCompare,
      compareCity,
      mapMetric,
      setMapMetric,
      mapLayer,
      setMapLayer,
      mapRegion,
      setMapRegion,
      mapSelected,
      setMapSelected,
      mapZoom,
      setMapZoom,
      scene,
      setScene,
      arPermission,
      setArPermission,
      privacyFirst,
      setPrivacyFirst,
      tourOpen: prefsReady && onboardingDone && tourOpen,
      tourStep,
      openTab,
      openPrivacy,
      goToStep,
      closeTour,
      nextStep,
      reopenTour,
      stage,
      setStage,
      onboardingOpen: prefsReady && !onboardingDone,
      completeOnboarding,
      skipOnboarding,
      reopenOnboarding,
      savedIds,
      isSaved: (id: string) => savedIds.includes(id),
      toggleSave,
      removeSaved,
      undoRemove,
      lastRemoved,
      savedOpen,
      setSavedOpen,
      shareCityId,
      setShareCityId,
      detailsOpen,
      setDetailsOpen,
      prefsReady,
    }),
    [
      query,
      exRegion,
      sort,
      exSelected,
      layers,
      setLayer,
      hereId,
      homeId,
      swapCompare,
      compareCity,
      mapMetric,
      mapLayer,
      mapRegion,
      mapSelected,
      mapZoom,
      scene,
      arPermission,
      privacyFirst,
      tourOpen,
      tourStep,
      openTab,
      openPrivacy,
      goToStep,
      closeTour,
      nextStep,
      reopenTour,
      stage,
      setStage,
      prefsReady,
      onboardingDone,
      completeOnboarding,
      skipOnboarding,
      reopenOnboarding,
      savedIds,
      toggleSave,
      removeSaved,
      undoRemove,
      lastRemoved,
      savedOpen,
      shareCityId,
      detailsOpen,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}
