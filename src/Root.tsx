import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { NewtonShort, NEWTON_FRAMES } from "./videos/newton/Newton";
import { ArchimedesShort, ARCH_FRAMES } from "./videos/archimedes/Archimedes";
import { HeroSheet, HeroWorldPreview } from "./characters/HeroShowcase";
import { FamilySheet, FamilyWorldPreview } from "./characters/FamilyShowcase";
import { AssetCatalog3D, PetSheet } from "./assets/AssetShowcase";
import { CityShowcase } from "./assets/CityShowcase";
import { YouTubePFP_Pop, YouTubePFP_3D } from "./characters/YouTubePFP";
import { YouTubeBanner } from "./characters/YouTubeBanner";
import { Ep01Short, EP01_FRAMES } from "./videos/ep01/Ep01";
import { Ep02Short, EP02_FRAMES } from "./videos/ep02/Ep02";
import { CastV2Showcase } from "./characters/CastV2Showcase";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Ep02Short" component={Ep02Short} durationInFrames={EP02_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CastV2Showcase" component={CastV2Showcase} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="Ep01Short" component={Ep01Short} durationInFrames={EP01_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="NewtonShort" component={NewtonShort} durationInFrames={NEWTON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ArchimedesShort" component={ArchimedesShort} durationInFrames={ARCH_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HeroSheet" component={HeroSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="HeroWorldPreview" component={HeroWorldPreview} durationInFrames={2} fps={30} width={1080} height={1920} />
    <Composition id="FamilySheet" component={FamilySheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="FamilyWorldPreview" component={FamilyWorldPreview} durationInFrames={2} fps={30} width={1080} height={1920} />
    <Composition id="AssetCatalog3D" component={AssetCatalog3D} durationInFrames={4} fps={30} width={1600} height={900} />
    <Composition id="PetSheet" component={PetSheet} durationInFrames={1} fps={30} width={1600} height={640} />
    <Composition id="CityShowcase" component={CityShowcase} durationInFrames={4} fps={30} width={1600} height={900} />
    <Composition id="YouTubePFP-Pop" component={YouTubePFP_Pop} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="YouTubePFP-3D" component={YouTubePFP_3D} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="YouTubeBanner" component={YouTubeBanner} durationInFrames={1} fps={30} width={2560} height={1440} />
  </>
);
