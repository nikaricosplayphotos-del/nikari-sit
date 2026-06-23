import { InlineHelpTip } from "@/components/gallery/InlineHelpTip";

export function EffectLabOrganicHelpTip() {
  return (
    <InlineHelpTip
      ariaLabel="Como criar efeitos orgânicos"
      title="Molduras orgânicas (estilo Lily)"
      placement="below"
    >
      <ul className="list-disc space-y-1.5 pl-4 text-sm leading-relaxed">
        <li>
          Comece duplicando <strong>Organic Lily Frame</strong> — ele já traz lírios vivos, sprays laterais e
          atmosfera celestial como no perfil Colaborador da Lily.
        </li>
        <li>
          Pense em <strong>camadas de profundidade</strong>: caules no fundo, flores no meio, detalhes na frente.
          Ajuste opacidade e escala antes de mover posição.
        </li>
        <li>
          Para pétalas nos cantos (Spirit Blossom / Sayuri), use o preset{" "}
          <strong>Spirit Blossom</strong> na categoria 🌺.
        </li>
        <li>
          A prévia mostra <strong>Moldura presente</strong> (vitrine) e <strong>No celular</strong> — é assim que
          o efeito aparece nas fotos.
        </li>
        <li>
          Névoa e brilho devem ser sutis — se a foto sumir, reduza opacidade de <em>Névoa suave</em> e{" "}
          <em>Brilho ambiente</em>.
        </li>
        <li>
          Para um look novo: troque ornamento de canto, desligue uma camada de flores ou misture categoria{" "}
          <em>Spirit Blossom</em> no nome/descrição do preset.
        </li>
        <li>Salve variações com nomes claros (ex.: &quot;Lily suave — mobile&quot;) e teste em Desktop e Mobile.</li>
      </ul>
    </InlineHelpTip>
  );
}
