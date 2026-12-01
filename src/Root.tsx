import React from "react";
import { Composition } from "remotion";
import { Hook } from "./Hook";
import { Sequence } from "./Sequence";
import { Story } from "./Story";
import { Opening } from "./Opening";
import { PlanchePoint, POINT_DURATION } from "./planches/Point";
import { PlancheEmotions, EMOTIONS_DURATION } from "./planches/Emotions";
import { LogoTest } from "./planches/LogoTest";
import { CarteMer } from "./planches/Carte";
import { Carrousel } from "./carrousel/Carrousel";
import { Volume } from "./carrousel/Volume";
import { Panorama, PW, PH } from "./carrousel/Panorama";
import { Couverture } from "./carrousel/Couvertures";
import { CinqRaisons } from "./carrousel/CinqRaisons";
import { EnSituation } from "./carrousel/EnSituation";
import { PlancheAnime, ANIME_DURATION } from "./planches/Anime90";
import { PlancheBic, BIC_DURATION } from "./planches/BicObjets";
import { PlancheCroquis, CROQUIS_DURATION } from "./planches/NavigateurCroquis";
import { PlancheNavigateur, NAV_DURATION } from "./planches/Navigateur";
import { PlancheStyles, STYLES_DURATION } from "./planches/StylesObjets";
import { PlancheAccessoires, ACCESSOIRES_DURATION } from "./planches/Accessoires";
import { PlancheCollage, COLLAGE_DURATION } from "./planches/Collage";
import { PlancheTransitions, TRANSITIONS_DURATION } from "./planches/Transitions";
import { PlancheParcours, PARCOURS_DURATION } from "./planches/Parcours";
import { PlancheTypo, TYPO_DURATION } from "./planches/Typo";
import { PlancheEmotions11, EMO11_DURATION, EmotionsFixe } from "./planches/Emotions11";
import { PlancheSignes, SIGNES_DURATION } from "./planches/Signes";
import { PlancheRemplissage, REMPLISSAGE_DURATION } from "./planches/Remplissage";
import { PlancheTypoV2, TYPO2_DURATION } from "./planches/TypoV2";
import { PlancheVolumes, VOLUMES_DURATION } from "./planches/Volumes";
import { PlancheBibliotheque, BIBLIO_DURATION } from "./planches/Bibliotheque";
import { PlancheQuadrillage, QUADRILLAGE_DURATION } from "./planches/Quadrillage";
import { PlancheCarte, CARTE_DURATION } from "./planches/CarteAnim";
import { PlancheLogo, LOGO_DURATION } from "./planches/Logo";
import { PlancheGouttes, GOUTTES_DURATION } from "./planches/Gouttes";
import { PlancheGoutte, GOUTTE_DURATION } from "./planches/Goutte";

export const Root: React.FC = () => (
  <>
    <Composition id="Hook" component={Hook} durationInFrames={450} fps={30} width={1920} height={1080} />
    <Composition id="Sequence" component={Sequence} durationInFrames={660} fps={30} width={1920} height={1080} />
    <Composition id="Story" component={Story} durationInFrames={2559} fps={30} width={1920} height={1080} />
    <Composition id="Opening" component={Opening} durationInFrames={702} fps={30} width={1080} height={1920} />
    <Composition id="OpeningWide" component={Opening} durationInFrames={702} fps={30} width={1920} height={1080} />
    <Composition id="PlanchePoint" component={PlanchePoint} durationInFrames={POINT_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheEmotions" component={PlancheEmotions} durationInFrames={EMOTIONS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheGoutte" component={PlancheGoutte} durationInFrames={GOUTTE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="LogoTest" component={LogoTest} defaultProps={{ fs: 240, dx: 0, dy: 0 }} durationInFrames={1} fps={30} width={1100} height={500} />
    <Composition id="PlancheGouttes" component={PlancheGouttes} durationInFrames={GOUTTES_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheLogo" component={PlancheLogo} durationInFrames={LOGO_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="CarteMer" component={CarteMer} defaultProps={{ sea: "lignes" as const, cx: 1080, cy: 890, s: 0.5 }} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="PlancheCarte" component={PlancheCarte} durationInFrames={CARTE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheQuadrillage" component={PlancheQuadrillage} durationInFrames={QUADRILLAGE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheBibliotheque" component={PlancheBibliotheque} defaultProps={{ grain: false, tactile: false }} durationInFrames={BIBLIO_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheVolumes" component={PlancheVolumes} durationInFrames={VOLUMES_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheTypo" component={PlancheTypo} durationInFrames={TYPO_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheParcours" component={PlancheParcours} durationInFrames={PARCOURS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheTransitions" component={PlancheTransitions} durationInFrames={TRANSITIONS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheCollage" component={PlancheCollage} durationInFrames={COLLAGE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheAccessoires" component={PlancheAccessoires} durationInFrames={ACCESSOIRES_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheStyles" component={PlancheStyles} durationInFrames={STYLES_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheNavigateur" component={PlancheNavigateur} durationInFrames={NAV_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheCroquis" component={PlancheCroquis} defaultProps={{ look: "doodle" as const, shading: "scribble" as const }} durationInFrames={CROQUIS_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheBic" component={PlancheBic} defaultProps={{ shading: "none" as const }} durationInFrames={BIC_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheAnime" component={PlancheAnime} durationInFrames={ANIME_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="Carrousel" component={Carrousel} defaultProps={{ post: "chiffres", i: 0 }} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="Volume" component={Volume} defaultProps={{ post: "chiffres", i: 0 }} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="Panorama" component={Panorama} durationInFrames={1} fps={30} width={PW} height={PH} />
    <Composition id="Couverture" component={Couverture} defaultProps={{ v: "A" }} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="CinqRaisons" component={CinqRaisons} defaultProps={{ i: 0 }} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="PlancheTypoV2" component={PlancheTypoV2} durationInFrames={TYPO2_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheRemplissage" component={PlancheRemplissage} defaultProps={{ mode: "lettres" as const }} durationInFrames={REMPLISSAGE_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheSignes" component={PlancheSignes} durationInFrames={SIGNES_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="PlancheEmotions11" component={PlancheEmotions11} durationInFrames={EMO11_DURATION} fps={30} width={1080} height={1920} />
    <Composition id="EmotionsFixe" component={EmotionsFixe} durationInFrames={1} fps={30} width={1080} height={1440} />
    <Composition id="EnSituation" component={EnSituation} durationInFrames={1} fps={30} width={1080} height={1440} />
  </>
);
