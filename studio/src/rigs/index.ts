import type React from "react";
import type { CharacterRigProps } from "../schema/episode";
import { GutoAdolescenteRig } from "./GutoAdolescenteRig";
import { GutoAdultoRig } from "./GutoAdultoRig";
import { GutoRig } from "./GutoRig";
import { IrmaRig } from "./IrmaRig";
import { MaeRig } from "./MaeRig";
import { PaiRig } from "./PaiRig";
import { ColegaRig, VizinhoRig } from "./SupportRig";
import { VoDalvaRig } from "./VoDalvaRig";

export type CharacterId =
  | "guto"
  | "guto_adolescente"
  | "guto_adulto"
  | "irma"
  | "mae"
  | "pai"
  | "vo_dalva"
  | "vizinho"
  | "colega";

export const CHARACTER_RIGS: Record<
  CharacterId,
  React.FC<CharacterRigProps>
> = {
  guto: GutoRig,
  guto_adolescente: GutoAdolescenteRig,
  guto_adulto: GutoAdultoRig,
  irma: IrmaRig,
  mae: MaeRig,
  pai: PaiRig,
  vo_dalva: VoDalvaRig,
  vizinho: VizinhoRig,
  colega: ColegaRig,
};

export const CHARACTER_LABELS: Record<CharacterId, string> = {
  guto: "Guto (Criança)",
  irma: "Irmã",
  guto_adolescente: "Guto (Adolesc.)",
  mae: "Mãe",
  pai: "Pai",
  vo_dalva: "Vó Dalva",
  guto_adulto: "Guto (Adulto)",
  vizinho: "Vizinho (Coadj.)",
  colega: "Colega (Coadj.)",
};

export {
  GutoRig,
  GutoAdolescenteRig,
  GutoAdultoRig,
  IrmaRig,
  MaeRig,
  PaiRig,
  VoDalvaRig,
};
export { ColegaRig, makeSupportRig, VizinhoRig } from "./SupportRig";
