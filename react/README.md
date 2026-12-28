# @titusone/caixa-react

Componente React da **Caixa Z·TitusOne**: a caixa de conversas de WhatsApp, fiel ao WhatsApp Web, para embutir no seu software. Licença MIT.

```bash
npm i @titusone/caixa @titusone/caixa-react
```

```jsx
import { Caixa } from "@titusone/caixa-react";

export default function Atendimento() {
  return (
    <Caixa
      sessaoUrl="/api/zt-sessao"          // rota do SEU servidor (ver ../exemplos)
      lang="pt-PT" tema="sistema" cor="#F2555A"
      style={{ height: "80vh" }}
      onMensagem={({ chatId }) => console.log("nova mensagem em", chatId)}
    >
      <div slot="crm">A ficha do cliente no seu CRM</div>
    </Caixa>
  );
}
```

Para experimentar sem número: `<Caixa demo />`. O token da instância nunca vai para o browser; veja o README principal, secção «Segurança».

Precisa de um número Z·TitusOne: https://z.titusone.pt/comecar
