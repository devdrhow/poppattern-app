import { ScrollView, StyleSheet } from "react-native";

import { Body, Card, Heading, PrimaryButton, Row, SecondaryButton } from "@/components/ui";
import { Brand } from "@/constants/brand";
import { LAYERS } from "@/data/layers";
import { useAppState } from "@/state/AppState";

export default function HelpScreen() {
  const { arPermission, setArPermission, privacyFirst, setPrivacyFirst, reopenTour, openTab } = useAppState();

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
      </Card>
      <Card>
        <Heading>Where the data comes from</Heading>
        <Body>U.S. Census Bureau, ACS 5-year 2020–2024. American Community Survey estimates for population, income, homeownership, and rent.</Body>
        <Body>BEA Regional Price Parities, MARPP 2024. Bureau of Economic Analysis index of local prices in metropolitan areas. U.S. = 100.</Body>
        <Body>U.S. Census Bureau, 2024 Gazetteer. City locations used to place pins on the map.</Body>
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
          {'Smaller places, and places where fewer people were surveyed, usually have wider ranges. If a city has a "Wider MOE" caution badge, its margin of error for income or homeownership is more than 15% of the estimate. Read that number carefully, especially when comparing it with another city.'}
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
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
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

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Brand.navy },
  content: { padding: 16, gap: 12, paddingBottom: 180 },
});
