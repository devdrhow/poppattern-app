import { ScrollView } from "react-native";

import { Body, Card, Chip, Heading, PrimaryButton, Row, SecondaryButton } from "@/components/ui";
import { LAYERS } from "@/data/layers";
import { useAppState } from "@/state/AppState";
import { useColors, useTheme } from "@/state/Theme";
import type { AppearancePreference } from "@/constants/theme";

const APPEARANCE: { value: AppearancePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

export default function HelpScreen() {
  const colors = useColors();
  const { preference, setPreference } = useTheme();
  const { arPermission, setArPermission, privacyFirst, setPrivacyFirst, reopenTour, openTab, reopenOnboarding, stage } = useAppState();

  const privacy = (
    <Card>
      <Heading>Your privacy</Heading>
      <Body>{"poppattern uses your camera and location only while you're in Street AR. We never sell or share your location."}</Body>
      <Body>
        {"You can turn either one off at any time in your phone's settings. The app still works without them: Explore, Here vs. Home (Compare), and 3D Map & Jobs don't need your camera or location."}
      </Body>
      <Body>
        {arPermission === "granted"
          ? "Street AR preview is currently allowed. Camera and location are not turned on in this first version."
          : "Camera and location are currently off."}
      </Body>
      <Row>
        {arPermission === "granted" ? <SecondaryButton label="Turn off access" onPress={() => setArPermission("ask")} /> : null}
        {privacyFirst ? (
          <>
            <SecondaryButton label="Back to Street AR" onPress={() => openTab("ar")} />
            <SecondaryButton label="Show all help" onPress={() => setPrivacyFirst(false)} />
          </>
        ) : null}
      </Row>
    </Card>
  );

  const about = (
    <>
      <Card>
        <Heading>What poppattern is</Heading>
        <Body>
          {"poppattern shares community information about places in the U.S., free for every user. It helps you learn about a place for yourself. It doesn't tell you where you should live."}
        </Body>
        <Body>poppattern does not partner with realtors or lenders.</Body>
        <PrimaryButton label="Replay the walkthrough" onPress={reopenTour} />
        <PrimaryButton label="Change first-open answers" onPress={reopenOnboarding} />
        <Body muted>Current interest setting: {stage === "all" ? "A little of everything" : stage}.</Body>
      </Card>
      <Card>
        <Heading>Where the data comes from</Heading>
        <Body>U.S. Census Bureau, ACS 5-year 2020–2024. American Community Survey estimates for population, income, homeownership, and rent.</Body>
        <Body>BEA Regional Price Parities, MARPP 2024. Bureau of Economic Analysis index of local prices in metropolitan areas. U.S. = 100.</Body>
        <Body>U.S. Census Bureau, 2024 Gazetteer. City locations used to place pins on the map, and a compact list of U.S. places so Explore can find the nearest covered cities when you search a place we do not cover yet.</Body>
        <Body>Those nearest-city distances are straight-line miles between Gazetteer points. They are not driving distances.</Body>
        <Body>Census LEHD/LODES (optional, Phase 2). Where jobs are clustered. Shown only on 3D Map & Jobs.</Body>
        {LAYERS.map((layer) => (
          <Body key={layer.key}>
            {layer.label} (optional, Phase 2). {layer.source}
          </Body>
        ))}
        <Body muted>{"The core Census and BEA numbers are live. The optional Phase 2 layers are previews, and their data isn't loaded yet."}</Body>
      </Card>
      <Card>
        <Heading>What margin of error means</Heading>
        <Body>
          Many of these numbers come from surveys, so they are estimates. The margin of error (MOE) shows a range above and below the number, written like $51,197 ± $2,094. That means the actual value is likely somewhere between $49,103 and $53,291.
        </Body>
        <Body>
          {"Smaller places, and places where fewer people were surveyed, usually have wider ranges. poppattern uses one reliability rule everywhere: stories, figures, maps, comparisons, Street AR, and share cards."}
        </Body>
        <Body>
          A figure is shown when its coefficient of variation is 15% or less. Coefficient of variation is the standard error divided by the estimate, and the standard error is the margin of error divided by 1.645.
        </Body>
        <Body>
          If the coefficient of variation is above 15% and up to 30%, the figure is shown with its margin of error and the label Use caution: less precise. Caution figures stay out of opening stories, default share cards, sorting, and statements of difference.
        </Body>
        <Body>
          If the coefficient of variation is above 30%, or the value was not published, poppattern says Not enough reliable data to show this. Hidden figures are never shown as zero.
        </Body>
        <Body>
          Percentages have an extra check: a margin of error above 10 percentage points is caution, and above 20 points is hidden. Twelve cities have Census-controlled population estimates with no published margin. Those figures can still appear with that explanation, but they are not used to claim a clear difference.
        </Body>
        <Body>
          Two places are compared only when both figures are fully reliable. A difference is called clear only when it is larger than the combined uncertainty at 95%. If it is not, the app says the estimates are too close, given their margins of error, to show a clear difference.
        </Body>
      </Card>
      <Card>
        <Heading>Real purchasing power</Heading>
        <Body>
          The same income goes further in some places than in others. Real purchasing power (NPP) adjusts Black median household income by the local cost of living.
        </Body>
        <Body>
          Real purchasing power = median income × 100 ÷ RPP. RPP is the regional price index, where 100 is the U.S. average. Below 100, local prices are lower than average; above 100, they are higher.
        </Body>
      </Card>
    </>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 180 }}>
      <Card>
        <Heading>Appearance</Heading>
        <Body>Follow the device setting, or keep poppattern light or dark. Light is used when the device has no preference.</Body>
        <Row>
          {APPEARANCE.map((item) => (
            <Chip key={item.value} label={item.label} selected={preference === item.value} onPress={() => setPreference(item.value)} />
          ))}
        </Row>
      </Card>
      {privacyFirst ? (
        <>
          {privacy}
          {about}
        </>
      ) : (
        <>
          {about}
          {privacy}
        </>
      )}
      <Card>
        <Heading>Support the data</Heading>
        <Body>
          poppattern will stay free for everyone. Optional donations help fund better data. Every feature above is available whether or not you donate.
        </Body>
      </Card>
    </ScrollView>
  );
}
