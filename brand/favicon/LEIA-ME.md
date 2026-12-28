# Favicon do ApolloPlan (padrão "C")

Símbolo do Plan em preto com filete branco e fundo transparente, o mesmo padrão em uso no ApolloCRM.

## Origem

- Vetor: `favicon.svg` é cópia sem alteração do arquivo do Designer `favicon-plan-c.svg`
  (sha256 `ee36a230b001…`). As curvas são as do símbolo oficial do Plan; o filete tem 32 unidades em 1024.
- `favicon-16x16.png` e `favicon-32x32.png`: o mesmo vetor desenhado em 16 e 32 px.
  Conferidos ponto a ponto com as imagens de conferência do Designer (diferença zero).
- `favicon.ico`: três entradas PNG (16, 32 e 48 px) do mesmo vetor.

## Onde ficam

| Arquivo | Pasta | Endereço servido |
| --- | --- | --- |
| PNG 16, PNG 32, SVG, ICO | `apps/{web,admin,space}/app/assets/favicon/` | nome com hash do conteúdo, muda a cada troca |
| `favicon.ico` | `apps/{web,admin,space}/public/` | `/favicon.ico`, `/god-mode/favicon.ico`, `/spaces/favicon.ico` |

Os três apps usam arquivos idênticos. Ao trocar o desenho, troque nos três e nas duas pastas.

## O que este padrão não cobre

Ícones de tela inicial e de aplicativo instalado (`apple-touch-icon`, `android-chrome-*`, `public/icons/`,
manifestos) e as logos internas continuam como estavam: o símbolo preto de fundo transparente foi definido
só para a aba do navegador.

## Conferir

```
node --test brand/favicon/confere.mjs
```

Depois de publicar, cada endereço abaixo deve responder com tipo de imagem, nunca `text/html`:

```
curl -sI https://<host>/favicon.ico | grep -i content-type
curl -sI https://<host>/god-mode/favicon.ico | grep -i content-type
curl -sI https://<host>/spaces/favicon.ico | grep -i content-type
```

## Cache

- PNG, SVG e ICO dos `<link>` têm hash no nome: versão nova, endereço novo, sem limpeza manual.
- `/favicon.ico` não tem versão no nome. O navegador guarda favicon por conta própria; para conferir use
  janela anônima ou perfil limpo, ou abra o endereço direto e recarregue.
- A página inicial (`index.html`) é quem aponta para os nomes novos; se um proxy ou CDN a guardar, é ela que
  precisa ser renovada.
