import { InlineHelpTip } from "@/components/gallery/InlineHelpTip";

type AuthCommunityHelpTipProps = {
  variant: "signup" | "login";
};

export function AuthCommunityHelpTip({ variant }: AuthCommunityHelpTipProps) {
  if (variant === "signup") {
    return (
      <InlineHelpTip
        ariaLabel="Por que criar conta?"
        title="Por que se registrar?"
        placement="below"
        touchFriendly
      >
        <ul className="list-disc space-y-1.5 pl-4">
          <li>A NIKARI é uma galeria artística de cosplay — não é rede social.</li>
          <li>Sua conta serve para favoritar fotos e montar uma coleção pessoal no seu perfil.</li>
          <li>Usuários logados podem ver perfis e favoritos de outros membros aprovados.</li>
          <li>O cadastro é aberto, mas um admin precisa aprovar antes do primeiro acesso.</li>
          <li>Você não publica fotos nem comenta aqui — só curte e organiza o que já está na galeria.</li>
        </ul>
      </InlineHelpTip>
    );
  }

  return (
    <InlineHelpTip ariaLabel="Por que entrar?" title="Por que fazer login?" placement="below" touchFriendly>
      <ul className="list-disc space-y-1.5 pl-4">
        <li>Entre para acessar favoritos, seu perfil e ver perfis de outros membros.</li>
        <li>Visitantes podem ver a galeria, álbuns e cosplayers sem login.</li>
        <li>Contas novas ficam pendentes até aprovação em /admin/usuarios.</li>
        <li>Se ainda não tem conta, use &quot;Criar conta&quot; no formulário abaixo.</li>
      </ul>
    </InlineHelpTip>
  );
}
