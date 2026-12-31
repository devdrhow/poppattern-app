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
  MapLayer,
  MapMetric,
  RegionFilter,
  SortKey,
  ViewName,
} from "@/data/types";

const TOUR_KEY = "poppattern.tourSeen";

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
  const [tourReady, setTourReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(TOUR_KEY)
      .then((value) => {
        if (cancelled) return;
        if (value !== "1") setTourOpen(true);
        setTourReady(true);
      })
      .catch(() => {
        if (!cancelled) {
          setTourOpen(true);
          setTourReady(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistTourSeen = useCallback(() => {
    AsyncStorage.setItem(TOUR_KEY, "1").catch(() => undefined);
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
      tourOpen: tourReady && tourOpen,
      tourStep,
      openTab,
      openPrivacy,
      goToStep,
      closeTour,
      nextStep,
      reopenTour,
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
      tourReady,
      tourOpen,
      tourStep,
      openTab,
      openPrivacy,
      goToStep,
      closeTour,
      nextStep,
      reopenTour,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext);
  if (!value) throw new Error("useAppState must be used inside AppStateProvider");
  return value;
}
