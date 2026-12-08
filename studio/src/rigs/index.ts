import type React from "react";
import type { CharacterRigProps } from "../schema/episode";
import { GutoAdolescenteRig } from "./GutoAdolescenteRig";
import { GutoAdultoRig } from "./GutoAdultoRig";
import { GutoRig } from "./GutoRig";
import { IrmaRig } from "./IrmaRig";
import { MaeRig } from "./MaeRig";
import { PaiRig } from "./PaiRig";
import { VoDalvaRig } from "./VoDalvaRig";

export type CharacterId =
  | "guto"
  | "guto_adolescente"
  | "guto_adulto"
  | "irma"
  | "mae"
  | "pai"
  | "vo_dalva";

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
};

export const CHARACTER_LABELS: Record<CharacterId, string> = {
  guto: "Guto (Criança)",
  irma: "Irmã",
  guto_adolescente: "Guto (Adolesc.)",
  mae: "Mãe",
  pai: "Pai",
  vo_dalva: "Vó Dalva",
  guto_adulto: "Guto (Adulto)",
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
