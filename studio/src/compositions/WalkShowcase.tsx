import React from "react";
import { WalkStrip } from "../scenes/WalkStrip";
import type { WalkableSceneId } from "../scenes/index";

export interface WalkShowcaseProps {
  /** Cenário da caminhada. Opcional (padrão: cidade) para o registro no Root. */
  sceneId?: WalkableSceneId;
}

/**
 * WalkShowcase — vitrine da caminhada.
 *
 * Uma passada completa (base + extensões) com o Guto andando e o fundo
 * rolando: prédios/casas diferentes passam atrás dele. Duração 180 frames
 * (6s a 30fps). Serve para verificar se a costura entre os trechos é
 * invisível e se os pés ficam plantados no chão.
 * Não é usado pelo piloto; é uma composição de demonstração/QA.
 */
export const WalkShowcase: React.FC<WalkShowcaseProps> = ({
  sceneId = "cidade",
}) => {
  return <WalkStrip sceneId={sceneId} />;
};
